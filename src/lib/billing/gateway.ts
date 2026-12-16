import "server-only";
import type Stripe from "stripe";
import { appUrl, ConfigError, paymentsMode } from "@/lib/env";
import { secrets } from "@/lib/server/secrets";
import { getStripe } from "@/lib/server/stripe";
import type { User } from "@/lib/auth/service";
import { createMockCheckoutToken } from "./mock-stripe";
import { getSubscriptionStore } from "./store";
import { syncSubscription, type SyncDeps } from "./sync";
import { TRIAL_DAYS, trialEligible } from "./trial";
import { referralDiscounts, syncReferralReward } from "@/lib/referrals/service";

/**
 * Pasarela de pago: Stripe de verdad o simulada (modo de prueba). Las páginas
 * y acciones solo hablan con esta interfaz.
 */
export interface PaymentGateway {
  /** URL a la que mandar al usuario para pagar. */
  createCheckout(user: User): Promise<string>;
  /** URL del portal del cliente (cancelar, cambiar tarjeta, facturas). */
  createPortal(user: User): Promise<string>;
  /** Tras volver de Checkout: sincroniza sin esperar al webhook. */
  syncCheckoutSession(sessionId: string, user: User): Promise<void>;
  /** Al borrar la cuenta: cancela la suscripción en el acto. */
  cancelNow(user: User): Promise<void>;
}

export function stripeSyncDeps(): SyncDeps {
  const stripe = getStripe();
  return {
    store: getSubscriptionStore(),
    retrieveSubscription: (id) => stripe.subscriptions.retrieve(id),
    log: (m) => console.info("[stripe]", m),
  };
}

function stripeGateway(): PaymentGateway {
  const stripe = getStripe();
  const store = getSubscriptionStore();

  async function customerFor(user: User): Promise<string> {
    const existing = (await store.getByUserId(user.id))?.stripe_customer_id;
    if (existing) return existing;
    const customer = await stripe.customers.create(
      { email: user.email, metadata: { user_id: user.id } },
      // Evita crear dos clientes si el usuario pulsa dos veces.
      { idempotencyKey: `customer-${user.id}` },
    );
    await store.upsert(user.id, { stripe_customer_id: customer.id });
    return customer.id;
  }

  return {
    async createCheckout(user) {
      const customer = await customerFor(user);
      // Prueba gratis solo si nunca ha tenido suscripción (comprobado aquí y en Stripe).
      const firstTime =
        trialEligible(await store.getByUserId(user.id)) &&
        (await stripe.subscriptions.list({ customer, status: "all", limit: 1 })).data.length === 0;
      // Premio de «invita a 3 amigos»: 50 % si ya lo ganó (no bloquea el pago si falla).
      const discounts = await referralDiscounts(user.id).catch((err) => {
        console.error("[invitaciones] checkout", err);
        return [];
      });
      const session = await stripe.checkout.sessions.create({
        mode: "subscription",
        ...(discounts.length ? { discounts } : {}),
        customer,
        client_reference_id: user.id,
        line_items: [{ price: secrets.stripePriceId(), quantity: 1 }],
        subscription_data: {
          metadata: { user_id: user.id },
          ...(firstTime ? { trial_period_days: TRIAL_DAYS } : {}),
        },
        metadata: { user_id: user.id },
        locale: "es",
        customer_update: { address: "auto", name: "auto" },
        billing_address_collection: "auto",
        success_url: `${appUrl()}/suscribirse/exito?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${appUrl()}/suscribirse?cancelado=1`,
      });
      if (!session.url) throw new Error("Stripe no devolvió la URL de pago");
      return session.url;
    },
    async createPortal(user) {
      const customer = (await store.getByUserId(user.id))?.stripe_customer_id;
      if (!customer) throw new NoCustomerError();
      const session = await stripe.billingPortal.sessions.create({
        customer,
        return_url: `${appUrl()}/cuenta`,
        locale: "es",
      });
      return session.url;
    },
    async syncCheckoutSession(sessionId, user) {
      const session: Stripe.Checkout.Session = await stripe.checkout.sessions.retrieve(sessionId);
      // Solo la sesión de ESTE usuario puede activar SU cuenta.
      if (session.client_reference_id !== user.id) return;
      const subId = typeof session.subscription === "string" ? session.subscription : session.subscription?.id;
      if (subId) await syncSubscription(subId, stripeSyncDeps(), user.id);
      if (subId) await syncReferralReward(user.id).catch((err) => console.error("[invitaciones] tras pago", err));
    },
    async cancelNow(user) {
      const sub = await store.getByUserId(user.id);
      if (sub?.stripe_subscription_id && !["canceled", "incomplete_expired"].includes(sub.status ?? "")) {
        await stripe.subscriptions.cancel(sub.stripe_subscription_id);
      }
    },
  };
}

function mockGateway(): PaymentGateway {
  return {
    async createCheckout(user) {
      return `/prueba/checkout?t=${encodeURIComponent(createMockCheckoutToken(user.id))}`;
    },
    async createPortal() {
      return "/prueba/portal";
    },
    async syncCheckoutSession() {
      // En el modo de prueba el "pago" ya sincroniza al momento.
    },
    async cancelNow(user) {
      const { mockCancelNow } = await import("./mock-stripe");
      await mockCancelNow(user.id);
    },
  };
}

export class NoCustomerError extends Error {
  constructor() {
    super("El usuario todavía no es cliente de Stripe");
    this.name = "NoCustomerError";
  }
}

export function getPaymentGateway(): PaymentGateway {
  const mode = paymentsMode();
  if (mode === "stripe") return stripeGateway();
  if (mode === "mock") return mockGateway();
  throw new ConfigError("Stripe");
}
