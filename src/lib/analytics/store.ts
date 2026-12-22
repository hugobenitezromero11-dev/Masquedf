import "server-only";
import { createHmac } from "node:crypto";
import { authMode } from "@/lib/env";
import { mockCollection, mockWrite } from "@/lib/mock/db";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { secrets } from "@/lib/server/secrets";
import { freeInvoiceFunnel, madridDay, summarize, type AnalyticsEvent, type Stats, type StoredEvent } from "./events";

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

/** Cuántas veces ha pasado algo desde una fecha (para los topes de uso). Lanza si no se puede contar. */
export async function countEvents(name: string, since: Date, visitor?: string): Promise<number> {
  if (authMode() === "supabase") {
    let q = createSupabaseAdminClient().from("analytics_events").select("id", { count: "exact", head: true }).eq("name", name).gte("created_at", since.toISOString());
    if (visitor) q = q.eq("visitor", visitor);
    const { count, error } = await q;
    if (error || count === null) throw new Error(`No se pudieron contar los usos: ${error?.message ?? "sin recuento"}`);
    return count;
  }
  const events = mockCollection("analytics_events") as unknown as StoredEvent[];
  return events.filter((e) => e.name === name && e.created_at >= since.toISOString() && (!visitor || e.visitor === visitor)).length;
}

export async function getStats(dias: number): Promise<Stats> {
  if (authMode() === "supabase") {
    const { data, error } = await createSupabaseAdminClient().rpc("estadisticas", { p_dias: dias });
    if (error) throw new Error(`No se pudieron leer las estadísticas: ${error.message}`);
    const stats = data as Stats;
    // La función SQL no cuenta las facturas gratis: se calculan aquí con los clics del botón.
    Object.assign(stats, await freeInvoices(stats.dias || dias));
    return stats;
  }
  const events = mockCollection("analytics_events") as unknown as StoredEvent[];
  const users = mockCollection("users").map((u) => ({ created_at: String(u.created_at), confirmed: true }));
  const subs = mockCollection("subscriptions").map((s) => ({ status: (s.status as string) ?? null, cancel_at_period_end: Boolean(s.cancel_at_period_end) }));
  return summarize(events, users, subs, dias);
}

/** Facturas gratis y cuántas de esas personas pulsan luego la prueba (últimos `dias` días, hora de Madrid). */
async function freeInvoices(dias: number): Promise<{ facturasGratis: number; facturasGratisPrueba: number }> {
  const today = madridDay(new Date());
  const from = new Date(`${today}T00:00:00Z`);
  from.setUTCDate(from.getUTCDate() - (dias - 1));
  const { data, error } = await createSupabaseAdminClient()
    .from("analytics_events")
    .select("created_at, visitor, name")
    .eq("kind", "click")
    .gte("created_at", new Date(from.getTime() - 2 * 3600_000).toISOString())
    .limit(50_000);
  if (error) {
    console.error("[estadisticas] no se pudieron contar las facturas gratis:", error.message);
    return { facturasGratis: 0, facturasGratisPrueba: 0 };
  }
  return freeInvoiceFunnel((data ?? []) as { created_at: string; visitor: string; name: string | null }[], from.toISOString().slice(0, 10));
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
