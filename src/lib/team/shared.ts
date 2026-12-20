import "server-only";
import { hasActiveAccess } from "@/lib/billing/access";
import { getSubscriptionStore } from "@/lib/billing/store";
import { getSystemRepo, type Repo } from "@/lib/data/repo";
import { authMode } from "@/lib/env";
import { mockCollection } from "@/lib/mock/db";
import { PUBLIC_TOKEN_RE } from "@/lib/quotes/token";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { TeamAccess } from "./core";

/**
 * Acceso de equipo por su enlace. El enlace es un secreto de 192 bits; deja de
 * funcionar si el dueño lo revoca o pierde la suscripción. Devuelve también el
 * repositorio del dueño (filtra siempre por su user_id).
 */
export async function findTeamAccess(token: string): Promise<{ access: TeamAccess; repo: Repo } | null> {
  if (!PUBLIC_TOKEN_RE.test(token)) return null;
  let access: TeamAccess | null = null;
  if (authMode() === "supabase") {
    const { data, error } = await createSupabaseAdminClient().from("team_access").select("*").eq("token", token).maybeSingle();
    if (error) {
      console.error("[equipo]", error.message);
      return null;
    }
    access = (data as TeamAccess | null) ?? null;
  } else if (authMode() === "mock") {
    const row = mockCollection("team_access").find((r) => r.token === token);
    access = row ? (structuredClone(row) as unknown as TeamAccess) : null;
  }
  if (!access) return null;
  const sub = await getSubscriptionStore().getByUserId(access.user_id);
  if (!hasActiveAccess(sub)) return null;
  return { access, repo: getSystemRepo(access.user_id) };
}

/** Marca el último uso (como mucho una vez por hora). */
export async function touchTeamAccess(access: TeamAccess, repo: Repo): Promise<void> {
  const last = access.last_used_at ? Date.parse(access.last_used_at) : 0;
  if (Date.now() - last < 3600_000) return;
  try {
    await repo.update("team_access", access.id, { last_used_at: new Date().toISOString() });
  } catch (err) {
    console.error("[equipo] touch", err);
  }
}

