/**
 * Detección de configuración y del MODO DE PRUEBA.
 *
 * Este módulo no expone valores secretos: solo dice qué está configurado.
 * Los secretos se leen en src/lib/server/secrets.ts (marcado server-only).
 */

const has = (v: string | undefined): v is string =>
  typeof v === "string" && v.trim() !== "";

/** El modo de prueba nunca puede activarse en producción (Cloudflare, Netlify o Vercel). */
export function mockAllowed(): boolean {
  if (
    process.env.APP_ENV === "production" ||
    process.env.VERCEL_ENV === "production" ||
    process.env.CONTEXT === "production"
  )
    return false;
  return (
    process.env.NODE_ENV !== "production" ||
    process.env.ALLOW_MOCK_MODE === "true"
  );
}

export function supabaseConfigured(): boolean {
  return (
    has(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    has(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) &&
    has(process.env.SUPABASE_SERVICE_ROLE_KEY)
  );
}

export function stripeConfigured(): boolean {
  return (
    has(process.env.STRIPE_SECRET_KEY) &&
    has(process.env.STRIPE_WEBHOOK_SECRET) &&
    has(process.env.STRIPE_PRICE_ID)
  );
}

export type AuthMode = "supabase" | "mock" | "unconfigured";
export type PaymentsMode = "stripe" | "mock" | "unconfigured";

export function authMode(): AuthMode {
  if (supabaseConfigured()) return "supabase";
  return mockAllowed() ? "mock" : "unconfigured";
}

export function paymentsMode(): PaymentsMode {
  if (stripeConfigured()) return "stripe";
  return mockAllowed() ? "mock" : "unconfigured";
}

export function isTestMode(): boolean {
  return authMode() === "mock" || paymentsMode() === "mock";
}

export function appUrl(): string {
  const url = process.env.NEXT_PUBLIC_APP_URL;
  return (has(url) ? url : "http://localhost:3000").replace(/\/+$/, "");
}

export class ConfigError extends Error {
  constructor(what: string) {
    super(
      `Falta configuración: ${what}. Revisa las variables de entorno (ver .env.example).`,
    );
    this.name = "ConfigError";
  }
}

/**
 * ¿Está la app abierta a registros? Solo si autenticación y pagos están
 * configurados (o en modo de prueba). Si no, la web pública muestra
 * "Próximamente" y no se puede entrar.
 */
export function signupsOpen(): boolean {
  return authMode() !== "unconfigured" && paymentsMode() !== "unconfigured";
}
