import { z } from "zod";

/** Evento que manda el navegador: una visita o un clic en un botón marcado. */
export const eventSchema = z.object({
  k: z.enum(["view", "click"]),
  p: z.string().min(1).max(500),
  n: z.string().max(60).optional(),
  r: z.string().max(300).optional(),
});
export type RawEvent = z.infer<typeof eventSchema>;

export type AnalyticsEvent = {
  kind: "view" | "click";
  path: string;
  name: string | null;
  ref: string;
  device: "movil" | "tablet" | "escritorio";
};

/** Rutas que no se cuentan (zona privada, API, autenticación). */
const PRIVATE = /^\/(panel|cuenta|estadisticas|api|auth|nueva-contrasena|suscribirse)(\/|$)/;

/** Solo la ruta, sin parámetros ni fragmento, para no guardar datos de nadie. */
export function cleanPath(p: string): string | null {
  let path = p.trim();
  try {
    path = new URL(path, "https://x.invalid").pathname;
  } catch {
    return null;
  }
  path = path.replace(/\/{2,}/g, "/").slice(0, 200);
  if (path.length > 1) path = path.replace(/\/$/, "");
  if (!path.startsWith("/") || PRIVATE.test(path)) return null;
  return path;
}

const SOURCES: [RegExp, string][] = [
  [/(^|\.)google\./, "google"],
  [/(^|\.)bing\.com$/, "bing"],
  [/(^|\.)duckduckgo\.com$/, "duckduckgo"],
  [/(^|\.)tiktok\.com$/, "tiktok"],
  [/(^|\.)instagram\.com$|^l\.instagram\.com$/, "instagram"],
  [/(^|\.)facebook\.com$|^fb\.me$|^l\.facebook\.com$/, "facebook"],
  [/(^|\.)youtube\.com$|^youtu\.be$/, "youtube"],
  [/(^|\.)(twitter|x)\.com$|^t\.co$/, "x"],
  [/(^|\.)linkedin\.com$|^lnkd\.in$/, "linkedin"],
  [/(^|\.)whatsapp\.(com|net)$|^wa\.me$/, "whatsapp"],
  [/(^|\.)t\.me$|(^|\.)telegram\.org$/, "telegram"],
  [/(^|\.)reddit\.com$/, "reddit"],
];

/**
 * Origen de la visita: `?ref=` o `utm_source` si vienen (los pones tú en tus
 * enlaces), si no el sitio del que llega (referrer), y si no «directo».
 */
export function normalizeRef(raw: string | undefined, ownHost?: string): string {
  const r = (raw ?? "").trim().toLowerCase();
  if (!r) return "directo";
  if (r.startsWith("ref:")) {
    const tag = r.slice(4).replace(/[^a-z0-9_-]/g, "").slice(0, 30);
    return tag || "directo";
  }
  let host = "";
  try {
    host = new URL(r).hostname.replace(/^www\./, "");
  } catch {
    return "directo";
  }
  if (!host || (ownHost && host === ownHost.replace(/^www\./, ""))) return "directo";
  for (const [re, name] of SOURCES) if (re.test(host)) return name;
  return host.slice(0, 40);
}

export function deviceOf(ua: string): AnalyticsEvent["device"] {
  if (/ipad|tablet|kindle|silk|playbook|(android(?!.*mobile))/i.test(ua)) return "tablet";
  if (/mobi|iphone|ipod|android|blackberry|opera mini|iemobile/i.test(ua)) return "movil";
  return "escritorio";
}

export function isBot(ua: string): boolean {
  return !ua || /bot|crawl|spider|slurp|preview|headless|lighthouse|pingdom|monitor|curl|wget|python|node-fetch|axios|facebookexternalhit|whatsapp\/|embedly|vercel|netlify/i.test(ua);
}

export function toEvent(raw: RawEvent, ua: string, ownHost?: string): AnalyticsEvent | null {
  const path = cleanPath(raw.p);
  if (!path) return null;
  const name = raw.k === "click" ? (raw.n ?? "").replace(/[^\p{L}\p{N} ()_-]/gu, "").trim().slice(0, 60) || null : null;
  if (raw.k === "click" && !name) return null;
  return { kind: raw.k, path, name, ref: normalizeRef(raw.r, ownHost), device: deviceOf(ua) };
}

/* ---------- Resumen (mismo formato que la función SQL `estadisticas`) ---------- */

export type Count = { clave: string; n: number };
export type Stats = {
  dias: number;
  visitas: number;
  personas: number;
  porDia: { dia: string; visitas: number; personas: number; registros: number }[];
  paginas: Count[];
  origenes: Count[];
  clics: Count[];
  /** Personas (por día) que pulsaron algún botón «Empezar». */
  empezar: number;
  facturasGratis: number;
  /** De ellas, cuántas pulsan después un botón de la prueba gratis ese mismo día. */
  facturasGratisPrueba?: number;
  dispositivos: Count[];
  registros: { total: number; confirmados: number; enPeriodo: number };
  suscripciones: { activas: number; seCancelan: number; impagadas: number; canceladas: number };
};

export type StoredEvent = AnalyticsEvent & { created_at: string; visitor: string };

export const FREE_INVOICE = "Factura gratis (PDF)";

/** Botones que llevan a la prueba gratis («Empezar…», «Prueba gratis…», «… → registro»; la flecha se pierde al guardar). */
export function isTrialClick(name: string | null | undefined): boolean {
  return !!name && /^(Empezar|Prueba gratis)|\sregistro$/.test(name.trim());
}

/**
 * Personas (distintas por día) que descargan una factura gratis y, de ellas,
 * cuántas pulsan después ese mismo día un botón de la prueba gratis.
 */
export function freeInvoiceFunnel(clicks: { created_at: string; visitor: string; name: string | null }[], desde: string): { facturasGratis: number; facturasGratisPrueba: number } {
  const first = new Map<string, number>();
  const trial = new Map<string, number>();
  for (const e of clicks) {
    const dia = madridDay(new Date(e.created_at));
    if (dia < desde) continue;
    const k = `${dia}|${e.visitor}`;
    const t = Date.parse(e.created_at);
    if (e.name === FREE_INVOICE) first.set(k, Math.min(first.get(k) ?? Infinity, t));
    else if (isTrialClick(e.name)) trial.set(k, Math.max(trial.get(k) ?? -Infinity, t));
  }
  let prueba = 0;
  for (const [k, t] of first) if ((trial.get(k) ?? -Infinity) > t) prueba++;
  return { facturasGratis: first.size, facturasGratisPrueba: prueba };
}

/** Día (AAAA-MM-DD) en hora de Madrid. */
export function madridDay(d: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}

const top = (m: Map<string, number>, n = 10): Count[] =>
  [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, n).map(([clave, v]) => ({ clave, n: v }));

/** Calcula el resumen en memoria (modo de prueba y tests). */
export function summarize(
  events: StoredEvent[],
  users: { created_at: string; confirmed: boolean }[],
  subs: { status: string | null; cancel_at_period_end: boolean }[],
  dias: number,
  now = new Date(),
): Stats {
  dias = Math.max(1, Math.min(365, Math.round(dias) || 30));
  const days: string[] = [];
  for (let i = dias - 1; i >= 0; i--) days.push(madridDay(new Date(now.getTime() - i * 86400000)));
  const inRange = new Set(days);
  const ev = events.filter((e) => inRange.has(madridDay(new Date(e.created_at))));
  const views = ev.filter((e) => e.kind === "view");
  const dayOf = (e: StoredEvent) => madridDay(new Date(e.created_at));
  const uniq = (list: StoredEvent[], key: (e: StoredEvent) => string) => {
    const m = new Map<string, Set<string>>();
    for (const e of list) {
      const k = key(e);
      if (!m.has(k)) m.set(k, new Set());
      m.get(k)!.add(`${dayOf(e)}|${e.visitor}`);
    }
    return new Map([...m].map(([k, s]) => [k, s.size]));
  };
  const count = (list: StoredEvent[], key: (e: StoredEvent) => string) => {
    const m = new Map<string, number>();
    for (const e of list) m.set(key(e), (m.get(key(e)) ?? 0) + 1);
    return m;
  };
  const clicks = ev.filter((e) => e.kind === "click");
  const userDay = users.map((u) => madridDay(new Date(u.created_at)));
  const active = subs.filter((s) => s.status === "active" || s.status === "trialing");
  return {
    dias,
    visitas: views.length,
    personas: new Set(views.map((e) => `${dayOf(e)}|${e.visitor}`)).size,
    porDia: days.map((dia) => {
      const v = views.filter((e) => dayOf(e) === dia);
      return { dia, visitas: v.length, personas: new Set(v.map((e) => e.visitor)).size, registros: userDay.filter((d) => d === dia).length };
    }),
    paginas: top(count(views, (e) => e.path)),
    origenes: top(uniq(views, (e) => e.ref)),
    clics: top(uniq(clicks, (e) => e.name ?? "—")),
    empezar: new Set(clicks.filter((e) => e.name?.startsWith("Empezar")).map((e) => `${dayOf(e)}|${e.visitor}`)).size,
    // Personas que descargan una factura gratis y, de ellas, las que pulsan después la prueba.
    ...freeInvoiceFunnel(clicks, days[0] ?? "0000-00-00"),
    dispositivos: top(uniq(views, (e) => e.device)),
    registros: {
      total: users.length,
      confirmados: users.filter((u) => u.confirmed).length,
      enPeriodo: userDay.filter((d) => d >= days[0]).length,
    },
    suscripciones: {
      activas: active.length,
      seCancelan: active.filter((s) => s.cancel_at_period_end).length,
      impagadas: subs.filter((s) => s.status === "past_due" || s.status === "unpaid").length,
      canceladas: subs.filter((s) => s.status === "canceled").length,
    },
  };
}
