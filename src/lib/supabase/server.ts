import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { secrets } from "@/lib/server/secrets";

/**
 * Cliente de Supabase ligado a la sesión del usuario (clave anon + JWT del
 * usuario). Todas las consultas pasan por Row Level Security.
 */
export async function createSupabaseServerClient() {
  const cookieStore = await cookies();
  return createServerClient(secrets.supabaseUrl(), secrets.supabaseAnonKey(), {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Llamado desde un Server Component: no se pueden escribir cookies.
          // El proxy se encarga de refrescar la sesión.
        }
      },
    },
  });
}
