import "server-only";
import { createHmac } from "node:crypto";
import { authMode } from "@/lib/env";
import { mockCollection, mockWrite } from "@/lib/mock/db";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { secrets } from "@/lib/server/secrets";
import { madridDay, summarize, type AnalyticsEvent, type Stats, type StoredEvent } from "./events";

/** Sal secreta que cambia cada día: el mismo navegador da un código distinto cada día. */
function dailySalt(day: string): string {
  const base =
    process.env.ANALYTICS_SALT?.trim() ||
    (authMode() === "supabase" ? secrets.supabaseServiceRoleKey() : secrets.mockSessionSecret());
  return createHmac("sha256", base).update(`masquedf-estadisticas:${day}`).digest("hex");
}

/** Código anónimo del visitante para hoy (no se guarda la IP). */
export function visitorId(ip: string, ua: string, now = new Date()): string {
  return createHmac("sha256", dailySalt(madridDay(now))).update(`${ip}|${ua}`).digest("hex").slice(0, 16);
}

export async function recordEvent(e: AnalyticsEvent, visitor: string): Promise<void> {
  if (authMode() === "mock") {
    mockWrite(() => {
      mockCollection("analytics_events").push({ id: crypto.randomUUID(), created_at: new Date().toISOString(), visitor, ...e });
    });
    return;
  }
  if (authMode() !== "supabase") return;
  const { error } = await createSupabaseAdminClient().from("analytics_events").insert({ ...e, visitor });
  if (error) console.error("[estadisticas] no se pudo guardar el evento:", error.message);
}

export async function getStats(dias: number): Promise<Stats> {
  if (authMode() === "supabase") {
    const { data, error } = await createSupabaseAdminClient().rpc("estadisticas", { p_dias: dias });
    if (error) throw new Error(`No se pudieron leer las estadísticas: ${error.message}`);
    const stats = data as Stats;
    // La función SQL no cuenta las facturas gratis: se calculan aquí con los clics del botón.
    if (typeof stats.facturasGratis !== "number") stats.facturasGratis = await freeInvoices(stats.dias || dias);
    return stats;
  }
  const events = mockCollection("analytics_events") as unknown as StoredEvent[];
  const users = mockCollection("users").map((u) => ({ created_at: String(u.created_at), confirmed: true }));
  const subs = mockCollection("subscriptions").map((s) => ({ status: (s.status as string) ?? null, cancel_at_period_end: Boolean(s.cancel_at_period_end) }));
  return summarize(events, users, subs, dias);
}

/** Personas (distintas por día) que descargan una factura gratis en los últimos `dias` días (hora de Madrid). */
async function freeInvoices(dias: number): Promise<number> {
  const today = madridDay(new Date());
  const from = new Date(`${today}T00:00:00Z`);
  from.setUTCDate(from.getUTCDate() - (dias - 1));
  const desde = from.toISOString().slice(0, 10);
  const { data, error } = await createSupabaseAdminClient()
    .from("analytics_events")
    .select("created_at, visitor")
    .eq("kind", "click")
    .eq("name", "Factura gratis (PDF)")
    .gte("created_at", new Date(from.getTime() - 2 * 3600_000).toISOString())
    .limit(50_000);
  if (error) {
    console.error("[estadisticas] no se pudieron contar las facturas gratis:", error.message);
    return 0;
  }
  return new Set(
    (data ?? [])
      .map((e) => ({ dia: madridDay(new Date(e.created_at as string)), visitor: e.visitor as string }))
      .filter((e) => e.dia >= desde)
      .map((e) => `${e.dia}|${e.visitor}`),
  ).size;
}

/** ¿Puede este email ver el panel de estadísticas? (lista ADMIN_EMAILS) */
export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const list = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return list.includes(email.trim().toLowerCase());
}
