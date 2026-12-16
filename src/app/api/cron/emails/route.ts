import { NextResponse, type NextRequest } from "next/server";
import { emailsConfigured, emailsSecret, runAutomaticEmails } from "@/lib/emails/service";
import { safeEqual } from "@/lib/emails/token";

export const dynamic = "force-dynamic";

/** Lo llama el cron del Worker cada hora (worker.ts). Protegido con EMAILS_SECRET. */
export async function POST(request: NextRequest) {
  const auth = request.headers.get("authorization") ?? "";
  if (!emailsConfigured() || !safeEqual(auth, `Bearer ${emailsSecret()}`)) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const summary = await runAutomaticEmails();
  console.info("[emails] enviados", summary);
  return NextResponse.json({ ok: true, summary });
}
