import { NextResponse, type NextRequest } from "next/server";
import { appUrl } from "@/lib/env";
import { normalizeCode, REFERRAL_COOKIE, REFERRAL_COOKIE_MAX_AGE } from "@/lib/referrals/rules";

/**
 * Enlace personal de invitación: masquedf.es/i/CODIGO. Guarda el código en
 * una cookie y lleva al registro. La comprobación real se hace al registrarse.
 */
export async function GET(request: NextRequest, ctx: RouteContext<"/i/[code]">) {
  const { code: raw } = await ctx.params;
  const code = normalizeCode(raw);
  const res = NextResponse.redirect(new URL(code ? "/registro?invitado=1" : "/registro", request.nextUrl.origin));
  if (code) {
    res.cookies.set(REFERRAL_COOKIE, code, {
      httpOnly: true,
      sameSite: "lax",
      secure: appUrl().startsWith("https://"),
      path: "/",
      maxAge: REFERRAL_COOKIE_MAX_AGE,
    });
  }
  return res;
}
