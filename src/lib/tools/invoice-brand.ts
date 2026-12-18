import { z } from "zod";

/**
 * Marca del emisor en facturas y presupuestos. Todo es opcional: sin logo ni
 * nombre comercial, el documento usa un monograma con las iniciales.
 * Se guarda dentro del JSON `issuer` de cada documento (no requiere cambios en
 * la base de datos) y el siguiente documento la hereda del último.
 */

export const TEMPLATES = [
  { id: "moderna", label: "Moderna", hint: "Cabecera de color" },
  { id: "clasica", label: "Clásica", hint: "Sobria y formal" },
  { id: "elegante", label: "Elegante", hint: "Minimalista con filete" },
] as const;
export type TemplateId = (typeof TEMPLATES)[number]["id"];

export const ACCENTS = [
  { hex: "#4f46e5", label: "Índigo" },
  { hex: "#2563eb", label: "Azul" },
  { hex: "#0f766e", label: "Verde azulado" },
  { hex: "#059669", label: "Esmeralda" },
  { hex: "#9f1239", label: "Burdeos" },
  { hex: "#ea580c", label: "Naranja" },
  { hex: "#334155", label: "Grafito" },
  { hex: "#111827", label: "Negro" },
] as const;

export const DEFAULT_ACCENT = ACCENTS[0].hex;
/** Tamaño máximo del logo ya comprimido (como data URL). */
export const MAX_LOGO_CHARS = 300_000;
const LOGO_RE = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/;

const text = (max: number) => z.string().trim().max(max, { error: `Máximo ${max} caracteres.` });

/** Quita espacios y pasa a mayúsculas: "es91 2100 0418..." → "ES9121000418...". */
export const compactIban = (s: string) => s.replace(/[\s-]/g, "").toUpperCase();

/** Valida un IBAN con su dígito de control (ISO 13616, mod 97). */
export function ibanValid(input: string): boolean {
  const s = compactIban(input);
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(s)) return false;
  if (s.startsWith("ES") && s.length !== 24) return false;
  const moved = s.slice(4) + s.slice(0, 4);
  let rem = 0;
  for (const ch of moved) {
    const v = ch >= "A" ? String(ch.charCodeAt(0) - 55) : ch;
    for (const d of v) rem = (rem * 10 + Number(d)) % 97;
  }
  return rem === 1;
}

/** "ES9121000418450200051332" → "ES91 2100 0418 4502 0005 1332". */
export const formatIban = (s: string) => compactIban(s).replace(/(.{4})/g, "$1 ").trim();

/** Enlace de pago https con dominio, o null (evita javascript:, data:, etc.). */
export function safePayUrl(v: string): URL | null {
  try {
    const u = new URL(v);
    if (u.protocol !== "https:" || !/^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(u.hostname) || u.username || u.password) return null;
    return u;
  } catch {
    return null;
  }
}

const PAYPAL_HOSTS = new Set(["paypal.me", "www.paypal.me"]);

/**
 * Enlace «Pagar ahora» de una factura. El cobro va directo a la cuenta del
 * autónomo (Stripe, PayPal, Revolut, Bizum de su banco…): Masquedf no toca el
 * dinero. En PayPal.me se añade el importe para que el cliente no lo teclee.
 */
export function payLink(payUrl: string, totalCents: number): string | null {
  const u = payUrl ? safePayUrl(payUrl) : null;
  if (!u) return null;
  const parts = u.pathname.split("/").filter(Boolean);
  if (PAYPAL_HOSTS.has(u.hostname.toLowerCase()) && parts.length === 1 && totalCents > 0) {
    u.pathname = `/${parts[0]}/${(totalCents / 100).toFixed(2)}EUR`;
  }
  return u.toString();
}

export const brandSchema = z.object({
  trade_name: text(80).default(""),
  phone: text(30).default(""),
  website: text(120)
    .default("")
    .refine((v) => !v || /^(https?:\/\/)?[\w.-]+\.[a-z]{2,}(\/\S*)?$/i.test(v), { error: "Web no válida." }),
  iban: z
    .string()
    .trim()
    .max(42)
    .default("")
    .refine((v) => !v || ibanValid(v), { error: "IBAN no válido: revisa los números." })
    .transform((v) => (v ? formatIban(v) : "")),
  pay_url: z
    .string()
    .trim()
    .max(200, { error: "Máximo 200 caracteres." })
    .default("")
    .transform((v) => (v && !/^https?:\/\//i.test(v) ? `https://${v}` : v))
    .refine((v) => !v || safePayUrl(v) !== null, { error: "Enlace no válido: copia el enlace completo (https://…)." }),
  logo: z
    .string()
    .max(MAX_LOGO_CHARS, { error: "El logo es demasiado grande." })
    .default("")
    .refine((v) => !v || LOGO_RE.test(v), { error: "Logo no válido (usa PNG, JPG o WEBP)." }),
  color: z
    .string()
    .trim()
    .toLowerCase()
    .default(DEFAULT_ACCENT)
    .refine((v) => /^#[0-9a-f]{6}$/.test(v), { error: "Color no válido." }),
  template: z.enum(["moderna", "clasica", "elegante"]).default("moderna"),
  footer: text(300).default(""),
});

export type Brand = z.output<typeof brandSchema>;

export const EMPTY_BRAND: Brand = {
  trade_name: "",
  phone: "",
  website: "",
  iban: "",
  pay_url: "",
  logo: "",
  color: DEFAULT_ACCENT,
  template: "moderna",
  footer: "",
};

/** Completa con valores por defecto los documentos antiguos (sin marca). */
export function brandOf(issuer: unknown): Brand {
  const r = brandSchema.safeParse(issuer ?? {});
  if (r.success) return r.data;
  // Si algún campo antiguo no valida, se conservan los que sí.
  const raw = (issuer ?? {}) as Record<string, unknown>;
  const out = { ...EMPTY_BRAND };
  for (const key of Object.keys(EMPTY_BRAND) as (keyof Brand)[]) {
    const one = brandSchema.shape[key].safeParse(raw[key]);
    if (one.success) (out as Record<string, unknown>)[key] = one.data;
  }
  return out;
}

/** Luminancia relativa (WCAG) de un color #rrggbb. */
export function luminance(hex: string): number {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = c.map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Texto legible (blanco o casi negro) sobre un fondo del color de marca. */
export const textOn = (hex: string) => (luminance(hex) > 0.4 ? "#0f172a" : "#ffffff");

/**
 * Color de marca utilizable como texto sobre blanco: si es demasiado claro
 * (contraste < 4,5:1), se usa un gris oscuro para títulos y cifras.
 */
export function inkFor(hex: string): string {
  const contrast = 1.05 / (luminance(hex) + 0.05);
  return contrast >= 4.5 ? hex : "#0f172a";
}

/** Iniciales para el monograma: "Estudio Lúa Diseño" → "EL". */
export function initials(name: string): string {
  const words = name
    .replace(/\b(S\.?L\.?U?|S\.?A\.?|S\.?C\.?)\b\.?/gi, "")
    .split(/\s+/)
    .filter((w) => w.length > 1 || /\d/.test(w));
  const letters = words.slice(0, 2).map((w) => w[0]!.toUpperCase());
  return letters.join("") || "·";
}
