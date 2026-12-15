import "server-only";
import { BRAND } from "@/lib/brand";
import { paymentsMode } from "@/lib/env";
import { getStripe } from "@/lib/server/stripe";
import { secrets } from "@/lib/server/secrets";

export type PlanPrice = { amount: number; currency: string; interval: string };

const MOCK_PRICE: PlanPrice = { amount: BRAND.fallbackPriceCents, currency: "eur", interval: "month" };

let cached: { value: PlanPrice; at: number } | null = null;
const TTL_MS = 10 * 60 * 1000;

/** Precio del plan único, leído de Stripe a partir de STRIPE_PRICE_ID. */
export async function getPlanPrice(): Promise<PlanPrice | null> {
  if (paymentsMode() !== "stripe") return MOCK_PRICE;
  if (cached && Date.now() - cached.at < TTL_MS) return cached.value;
  try {
    const price = await getStripe().prices.retrieve(secrets.stripePriceId());
    const value: PlanPrice = {
      amount: price.unit_amount ?? 0,
      currency: price.currency,
      interval: price.recurring?.interval ?? "month",
    };
    cached = { value, at: Date.now() };
    return value;
  } catch (err) {
    console.error("[billing] No se pudo leer el precio de Stripe", err);
    return null;
  }
}

export function formatPlanPrice(p: PlanPrice): string {
  const money = new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: p.currency.toUpperCase(),
  }).format(p.amount / 100);
  const per = { month: "mes", year: "año", week: "semana", day: "día" }[p.interval] ?? p.interval;
  return `${money}/${per}`;
}
