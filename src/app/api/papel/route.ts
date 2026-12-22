import { NextResponse, type NextRequest } from "next/server";
import { getSubscriberOrNull } from "@/lib/auth/guards";
import { appUrl, authMode } from "@/lib/env";
import { isBot } from "@/lib/analytics/events";
import { LIMITE_DIA, LIMITE_MES } from "@/lib/ia/shared";
import { PAPER_FREE_USES, PAPER_MAX_BYTES, PAPER_TYPES, type PaperType } from "@/lib/ia/paper-shared";
import { PAPER_COOKIE, paperCookieValue, paperUsed, reserveFreePaper } from "@/lib/ia/paper-quota";
import { iaConfigured, iaSimulated, readPaper, recordUsage, reserveMessage } from "@/lib/ia/server";
import { todayISO } from "@/lib/time";

export const maxDuration = 60;

const NO_STORE = { "Cache-Control": "no-store" };
const err = (status: number, error: string, extra?: object) => NextResponse.json({ error, ...extra }, { status, headers: NO_STORE });

/** Foto a un papel: 3 gratis sin cuenta; con la suscripción, dentro de los usos de IA. No guarda el archivo. */
export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  const allowed = new Set([request.nextUrl.origin, new URL(appUrl()).origin]);
  if (!origin || !allowed.has(origin)) return err(403, "Petición no permitida.");
  if (!iaConfigured() && !iaSimulated()) return err(503, "El lector se está activando. Vuelve a probar en un rato.");

  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > PAPER_MAX_BYTES + 64 * 1024) return err(413, "El archivo es demasiado grande (máximo 5 MB).");

  const access = authMode() === "unconfigured" ? null : await getSubscriberOrNull();
  const userId = access?.status === "ok" ? access.user.id : null;
  const used = paperUsed(request.cookies.get(PAPER_COOKIE)?.value);
  if (!userId && used >= PAPER_FREE_USES) return err(402, "Ya has usado tus papeles gratis.", { limite: true });

  let file: File | null = null;
  try {
    const f = (await request.formData()).get("archivo");
    file = f instanceof File ? f : null;
  } catch {
    return err(400, "No se ha recibido el archivo.");
  }
  if (!file || file.size === 0) return err(400, "No se ha recibido el archivo.");
  if (file.size > PAPER_MAX_BYTES) return err(413, "El archivo es demasiado grande (máximo 5 MB).");
  if (!(PAPER_TYPES as readonly string[]).includes(file.type)) return err(415, "Sube una foto (JPG, PNG, WEBP) o un PDF.");

  try {
    if (userId) {
      const quota = await reserveMessage(userId);
      if (!quota.ok) {
        return err(429, quota.dia >= LIMITE_DIA ? `Has llegado al límite de ${LIMITE_DIA} usos de IA de hoy. Mañana tendrás más.` : `Has llegado al límite de ${LIMITE_MES} usos de IA de este mes.`);
      }
    } else {
      const ua = request.headers.get("user-agent") ?? "";
      if (isBot(ua)) return err(403, "Petición no permitida.");
      const ip = request.headers.get("cf-connecting-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "0.0.0.0";
      if (!(await reserveFreePaper(ip, ua))) return err(429, "Hoy ya se han leído todos los papeles gratis. Vuelve mañana.");
    }
  } catch (e) {
    console.error("[papel] límites:", e);
    return err(503, "No se ha podido leer ahora mismo. Inténtalo de nuevo en un momento.");
  }

  try {
    const base64 = Buffer.from(await file.arrayBuffer()).toString("base64");
    const { paper, input, output } = await readPaper({ type: file.type as PaperType, base64 }, todayISO());
    const good = paper?.legible === true;
    if (userId) await recordUsage(userId, input, output, !good);
    if (!good) return err(422, "No se lee bien. Repite la foto con más luz y el papel entero. No te hemos descontado el uso.");
    const res = NextResponse.json({ papel: paper, quedan: userId ? null : PAPER_FREE_USES - used - 1 }, { headers: NO_STORE });
    if (!userId) {
      res.cookies.set(PAPER_COOKIE, paperCookieValue(used + 1), { httpOnly: true, secure: request.nextUrl.protocol === "https:", sameSite: "lax", path: "/", maxAge: 31_536_000 });
    }
    return res;
  } catch (e) {
    console.error("[papel] leer:", e);
    if (userId) await recordUsage(userId, 0, 0, true);
    return err(502, "Algo ha fallado al leerlo. No te hemos descontado el uso, prueba otra vez.");
  }
}
