import { NextResponse, type NextRequest } from "next/server";
import { appUrl } from "@/lib/env";

/**
 * Errores de JavaScript que ocurren en los navegadores de la web pública
 * (mensaje, fichero y ruta, sin datos personales). Solo se escriben en los
 * registros del Worker para poder arreglarlos; no se guardan en la base de datos.
 */
export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  const allowed = new Set([request.nextUrl.origin, new URL(appUrl()).origin]);
  if (!origin || !allowed.has(origin)) return new NextResponse(null, { status: 403 });
  const text = await request.text();
  if (text.length > 4000) return new NextResponse(null, { status: 413 });
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(text);
  } catch {
    return new NextResponse(null, { status: 400 });
  }
  const cut = (v: unknown, n: number) => (typeof v === "string" ? v.slice(0, n) : "");
  console.error(
    "[client-error]",
    JSON.stringify({
      m: cut(body.m, 400),
      s: cut(body.s, 1500),
      src: cut(body.src, 200),
      p: cut(body.p, 200),
      ua: (request.headers.get("user-agent") ?? "").slice(0, 200),
      colo: (request as unknown as { cf?: { colo?: string } }).cf?.colo ?? "",
    }),
  );
  return new NextResponse(null, { status: 204 });
}
