/**
 * Programa de invitaciones: «Invita a 3 amigos y llévate un 50 % de descuento
 * en tu suscripción». Reglas puras (sin red ni base de datos) para poder
 * probarlas.
 */

/** Amigos que tienen que registrarse (y confirmar su email) para ganar el premio. */
export const REFERRALS_NEEDED = 3;
/** Descuento que se gana. */
export const REFERRAL_PERCENT_OFF = 50;
/** Cupón de Stripe (se crea solo la primera vez que hace falta). */
export const REFERRAL_COUPON_ID = "MASQUEDF-INVITA3-50";
/** Cookie que guarda el código de quien te invitó hasta que te registras. */
export const REFERRAL_COOKIE = "mqdf_invita";
export const REFERRAL_COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 días

// Sin 0/O ni 1/I/L para que se pueda dictar sin errores.
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const CODE_LENGTH = 7;
const CODE_RE = /^[A-Z2-9]{6,12}$/;

/** Código aleatorio a partir de bytes aleatorios (inyectables para los tests). */
export function makeCode(bytes: Uint8Array): string {
  let out = "";
  for (let i = 0; i < CODE_LENGTH; i++) out += ALPHABET[(bytes[i] ?? 0) % ALPHABET.length];
  return out;
}

export function randomCode(): string {
  const bytes = new Uint8Array(CODE_LENGTH);
  crypto.getRandomValues(bytes);
  return makeCode(bytes);
}

/** Normaliza lo que llega por la URL o la cookie; null si no es un código válido. */
export function normalizeCode(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const code = raw.trim().toUpperCase();
  return CODE_RE.test(code) ? code : null;
}

/**
 * Email "canónico" para detectar que alguien se invita a sí mismo con alias
 * (ana+1@gmail.com, a.n.a@gmail.com…).
 */
export function canonicalEmail(email: string): string {
  const [rawLocal = "", rawDomain = ""] = email.trim().toLowerCase().split("@");
  const domain = rawDomain === "googlemail.com" ? "gmail.com" : rawDomain;
  let local = rawLocal.split("+")[0] ?? "";
  if (domain === "gmail.com") local = local.replace(/\./g, "");
  return `${local}@${domain}`;
}

export type ReferralStatus = "pending" | "earned" | "applied";

export type ReferralProgress = {
  confirmed: number;
  needed: number;
  remaining: number;
  status: ReferralStatus;
};

export function referralProgress(confirmed: number, appliedAt: string | null): ReferralProgress {
  const status: ReferralStatus = appliedAt ? "applied" : confirmed >= REFERRALS_NEEDED ? "earned" : "pending";
  return {
    confirmed: Math.max(0, confirmed),
    needed: REFERRALS_NEEDED,
    remaining: Math.max(0, REFERRALS_NEEDED - confirmed),
    status,
  };
}

export function inviteUrl(appUrl: string, code: string): string {
  return `${appUrl.replace(/\/+$/, "")}/i/${code}`;
}

export function shareText(url: string): string {
  return `Yo llevo mis facturas, gastos y tareas de autónomo con Masquedf, con un asistente con IA. Pruébalo 3 días gratis: ${url}`;
}
