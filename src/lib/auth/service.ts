import "server-only";
import crypto from "node:crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { appUrl, authMode, ConfigError } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { mockCollection, mockWrite, type Row } from "@/lib/mock/db";
import {
  createMockSessionToken,
  hashPassword,
  MOCK_SESSION_COOKIE,
  MOCK_SESSION_MAX_AGE,
  verifyMockSessionToken,
  verifyPassword,
} from "@/lib/mock/session";

export type User = { id: string; email: string };
export type AuthResult = { ok: true; needsConfirmation?: boolean; userId?: string } | { ok: false; error: string };

function ensureConfigured() {
  if (authMode() === "unconfigured") throw new ConfigError("Supabase");
}

/** Usuario actual verificado en el servidor (memoizado por petición). */
export const getCurrentUser = cache(async (): Promise<User | null> => {
  // Sin configurar (web pública en "Próximamente") nadie tiene sesión.
  if (authMode() === "unconfigured") return null;
  if (authMode() === "mock") {
    const uid = verifyMockSessionToken((await cookies()).get(MOCK_SESSION_COOKIE)?.value);
    if (!uid) return null;
    const u = mockCollection("users").find((r) => r.id === uid);
    return u ? { id: u.id, email: String(u.email) } : null;
  }
  const supabase = await createSupabaseServerClient();
  // getUser() valida el token contra el servidor de Auth de Supabase.
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;
  return { id: data.user.id, email: data.user.email ?? "" };
});

function translateSupabaseError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "Email o contraseña incorrectos.";
  if (m.includes("email not confirmed"))
    return "Aún no has confirmado tu email. Revisa tu bandeja de entrada.";
  if (m.includes("already registered")) return "Ya existe una cuenta con ese email.";
  if (m.includes("rate limit") || m.includes("too many"))
    return "Demasiados intentos. Espera unos minutos y vuelve a probar.";
  if (m.includes("weak") || m.includes("password"))
    return "La contraseña no cumple los requisitos de seguridad.";
  if (m.includes("same password")) return "La nueva contraseña debe ser distinta de la anterior.";
  return "No se ha podido completar la operación. Inténtalo de nuevo.";
}

async function setMockSession(uid: string) {
  (await cookies()).set(MOCK_SESSION_COOKIE, createMockSessionToken(uid), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && appUrl().startsWith("https://"),
    path: "/",
    maxAge: MOCK_SESSION_MAX_AGE,
  });
}

export async function signUp(email: string, password: string): Promise<AuthResult> {
  ensureConfigured();
  if (authMode() === "mock") {
    const exists = mockCollection("users").some((u) => u.email === email);
    if (exists) return { ok: false, error: "Ya existe una cuenta con ese email." };
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    mockWrite((db) => {
      (db.collections.users ??= []).push({ id, email, password_hash: hashPassword(password), created_at: now });
      (db.collections.profiles ??= []).push({ id, email, created_at: now });
    });
    await setMockSession(id);
    return { ok: true, needsConfirmation: false, userId: id };
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${appUrl()}/auth/confirm?next=/suscribirse` },
  });
  if (error) return { ok: false, error: translateSupabaseError(error.message) };
  return { ok: true, needsConfirmation: !data.session, userId: data.user?.id };
}

export async function signIn(email: string, password: string): Promise<AuthResult> {
  ensureConfigured();
  if (authMode() === "mock") {
    const u = mockCollection("users").find((r) => r.email === email);
    // Se verifica siempre una contraseña para no revelar si el email existe.
    const ok = verifyPassword(password, String(u?.password_hash ?? "x:00"));
    if (!u || !ok) return { ok: false, error: "Email o contraseña incorrectos." };
    await setMockSession(u.id);
    return { ok: true };
  }
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { ok: false, error: translateSupabaseError(error.message) };
  return { ok: true };
}

export async function signOut(): Promise<void> {
  ensureConfigured();
  if (authMode() === "mock") {
    (await cookies()).delete(MOCK_SESSION_COOKIE);
    return;
  }
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
}

export async function requestPasswordReset(email: string): Promise<AuthResult> {
  ensureConfigured();
  if (authMode() === "mock") return { ok: true };
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${appUrl()}/auth/confirm?next=/nueva-contrasena`,
  });
  // No revelamos si el email existe: solo informamos de límites de envío.
  if (error && /rate limit|too many/i.test(error.message)) {
    return { ok: false, error: translateSupabaseError(error.message) };
  }
  return { ok: true };
}

export async function updatePassword(userId: string, password: string): Promise<AuthResult> {
  ensureConfigured();
  if (authMode() === "mock") {
    mockWrite((db) => {
      const u = (db.collections.users ?? []).find((r: Row) => r.id === userId);
      if (u) u.password_hash = hashPassword(password);
    });
    return { ok: true };
  }
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { ok: false, error: translateSupabaseError(error.message) };
  return { ok: true };
}

/** Borra el usuario y, en cascada, todos sus datos (derecho de supresión). */
export async function deleteUserAccount(userId: string): Promise<void> {
  ensureConfigured();
  if (authMode() === "mock") {
    mockWrite((db) => {
      for (const [name, rows] of Object.entries(db.collections)) {
        db.collections[name] = rows.filter(
          (r) => r.id !== userId && r.user_id !== userId,
        );
      }
    });
    (await cookies()).delete(MOCK_SESSION_COOKIE);
    return;
  }
  const admin = createSupabaseAdminClient();
  const { error } = await admin.auth.admin.deleteUser(userId);
  if (error) throw new Error(`No se pudo borrar el usuario: ${error.message}`);
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
}
