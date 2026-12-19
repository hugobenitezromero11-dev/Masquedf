import { NextResponse, type NextRequest } from "next/server";
import { emailsSecret } from "@/lib/emails/service";
import { safeEqual } from "@/lib/emails/token";
import { runInvoiceReminders } from "@/lib/reminders/run";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Envía los recordatorios de facturas impagadas del día. Lo llama el cron del Worker cada hora (worker.ts). */
export async function POST(request: NextRequest) {
  const auth = request.headers.get("authorization") ?? "";
  const secret = emailsSecret();
  if (secret.length < 16 || !safeEqual(auth, `Bearer ${secret}`)) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const summary = await runInvoiceReminders();
  console.info("[impagos]", summary);
  return NextResponse.json({ ok: true, summary });
}
