/** Utilidades de fecha y hora. La app trabaja en la zona horaria de España. */
export const APP_TIMEZONE = "Europe/Madrid";

function partsInTz(date: Date, tz: string) {
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  const p = Object.fromEntries(fmt.formatToParts(date).map((x) => [x.type, x.value]));
  return {
    year: +p.year,
    month: +p.month,
    day: +p.day,
    hour: +p.hour,
    minute: +p.minute,
    second: +p.second,
  };
}

/** Desfase (ms) de la zona horaria respecto a UTC en un instante dado. */
function tzOffsetMs(date: Date, tz: string): number {
  const p = partsInTz(date, tz);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return asUtc - Math.floor(date.getTime() / 1000) * 1000;
}

/**
 * Convierte una hora "de reloj" local (p. ej. el valor de un input
 * datetime-local "2026-03-29T10:30") en la zona indicada a un Date UTC.
 */
export function zonedLocalToUtc(local: string, tz = APP_TIMEZONE): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(local);
  if (!m) return null;
  const [, y, mo, d, h, mi, s] = m;
  const guess = Date.UTC(+y, +mo - 1, +d, +h, +mi, +(s ?? 0));
  let ts = guess - tzOffsetMs(new Date(guess), tz);
  // Segundo paso para cambios de horario (DST).
  ts = guess - tzOffsetMs(new Date(ts), tz);
  return new Date(ts);
}

/** Valor para un input datetime-local a partir de un ISO, en la zona indicada. */
export function utcToZonedLocalInput(iso: string | null | undefined, tz = APP_TIMEZONE): string {
  if (!iso) return "";
  const p = partsInTz(new Date(iso), tz);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${p.year}-${pad(p.month)}-${pad(p.day)}T${pad(p.hour)}:${pad(p.minute)}`;
}

/** Fecha "YYYY-MM-DD" de hoy (o de `date`) en la zona indicada. */
export function todayISO(date = new Date(), tz = APP_TIMEZONE): string {
  const p = partsInTz(date, tz);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${p.year}-${pad(p.month)}-${pad(p.day)}`;
}

/** Suma días a una fecha "YYYY-MM-DD". */
export function addDays(day: string, n: number): string {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function formatDate(day: string | null | undefined): string {
  if (!day) return "";
  return new Intl.DateTimeFormat("es-ES", { dateStyle: "medium", timeZone: "UTC" }).format(
    new Date(`${day.slice(0, 10)}T00:00:00Z`),
  );
}

export function formatDateTime(iso: string | null | undefined, tz = APP_TIMEZONE): string {
  if (!iso) return "";
  return new Intl.DateTimeFormat("es-ES", { dateStyle: "medium", timeStyle: "short", timeZone: tz }).format(
    new Date(iso),
  );
}

export const isISODate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`));
