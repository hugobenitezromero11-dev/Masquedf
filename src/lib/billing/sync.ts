/**
 * Sincronización Stripe → base de datos. Sin dependencias de red: recibe
 * todo lo que necesita en `deps`, así que se prueba con objetos falsos y el
 * modo de prueba la reutiliza tal cual.
 *
 * Principio: ante cualquier evento se vuelve a leer la suscripción en Stripe
 * y se guarda su estado ACTUAL. Así da igual que los webhooks lleguen
 * repetidos o desordenados.
 */
import type Stripe from "stripe";
import type { SubscriptionRecord, SubscriptionStore } from "./types";

export const HANDLED_EVENTS = [
  "checkout.session.completed",
  "customer.subscription.created",
  "customer.subscription.updated",
  "customer.subscription.deleted",
  "invoice.payment_failed",
] as const;

export type SyncDeps = {
  store: SubscriptionStore;
  retrieveSubscription: (id: string) => Promise<Stripe.Subscription>;
  log?: (msg: string) => void;
};

export type SyncResult =
  | { handled: true; userId: string; status: string }
  | { handled: false; reason: string };

const idOf = (v: string | { id: string } | null | undefined): string | null =>
  !v ? null : typeof v === "string" ? v : v.id;

/** Campos de la tabla `subscriptions` a partir de una suscripción de Stripe. */
export function subscriptionFields(sub: Stripe.Subscription): Omit<SubscriptionRecord, "user_id" | "updated_at"> {
  const item = sub.items?.data?.[0];
  // En las versiones recientes de la API el fin del periodo está en cada línea.
  const periodEnd =
    item?.current_period_end ??
    (sub as unknown as { current_period_end?: number }).current_period_end ??
    null;
  return {
    stripe_customer_id: idOf(sub.customer),
    stripe_subscription_id: sub.id,
    status: sub.status,
    current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
    cancel_at_period_end: Boolean(sub.cancel_at_period_end || sub.cancel_at),
    price_id: item?.price?.id ?? null,
  };
}

/** Guarda el estado actual de una suscripción para el usuario que le corresponda. */
export async function syncSubscription(
  subscriptionId: string,
  deps: SyncDeps,
  userIdHint?: string | null,
): Promise<SyncResult> {
  const sub = await deps.retrieveSubscription(subscriptionId);
  const customerId = idOf(sub.customer);
  const userId =
    userIdHint ||
    sub.metadata?.user_id ||
    (customerId ? await deps.store.findUserIdByCustomerId(customerId) : null);
  if (!userId) return { handled: false, reason: `Suscripción ${sub.id} sin usuario asociado` };

  // Un usuario solo tiene una fila: si ya tiene OTRA suscripción activa y esta
  // no lo está (p. ej. una antigua cancelada), no la pisamos.
  const current = await deps.store.getByUserId(userId);
  if (
    current?.stripe_subscription_id &&
    current.stripe_subscription_id !== sub.id &&
    ["active", "trialing"].includes(current.status ?? "") &&
    !["active", "trialing"].includes(sub.status)
  ) {
    return { handled: false, reason: `Ignorada ${sub.id}: el usuario ya tiene otra suscripción activa` };
  }

  await deps.store.upsert(userId, subscriptionFields(sub));
  return { handled: true, userId, status: sub.status };
}

export async function handleStripeEvent(event: Stripe.Event, deps: SyncDeps): Promise<SyncResult> {
  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object;
      if (session.mode !== "subscription") return { handled: false, reason: "Checkout que no es de suscripción" };
      const subId = idOf(session.subscription);
      if (!subId) return { handled: false, reason: "Checkout sin suscripción" };
      const userId = session.client_reference_id || session.metadata?.user_id || null;
      return syncSubscription(subId, deps, userId);
    }
    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted":
      return syncSubscription(event.data.object.id, deps);
    case "invoice.payment_failed": {
      const invoice = event.data.object;
      const subId =
        idOf(invoice.parent?.subscription_details?.subscription) ??
        idOf((invoice as unknown as { subscription?: string | null }).subscription);
      if (!subId) return { handled: false, reason: "Factura sin suscripción" };
      return syncSubscription(subId, deps);
    }
    default:
      return { handled: false, reason: `Evento ${event.type} no gestionado` };
  }
}
