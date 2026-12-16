import type Stripe from "stripe";
import { handleStripeEvent, HANDLED_EVENTS, type SyncDeps } from "./sync";

export type WebhookResponse = { status: number; body: Record<string, unknown> };

/**
 * Procesa un webhook de Stripe: verifica la firma (versión asíncrona: en
 * Cloudflare Workers Stripe usa Web Crypto, que no tiene modo síncrono) con el secreto del
 * endpoint (si no cuadra → 400 y no se toca nada) y sincroniza.
 * Devuelve 500 si falla el guardado, para que Stripe lo reintente.
 */
export async function processStripeWebhook(
  rawBody: string,
  signature: string | null,
  opts: { secret: string; webhooks: Pick<Stripe["webhooks"], "constructEventAsync">; deps: SyncDeps },
): Promise<WebhookResponse> {
  if (!signature) return { status: 400, body: { error: "Falta la firma de Stripe" } };
  let event: Stripe.Event;
  try {
    event = await opts.webhooks.constructEventAsync(rawBody, signature, opts.secret);
  } catch {
    return { status: 400, body: { error: "Firma no válida" } };
  }
  if (!(HANDLED_EVENTS as readonly string[]).includes(event.type)) {
    return { status: 200, body: { received: true, ignored: event.type } };
  }
  try {
    const result = await handleStripeEvent(event, opts.deps);
    if (!result.handled) opts.deps.log?.(`${event.id} ${event.type}: ${result.reason}`);
    return { status: 200, body: { received: true } };
  } catch (err) {
    console.error("[stripe webhook]", event.id, event.type, err);
    return { status: 500, body: { error: "Error al procesar el evento" } };
  }
}
