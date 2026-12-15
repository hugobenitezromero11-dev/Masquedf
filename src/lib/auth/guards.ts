import "server-only";
import { redirect } from "next/navigation";
import { getCurrentUser, type User } from "./service";
import { hasActiveAccess } from "@/lib/billing/access";
import { getSubscriptionForUser } from "@/lib/billing/subscription";

/** Exige sesión iniciada; si no, redirige al login conservando el destino. */
export async function requireUser(nextPath?: string): Promise<User> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(nextPath ? `/login?next=${encodeURIComponent(nextPath)}` : "/login");
  }
  return user;
}

/**
 * Exige sesión Y suscripción activa, comprobada en el servidor contra la base
 * de datos. Se llama en cada página de /panel, en cada Server Action y en cada
 * Route Handler de la herramienta (los layouts no bastan: no se re-ejecutan
 * en todas las navegaciones ni protegen las Server Actions).
 */
export async function requireSubscriber(nextPath = "/panel"): Promise<User> {
  const user = await requireUser(nextPath);
  const sub = await getSubscriptionForUser(user.id);
  if (!hasActiveAccess(sub)) redirect("/suscribirse");
  return user;
}

/** Variante para Route Handlers: devuelve null en vez de redirigir. */
export async function getSubscriberOrNull(): Promise<
  { user: User; status: "ok" } | { user: User | null; status: "unauthenticated" | "no-subscription" }
> {
  const user = await getCurrentUser();
  if (!user) return { user: null, status: "unauthenticated" };
  const sub = await getSubscriptionForUser(user.id);
  if (!hasActiveAccess(sub)) return { user, status: "no-subscription" };
  return { user, status: "ok" };
}
