import "server-only";
import { redirect } from "next/navigation";
import { getCurrentUser, type User } from "./service";

/** Exige sesión iniciada; si no, redirige al login conservando el destino. */
export async function requireUser(nextPath?: string): Promise<User> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(nextPath ? `/login?next=${encodeURIComponent(nextPath)}` : "/login");
  }
  return user;
}
