"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { fromZodError, pickValues, type ActionResult } from "@/lib/action-result";
import {
  loginSchema,
  newPasswordSchema,
  recoverSchema,
  registerSchema,
  safeNextPath,
} from "@/lib/validation/auth";
import {
  getCurrentUser,
  requestPasswordReset,
  signIn,
  signOut,
  signUp,
  updatePassword,
} from "@/lib/auth/service";
import { REFERRAL_COOKIE } from "@/lib/referrals/rules";
import { recordReferral } from "@/lib/referrals/service";

const GENERIC_ERROR = "Ha ocurrido un error inesperado. Inténtalo de nuevo en unos minutos.";

export async function loginAction(_: ActionResult, formData: FormData): Promise<ActionResult> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  const values = pickValues(formData, ["email"]);
  if (!parsed.success) return fromZodError(parsed.error, values);
  try {
    const res = await signIn(parsed.data.email, parsed.data.password);
    if (!res.ok) return { ok: false, error: res.error, values };
  } catch (err) {
    console.error("[auth] login", err);
    return { ok: false, error: GENERIC_ERROR };
  }
  redirect(safeNextPath(formData.get("next")));
}

export async function registerAction(_: ActionResult, formData: FormData): Promise<ActionResult> {
  const parsed = registerSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    confirm: formData.get("confirm"),
    terms: formData.get("terms"),
  });
  const values = pickValues(formData, ["email"]);
  if (!parsed.success) return fromZodError(parsed.error, values);
  let needsConfirmation = false;
  try {
    const res = await signUp(parsed.data.email, parsed.data.password);
    if (!res.ok) return { ok: false, error: res.error, values };
    needsConfirmation = Boolean(res.needsConfirmation);
    if (res.userId) await saveReferral(res.userId, parsed.data.email);
  } catch (err) {
    console.error("[auth] registro", err);
    return { ok: false, error: GENERIC_ERROR };
  }
  if (needsConfirmation) {
    return {
      ok: true,
      message:
        "Te hemos enviado un email de confirmación. Abre el enlace para activar tu cuenta y después elige tu suscripción.",
    };
  }
  redirect("/suscribirse");
}

/** Si llegó con un enlace de invitación, apunta quién le invitó (nunca bloquea el registro). */
async function saveReferral(userId: string, email: string) {
  const jar = await cookies();
  const code = jar.get(REFERRAL_COOKIE)?.value;
  if (!code) return;
  try {
    await recordReferral(userId, email, code);
  } catch (err) {
    console.error("[invitaciones] registrar", err);
  }
  jar.delete(REFERRAL_COOKIE);
}

export async function logoutAction(): Promise<void> {
  try {
    await signOut();
  } catch (err) {
    console.error("[auth] logout", err);
  }
  redirect("/");
}

export async function recoverAction(_: ActionResult, formData: FormData): Promise<ActionResult> {
  const parsed = recoverSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) return fromZodError(parsed.error, pickValues(formData, ["email"]));
  try {
    const res = await requestPasswordReset(parsed.data.email);
    if (!res.ok) return { ok: false, error: res.error };
  } catch (err) {
    console.error("[auth] recuperar", err);
    return { ok: false, error: GENERIC_ERROR };
  }
  return {
    ok: true,
    message:
      "Si existe una cuenta con ese email, recibirás un enlace para crear una contraseña nueva.",
  };
}

export async function newPasswordAction(_: ActionResult, formData: FormData): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "El enlace ha caducado. Solicita uno nuevo." };
  const parsed = newPasswordSchema.safeParse({
    password: formData.get("password"),
    confirm: formData.get("confirm"),
  });
  if (!parsed.success) return fromZodError(parsed.error);
  try {
    const res = await updatePassword(user.id, parsed.data.password);
    if (!res.ok) return { ok: false, error: res.error };
  } catch (err) {
    console.error("[auth] nueva contraseña", err);
    return { ok: false, error: GENERIC_ERROR };
  }
  redirect("/cuenta?aviso=contrasena");
}
