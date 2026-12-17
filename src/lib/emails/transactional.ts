import "server-only";
import { authMode } from "@/lib/env";
import { mockCollection, mockWrite } from "@/lib/mock/db";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

/**
 * Emails puntuales que manda la app (aviso de presupuesto aceptado, paquete
 * para la gestoría) con Resend. Sin clave de Resend, en modo de prueba se
 * simulan (se anotan en la consola) y en producción no se envían.
 */

const FROM = "Masquedf <hola@masquedf.es>";

export function resendConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

/** ¿Se puede «enviar»? (de verdad con Resend o simulado en modo de prueba). */
export function canSendEmail(): boolean {
  return resendConfigured() || authMode() === "mock";
}

export type Attachment = { filename: string; content: Uint8Array };

export type OutgoingEmail = {
  to: string[];
  cc?: string[];
  replyTo?: string;
  /** Nombre que aparece como remitente: «Ana López vía Masquedf». */
  fromName?: string;
  subject: string;
  html?: string;
  text: string;
  attachments?: Attachment[];
  tag: string;
  idempotencyKey?: string;
};

function base64(bytes: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

/** Quita lo que no puede ir en el nombre del remitente. */
const displayName = (s: string) => s.replace(/[<>"\r\n,;]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);

export async function sendEmail(e: OutgoingEmail): Promise<void> {
  if (!resendConfigured()) {
    if (authMode() === "mock") {
      console.info(`[email simulado] ${e.tag} → ${e.to.join(", ")}: ${e.subject} (${e.attachments?.length ?? 0} adjuntos)`);
      return;
    }
    throw new Error("Resend no está configurado");
  }
  const from = e.fromName ? `${displayName(e.fromName)} vía Masquedf <hola@masquedf.es>` : FROM;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
      ...(e.idempotencyKey ? { "Idempotency-Key": e.idempotencyKey } : {}),
    },
    body: JSON.stringify({
      from,
      to: e.to,
      ...(e.cc?.length ? { cc: e.cc } : {}),
      ...(e.replyTo ? { reply_to: e.replyTo } : {}),
      subject: e.subject,
      ...(e.html ? { html: e.html } : {}),
      text: e.text,
      ...(e.attachments?.length ? { attachments: e.attachments.map((a) => ({ filename: a.filename, content: base64(a.content) })) } : {}),
      tags: [{ name: "tipo", value: e.tag }],
    }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 200)}`);
}

/* ── Topes de envío por usuario ─────────────────────────────────────────── */

type SendKind = "gestoria";
type MockSend = { id: string; user_id: string; kind: SendKind; recipient: string; sent_at: string };

/** Envíos de un tipo en las últimas `hours` horas. */
export async function recentSends(userId: string, kind: SendKind, hours: number): Promise<number> {
  const since = new Date(Date.now() - hours * 3600_000).toISOString();
  if (authMode() === "supabase") {
    const { count, error } = await createSupabaseAdminClient()
      .from("envios")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("kind", kind)
      .gte("sent_at", since);
    if (error) throw new Error(`[envios] ${error.message}`);
    return count ?? 0;
  }
  return (mockCollection("envios") as unknown as MockSend[]).filter((r) => r.user_id === userId && r.kind === kind && r.sent_at >= since).length;
}

export async function logSend(userId: string, kind: SendKind, recipient: string): Promise<void> {
  if (authMode() === "supabase") {
    const { error } = await createSupabaseAdminClient().from("envios").insert({ user_id: userId, kind, recipient });
    if (error) console.error("[envios]", error.message);
    return;
  }
  mockWrite((db) => {
    (db.collections.envios ??= []).push({ id: crypto.randomUUID(), user_id: userId, kind, recipient, sent_at: new Date().toISOString() });
  });
}
