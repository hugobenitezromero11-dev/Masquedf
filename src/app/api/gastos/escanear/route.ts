import { NextResponse, type NextRequest } from "next/server";
import { getSubscriberOrNull } from "@/lib/auth/guards";
import { appUrl } from "@/lib/env";
import { LIMITE_DIA, LIMITE_MES } from "@/lib/ia/shared";
import { SCAN_MAX_BYTES, SCAN_TYPES, type ScanType } from "@/lib/ia/expense-scan";
import { extractExpense, iaConfigured, iaSimulated, recordUsage, reserveMessage } from "@/lib/ia/server";
import { todayISO } from "@/lib/time";

export const maxDuration = 60;

const err = (status: number, error: string) =>
  NextResponse.json({ error }, { status, headers: { "Cache-Control": "no-store" } });

function toBase64(bytes: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

/** Gastos con una foto: lee un tique o factura y devuelve los datos para el formulario. No guarda el archivo. */
export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  const allowed = new Set([request.nextUrl.origin, new URL(appUrl()).origin]);
  if (!origin || !allowed.has(origin)) return err(403, "Petición no permitida.");

  const access = await getSubscriberOrNull();
  if (access.status === "unauthenticated") return err(401, "Inicia sesión para escanear tiques.");
  if (access.status !== "ok") return err(403, "Escanear tiques está incluido en la suscripción.");
  if (!iaConfigured() && !iaSimulated()) return err(503, "El escáner se está activando. Vuelve a probar en un rato.");

  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > SCAN_MAX_BYTES + 64 * 1024) return err(413, "El archivo es demasiado grande (máximo 5 MB).");

  let file: File | null = null;
  try {
    const form = await request.formData();
    const f = form.get("archivo");
    file = f instanceof File ? f : null;
  } catch {
    return err(400, "No se ha recibido el archivo.");
  }
  if (!file || file.size === 0) return err(400, "No se ha recibido el archivo.");
  if (file.size > SCAN_MAX_BYTES) return err(413, "El archivo es demasiado grande (máximo 5 MB).");
  if (!(SCAN_TYPES as readonly string[]).includes(file.type)) return err(415, "Sube una foto (JPG, PNG, WEBP) o un PDF.");

  const userId = access.user.id;
  let quota;
  try {
    quota = await reserveMessage(userId);
  } catch (e) {
    console.error(e);
    return err(500, "No se ha podido leer. Inténtalo de nuevo.");
  }
  if (!quota.ok) {
    return err(
      429,
      quota.dia >= LIMITE_DIA
        ? `Has llegado al límite de ${LIMITE_DIA} usos de IA de hoy. Mañana tendrás más.`
        : `Has llegado al límite de ${LIMITE_MES} usos de IA de este mes. El día 1 se renuevan.`,
    );
  }

  try {
    const base64 = toBase64(new Uint8Array(await file.arrayBuffer()));
    const { expense, input, output } = await extractExpense({ type: file.type as ScanType, base64 }, todayISO());
    await recordUsage(userId, input, output, !expense);
    if (!expense) return err(422, "No he podido leer el documento. Prueba con una foto más nítida y con buena luz.");
    if (!expense.legible) return err(422, "No parece un tique o una factura, o no se lee bien. Prueba con otra foto.");
    return NextResponse.json({ gasto: expense }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("[gastos] escanear:", e);
    await recordUsage(userId, 0, 0, true);
    return err(502, "No se ha podido leer ahora mismo. Inténtalo de nuevo en un momento.");
  }
}
