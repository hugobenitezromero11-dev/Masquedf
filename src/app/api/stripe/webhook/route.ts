import { NextResponse, type NextRequest } from "next/server";
import { paymentsMode } from "@/lib/env";
import { stripeSyncDeps } from "@/lib/billing/gateway";
import { processStripeWebhook } from "@/lib/billing/webhook";
import { secrets } from "@/lib/server/secrets";
import { getStripe } from "@/lib/server/stripe";

/**
 * Webhook de Stripe. Excluido del proxy (sin sesión ni CSRF): su única
 * protección, y suficiente, es la firma HMAC que se verifica aquí con el
 * cuerpo SIN modificar.
 */
export async function POST(request: NextRequest) {
  if (paymentsMode() !== "stripe") return NextResponse.json({ error: "No disponible" }, { status: 404 });
  const res = await processStripeWebhook(await request.text(), request.headers.get("stripe-signature"), {
    secret: secrets.stripeWebhookSecret(),
    webhooks: getStripe().webhooks,
    deps: stripeSyncDeps(),
  });
  return NextResponse.json(res.body, { status: res.status });
}
