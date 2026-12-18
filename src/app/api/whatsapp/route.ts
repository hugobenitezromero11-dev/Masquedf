import { after, NextResponse, type NextRequest } from "next/server";
import { appSecret, handleIncoming, verifyToken, whatsappConfigured } from "@/lib/whatsapp/bot";
import { parseWebhook, validSignature } from "@/lib/whatsapp/core";

export const dynamic = "force-dynamic";

/** Meta verifica el webhook con un GET (hub.challenge). */
export function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams;
  if (whatsappConfigured() && q.get("hub.mode") === "subscribe" && q.get("hub.verify_token") === verifyToken()) {
    return new NextResponse(q.get("hub.challenge") ?? "", { status: 200, headers: { "content-type": "text/plain" } });
  }
  return NextResponse.json({ error: "No autorizado" }, { status: 403 });
}

/** Mensajes entrantes. Responde 200 al momento y contesta en segundo plano. */
export async function POST(request: NextRequest) {
  if (!whatsappConfigured()) return NextResponse.json({ error: "No configurado" }, { status: 404 });
  const raw = await request.text();
  if (!(await validSignature(raw, request.headers.get("x-hub-signature-256"), appSecret()))) {
    return NextResponse.json({ error: "Firma no válida" }, { status: 401 });
  }
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ ok: true });
  }
  const list = parseWebhook(body);
  if (list.length) after(() => handleIncoming(list).catch((e) => console.error("[whatsapp]", e)));
  return NextResponse.json({ ok: true });
}
