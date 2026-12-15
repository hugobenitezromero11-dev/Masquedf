import "server-only";
import { ConfigError } from "@/lib/env";

function required(name: string): string {
  const v = process.env[name];
  if (!v || v.trim() === "") throw new ConfigError(name);
  return v;
}

export const secrets = {
  supabaseUrl: () => required("NEXT_PUBLIC_SUPABASE_URL"),
  supabaseAnonKey: () => required("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
  supabaseServiceRoleKey: () => required("SUPABASE_SERVICE_ROLE_KEY"),
  stripeSecretKey: () => required("STRIPE_SECRET_KEY"),
  stripeWebhookSecret: () => required("STRIPE_WEBHOOK_SECRET"),
  stripePriceId: () => required("STRIPE_PRICE_ID"),
  mockSessionSecret: () =>
    process.env.MOCK_SESSION_SECRET?.trim() ||
    "solo-desarrollo-secreto-del-modo-de-prueba-no-usar-en-produccion",
};
