import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { authMode } from "@/lib/env";

/**
 * Proxy (antes "middleware"). En cada petición:
 *  1. Genera una Content-Security-Policy con nonce.
 *  2. Refresca la sesión de Supabase (rota los tokens en cookies).
 *  3. Redirige al login las rutas privadas sin sesión.
 *
 * Es solo una primera barrera: cada página, Server Action y Route Handler
 * vuelve a comprobar la sesión y la suscripción en el servidor.
 */
const PROTECTED_PREFIXES = ["/panel", "/cuenta", "/suscribirse", "/nueva-contrasena", "/prueba"];
const MOCK_SESSION_COOKIE = "despacho_mock_session";

export function buildCsp(nonce: string, embed = false): string {
  const isDev = process.env.NODE_ENV === "development";
  const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  return [
    `default-src 'self'`,
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    `style-src 'self' 'unsafe-inline'`,
    `img-src 'self' blob: data:`,
    `media-src 'self' blob:`,
    `font-src 'self'`,
    `connect-src 'self'${supabase ? ` ${supabase}` : ""}${isDev ? " ws:" : ""}`,
    `object-src 'none'`,
    `base-uri 'self'`,
    `form-action 'self' https://checkout.stripe.com https://billing.stripe.com`,
    // Las calculadoras de /embed/ se pueden insertar en cualquier web.
    embed ? `frame-ancestors *` : `frame-ancestors 'none'`,
    ...((process.env.NEXT_PUBLIC_APP_URL ?? "").startsWith("https://")
      ? ["upgrade-insecure-requests"]
      : []),
  ].join("; ");
}

type CookieToSet = { name: string; value: string; options?: Record<string, unknown> };

async function refreshSupabaseSession(request: NextRequest) {
  const toSet: CookieToSet[] = [];
  const extraHeaders: Record<string, string> = {};
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set(name, value);
            toSet.push({ name, value, options });
          });
          Object.assign(extraHeaders, headers);
        },
      },
    },
  );
  // getClaims() valida el JWT (y lo refresca si ha caducado).
  const { data } = await supabase.auth.getClaims();
  return { loggedIn: Boolean(data?.claims?.sub), toSet, extraHeaders };
}

export async function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const { pathname, search } = request.nextUrl;
  const csp = buildCsp(nonce, pathname.startsWith("/embed/"));
  const mode = authMode();

  let loggedIn = false;
  let toSet: CookieToSet[] = [];
  let extraHeaders: Record<string, string> = {};

  if (mode === "supabase") {
    try {
      ({ loggedIn, toSet, extraHeaders } = await refreshSupabaseSession(request));
    } catch (err) {
      console.error("[proxy] No se pudo refrescar la sesión", err);
    }
  } else if (mode === "mock") {
    // La firma se verifica en el servidor (getCurrentUser); aquí basta la presencia.
    loggedIn = request.cookies.has(MOCK_SESSION_COOKIE);
  }

  const isProtected = PROTECTED_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );

  let response: NextResponse;
  if (isProtected && !loggedIn) {
    const login = new URL("/login", request.url);
    login.searchParams.set("next", `${pathname}${search}`);
    response = NextResponse.redirect(login);
  } else {
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-nonce", nonce);
    requestHeaders.set("Content-Security-Policy", csp);
    response = NextResponse.next({ request: { headers: requestHeaders } });
  }

  toSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
  Object.entries(extraHeaders).forEach(([k, v]) => response.headers.set(k, v));
  response.headers.set("Content-Security-Policy", csp);
  return response;
}

export const config = {
  matcher: [
    {
      // Todo salvo estáticos, imágenes y el webhook de Stripe (que necesita el
      // cuerpo intacto y no usa sesión).
      source:
        "/((?!_next/static|_next/image|favicon.ico|api/stripe/webhook|api/whatsapp|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
