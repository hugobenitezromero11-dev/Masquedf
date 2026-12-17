import { NextResponse, type NextRequest } from "next/server";
import { emailsConfigured, emailsSecret } from "@/lib/emails/service";
import { safeEqual } from "@/lib/emails/token";
import { envioDisponible, enviarPendientes } from "@/lib/verifactu/sender";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Reintenta los registros VERI*FACTU pendientes. Lo llama el cron del Worker (worker.ts). */
export async function POST(request: NextRequest) {
  const auth = request.headers.get("authorization") ?? "";
  if (!emailsConfigured() || !safeEqual(auth, `Bearer ${emailsSecret()}`)) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  if (!envioDisponible()) return NextResponse.json({ ok: true, enviados: 0, motivo: "envío no configurado" });
  const enviados = await enviarPendientes();
  return NextResponse.json({ ok: true, enviados });
}
