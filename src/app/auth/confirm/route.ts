import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { authMode } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { safeNextPath } from "@/lib/validation/auth";
import { onReferredConfirmed } from "@/lib/referrals/service";

const OTP_TYPES: EmailOtpType[] = ["signup", "invite", "magiclink", "recovery", "email_change", "email"];

/**
 * Destino de los enlaces de email de Supabase (confirmación de registro y
 * recuperación de contraseña). Admite el flujo PKCE (?code=) y token_hash.
 */
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const next = safeNextPath(url.searchParams.get("next"));
  const fail = NextResponse.redirect(new URL("/auth/error", url.origin));
  if (authMode() !== "supabase") return fail;

  const supabase = await createSupabaseServerClient();
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;

  if (code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      await rewardReferrer(data.user?.id);
      return NextResponse.redirect(new URL(next, url.origin));
    }
  } else if (tokenHash && type && OTP_TYPES.includes(type)) {
    const { data, error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) {
      if (type === "signup" || type === "email") await rewardReferrer(data.user?.id);
      const dest = type === "recovery" ? "/nueva-contrasena" : next;
      return NextResponse.redirect(new URL(dest, url.origin));
    }
  }
  return fail;
}

/** Un invitado acaba de confirmar su email: puede que quien le invitó llegue a 3. */
async function rewardReferrer(userId: string | undefined) {
  if (!userId) return;
  try {
    await onReferredConfirmed(userId);
  } catch (err) {
    console.error("[invitaciones] confirmar", err);
  }
}
