import "server-only";
import { createClient } from "@supabase/supabase-js";
import { secrets } from "@/lib/server/secrets";

/**
 * Cliente con la service role key: SALTA el RLS. Úsalo solo en el servidor
 * para operaciones de sistema (webhooks de Stripe, borrado de cuenta).
 */
export function createSupabaseAdminClient() {
  return createClient(secrets.supabaseUrl(), secrets.supabaseServiceRoleKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
