import { NextResponse, type NextRequest } from "next/server";
import { emailsConfigured, emailsSecret } from "@/lib/emails/service";
import { safeEqual } from "@/lib/emails/token";
import { runRecurringInvoices } from "@/lib/recurring/run";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Emite las facturas recurrentes del día. Lo llama el cron del Worker cada hora (worker.ts). */
export async function POST(request: NextRequest) {
  const auth = request.headers.get("authorization") ?? "";
  if (!emailsConfigured() || !safeEqual(auth, `Bearer ${emailsSecret()}`)) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const summary = await runRecurringInvoices();
  console.info("[recurrentes]", summary);
  return NextResponse.json({ ok: true, summary });
}
