import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { authMode } from "@/lib/env";
import { countEvents, recordEvent, visitorId } from "@/lib/analytics/store";
import { deviceOf } from "@/lib/analytics/events";
import { secrets } from "@/lib/server/secrets";
import { PAPER_FREE_USES } from "./paper-shared";

/**
 * Límites de los papeles gratis (sin cuenta):
 * 1. Tres por navegador, en una cookie técnica firmada (no se puede cambiar a mano).
 * 2. Un tope diario por conexión, por si alguien borra las cookies. Holgado: en el móvil muchas personas comparten IP.
 * 3. Un tope diario para toda la web, para que el gasto de IA nunca se dispare.
 * Los topes 2 y 3 usan las estadísticas anónimas que ya existen: no se guarda la IP.
 */
export const PAPER_COOKIE = "masquedf_papeles";
const PER_CONNECTION_DAY = 12;
const GLOBAL_DAY = 300;
const EVENT = "Foto a un papel (gratis)";

function sign(n: number): string {
  const key = process.env.ANALYTICS_SALT?.trim() || (authMode() === "supabase" ? secrets.supabaseServiceRoleKey() : secrets.mockSessionSecret());
  return createHmac("sha256", key).update(`papeles-gratis:${n}`).digest("hex").slice(0, 32);
}

export const paperCookieValue = (used: number) => `${used}.${sign(used)}`;

/** Usos gastados según la cookie. Una cookie manipulada cuenta como agotada. */
export function paperUsed(cookie: string | undefined): number {
  if (!cookie) return 0;
  const [n, sig = ""] = cookie.split(".");
  const used = Number(n);
  if (!Number.isInteger(used) || used < 0 || used > PAPER_FREE_USES) return PAPER_FREE_USES;
  const good = Buffer.from(sign(used));
  const got = Buffer.from(sig);
  return good.length === got.length && timingSafeEqual(good, got) ? used : PAPER_FREE_USES;
}

/** Reserva una lectura gratis en los topes diarios. Lanza si no se pueden comprobar (mejor no leer que gastar sin control). */
export async function reserveFreePaper(ip: string, ua: string): Promise<boolean> {
  const who = visitorId(ip, "papeles");
  const since = new Date(Date.now() - 86_400_000);
  const [mine, all] = await Promise.all([countEvents(EVENT, since, who), countEvents(EVENT, since)]);
  if (mine >= PER_CONNECTION_DAY || all >= GLOBAL_DAY) return false;
  await recordEvent({ kind: "click", path: "/", name: EVENT, ref: "directo", device: deviceOf(ua) }, who);
  return true;
}
