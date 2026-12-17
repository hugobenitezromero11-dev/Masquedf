import { NextResponse, type NextRequest } from "next/server";
import { getSubscriberOrNull } from "@/lib/auth/guards";
import { appUrl } from "@/lib/env";
import { chatSchema, LIMITE_DIA, LIMITE_MES, trimHistory } from "@/lib/ia/shared";
import { getRepo } from "@/lib/data/repo";
import { buildFiscalContext } from "@/lib/ia/fiscal-context";
import { todayISO } from "@/lib/time";
import type { Transaction } from "@/lib/tools/finance";
import type { InvoiceRow } from "@/lib/tools/invoice";
import { iaConfigured, iaSimulated, recordUsage, reserveMessage, streamAnswer } from "@/lib/ia/server";

export const maxDuration = 60;

const err = (status: number, error: string) =>
  NextResponse.json({ error }, { status, headers: { "Cache-Control": "no-store" } });

/** Asistente IA: solo suscriptores, desde nuestra web, con topes diarios y mensuales. */
export async function POST(request: NextRequest) {
  // Protección CSRF: solo peticiones desde nuestra propia web.
  const origin = request.headers.get("origin");
  const allowed = new Set([request.nextUrl.origin, new URL(appUrl()).origin]);
  if (!origin || !allowed.has(origin)) return err(403, "Petición no permitida.");

  const access = await getSubscriberOrNull();
  if (access.status === "unauthenticated") return err(401, "Inicia sesión para usar el asistente.");
  if (access.status !== "ok") return err(403, "El asistente está incluido en la suscripción.");

  if (!iaConfigured() && !iaSimulated()) return err(503, "El asistente se está activando. Vuelve a probar en un rato.");

  const raw = await request.text();
  if (raw.length > 80_000) return err(413, "La conversación es demasiado larga. Empieza una nueva.");
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return err(400, "Mensaje no válido.");
  }
  const parsed = chatSchema.safeParse(json);
  if (!parsed.success) return err(400, parsed.error.issues[0]?.message ?? "Mensaje no válido.");

  const userId = access.user.id;
  let quota;
  try {
    quota = await reserveMessage(userId);
  } catch (e) {
    console.error(e);
    return err(500, "No se ha podido enviar. Inténtalo de nuevo.");
  }
  if (!quota.ok) {
    return err(
      429,
      quota.dia >= LIMITE_DIA
        ? `Has usado tus ${LIMITE_DIA} mensajes de hoy. Mañana tendrás más.`
        : `Has usado tus ${LIMITE_MES} mensajes de este mes. El día 1 se renuevan.`,
    );
  }

  const messages = trimHistory(parsed.data.messages);
  let context: string | undefined;
  if (parsed.data.datos) {
    try {
      const repo = await getRepo(userId);
      context = buildFiscalContext(await repo.list<InvoiceRow>("invoices"), await repo.list<Transaction>("transactions"), todayISO());
    } catch (e) {
      console.error("[ia] no se pudieron leer los datos:", e);
    }
  }
  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        const res = await streamAnswer(messages, (t) => controller.enqueue(encoder.encode(t)), context);
        // Si falló, el mensaje no cuenta para el tope.
        await recordUsage(userId, res.input, res.output, res.failed);
      } catch (e) {
        console.error("[ia]", e);
        controller.enqueue(encoder.encode("\n\nHa habido un problema al responder. Inténtalo de nuevo."));
        await recordUsage(userId, 0, 0, true);
      } finally {
        controller.close();
      }
    },
  });

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "X-IA-Hoy": String(Math.max(0, LIMITE_DIA - quota.dia)),
      "X-IA-Mes": String(Math.max(0, LIMITE_MES - quota.mes)),
    },
  });
}
