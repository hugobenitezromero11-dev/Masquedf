import { NextResponse, type NextRequest } from "next/server";
import { appUrl } from "@/lib/env";
import { eventSchema, isBot, toEvent } from "@/lib/analytics/events";
import { recordEvent, visitorId } from "@/lib/analytics/store";

/**
 * Recibe visitas y clics anónimos de la web pública (navigator.sendBeacon).
 * Sin cookies; no se guarda la IP ni nada que identifique a nadie.
 */
export async function POST(request: NextRequest) {
  const none = new NextResponse(null, { status: 204 });
  // Solo desde nuestra propia web.
  const origin = request.headers.get("origin");
  const allowed = new Set([request.nextUrl.origin, new URL(appUrl()).origin]);
  if (!origin || !allowed.has(origin)) return new NextResponse(null, { status: 403 });

  const ua = request.headers.get("user-agent") ?? "";
  if (isBot(ua)) return none;

  const text = await request.text();
  if (text.length > 2000) return new NextResponse(null, { status: 413 });
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return new NextResponse(null, { status: 400 });
  }
  const parsed = eventSchema.safeParse(json);
  if (!parsed.success) return new NextResponse(null, { status: 400 });

  const event = toEvent(parsed.data, ua, request.nextUrl.hostname);
  if (!event) return none;

  const ip =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-nf-client-connection-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "0.0.0.0";
  await recordEvent(event, visitorId(ip, ua));
  return none;
}
