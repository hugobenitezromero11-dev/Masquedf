import "server-only";
import { authMode } from "@/lib/env";
import { mockCollection, mockWrite } from "@/lib/mock/db";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { InvoiceRow } from "@/lib/tools/invoice";
import { buildRecord, type RecordKind, type VfRecord } from "./core";

/**
 * Registros VERI*FACTU guardados. Solo el servidor los escribe (clave de
 * servicio): el usuario puede leerlos, nunca cambiarlos ni borrarlos. Cada
 * usuario (obligado a emitir) tiene su propia cadena; la restricción única
 * (user_id, huella_anterior) impide que la cadena se bifurque.
 */

export type EstadoEnvio = "pendiente" | "correcto" | "aceptado_errores" | "incorrecto";

export type StoredRecord = VfRecord & {
  id: number;
  user_id: string;
  invoice_id: string;
  estado: EstadoEnvio;
  csv: string | null;
  error: string | null;
  intentos: number;
  enviado_at: string | null;
  created_at: string;
};

const TABLE = "verifactu_registros";
const mock = () => mockCollection(TABLE) as unknown as StoredRecord[];

/* ── Activación por usuario ─────────────────────────────────────────── */

export async function verifactuDesde(userId: string): Promise<string | null> {
  if (authMode() === "supabase") {
    const { data } = await createSupabaseAdminClient().from("profiles").select("verifactu_desde").eq("id", userId).maybeSingle();
    return (data?.verifactu_desde as string | null | undefined) ?? null;
  }
  return (mockCollection("profiles").find((p) => p.id === userId)?.verifactu_desde as string | undefined) ?? null;
}

/** Una vez activado no se puede desactivar (la modalidad se mantiene). */
export async function activarVerifactu(userId: string): Promise<void> {
  const now = new Date().toISOString();
  if (authMode() === "supabase") {
    const { error } = await createSupabaseAdminClient().from("profiles").update({ verifactu_desde: now }).eq("id", userId).is("verifactu_desde", null);
    if (error) throw new Error(`[verifactu] ${error.message}`);
    return;
  }
  mockWrite((db) => {
    const p = (db.collections.profiles ??= []).find((r) => r.id === userId);
    if (p) p.verifactu_desde ??= now;
    else db.collections.profiles.push({ id: userId, verifactu_desde: now });
  });
}

/* ── Registros ──────────────────────────────────────────────────────── */

async function lastOfChain(userId: string): Promise<StoredRecord | null> {
  if (authMode() === "supabase") {
    const { data, error } = await createSupabaseAdminClient().from(TABLE).select("*").eq("user_id", userId).order("id", { ascending: false }).limit(1).maybeSingle();
    if (error) throw new Error(`[verifactu] ${error.message}`);
    return (data as StoredRecord | null) ?? null;
  }
  return mock().filter((r) => r.user_id === userId).sort((a, b) => b.id - a.id)[0] ?? null;
}

async function insert(userId: string, invoiceId: string, r: VfRecord): Promise<StoredRecord | "conflict"> {
  const row = { ...r, user_id: userId, invoice_id: invoiceId, estado: "pendiente" as EstadoEnvio, intentos: 0 };
  if (authMode() === "supabase") {
    const { data, error } = await createSupabaseAdminClient().from(TABLE).insert(row).select("*").single();
    if (error?.code === "23505") return "conflict";
    if (error) throw new Error(`[verifactu] ${error.message}`);
    return data as StoredRecord;
  }
  return mockWrite((db) => {
    const list = (db.collections[TABLE] ??= []) as unknown as StoredRecord[];
    if (list.some((x) => x.user_id === userId && x.huella_anterior === r.huella_anterior)) return "conflict";
    const stored: StoredRecord = { ...row, id: list.reduce((m, x) => Math.max(m, x.id), 0) + 1, csv: null, error: null, enviado_at: null, created_at: new Date().toISOString() };
    list.push(stored);
    return stored;
  });
}

/** Crea el registro de alta o anulación de una factura, encadenado al último. */
export async function registrar(userId: string, tipo: RecordKind, invoice: InvoiceRow): Promise<StoredRecord> {
  for (let attempt = 0; attempt < 5; attempt++) {
    const prev = await lastOfChain(userId);
    const rec = await buildRecord(tipo, invoice, prev, new Date());
    const saved = await insert(userId, invoice.id, rec);
    if (saved !== "conflict") return saved;
  }
  throw new Error("[verifactu] no se pudo encadenar el registro");
}

export async function registrosDeFactura(userId: string, invoiceId: string): Promise<StoredRecord[]> {
  if (authMode() === "supabase") {
    const { data, error } = await createSupabaseAdminClient().from(TABLE).select("*").eq("user_id", userId).eq("invoice_id", invoiceId).order("id");
    if (error) throw new Error(`[verifactu] ${error.message}`);
    return (data ?? []) as StoredRecord[];
  }
  return mock().filter((r) => r.user_id === userId && r.invoice_id === invoiceId).sort((a, b) => a.id - b.id);
}

/** Facturas del usuario que ya tienen registro (no se pueden editar ni borrar). */
export async function facturasRegistradas(userId: string): Promise<Set<string>> {
  if (authMode() === "supabase") {
    const { data } = await createSupabaseAdminClient().from(TABLE).select("invoice_id").eq("user_id", userId);
    return new Set((data ?? []).map((r) => r.invoice_id as string));
  }
  return new Set(mock().filter((r) => r.user_id === userId).map((r) => r.invoice_id));
}

/** Registros por enviar, agrupados por usuario y en el orden de su cadena. */
export async function pendientes(limit = 500): Promise<StoredRecord[]> {
  if (authMode() === "supabase") {
    const { data, error } = await createSupabaseAdminClient().from(TABLE).select("*").eq("estado", "pendiente").order("user_id").order("id").limit(limit);
    if (error) throw new Error(`[verifactu] ${error.message}`);
    return (data ?? []) as StoredRecord[];
  }
  return mock().filter((r) => r.estado === "pendiente").sort((a, b) => a.user_id.localeCompare(b.user_id) || a.id - b.id).slice(0, limit);
}

export async function marcar(id: number, values: Partial<Pick<StoredRecord, "estado" | "csv" | "error" | "intentos" | "enviado_at">>): Promise<void> {
  if (authMode() === "supabase") {
    const { error } = await createSupabaseAdminClient().from(TABLE).update(values).eq("id", id);
    if (error) console.error("[verifactu] marcar:", error.message);
    return;
  }
  mockWrite((db) => {
    const r = ((db.collections[TABLE] ?? []) as unknown as StoredRecord[]).find((x) => x.id === id);
    if (r) Object.assign(r, values);
  });
}
