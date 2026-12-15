import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import type Stripe from "stripe";
import { mockAllowed } from "@/lib/env";
import { mockCollection, mockWrite } from "@/lib/mock/db";
import { secrets } from "@/lib/server/secrets";
import { getSubscriptionStore } from "./store";
import { handleStripeEvent, type SyncResult } from "./sync";

/**
 * Stripe SIMULADO para el modo de prueba. Genera suscripciones con la misma
 * forma que las de Stripe y las pasa por el MISMO manejador de webhooks que
 * se usa en producción (handleStripeEvent), para probar el flujo completo.
 */

type MockSub = {
  id: string;
  user_id: string;
  customer: string;
  status: Stripe.Subscription.Status;
  current_period_end: number;
  cancel_at_period_end: boolean;
};

const COLLECTION = "mock_stripe_subscriptions";

function assertMock() {
  if (!mockAllowed()) throw new Error("El Stripe simulado no está disponible en producción");
}

// ── Token firmado para la página de pago simulada ───────────────────────────

const sign = (data: string) => createHmac("sha256", secrets.mockSessionSecret()).update(`checkout:${data}`).digest("base64url");

export function createMockCheckoutToken(userId: string): string {
  const data = Buffer.from(JSON.stringify({ uid: userId, exp: Date.now() + 30 * 60_000 })).toString("base64url");
  return `${data}.${sign(data)}`;
}

export function verifyMockCheckoutToken(token: string | null | undefined): string | null {
  if (!token) return null;
  const [data, sig] = token.split(".");
  if (!data || !sig) return null;
  const expected = Buffer.from(sign(data));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const { uid, exp } = JSON.parse(Buffer.from(data, "base64url").toString()) as { uid: string; exp: number };
    return typeof uid === "string" && exp > Date.now() ? uid : null;
  } catch {
    return null;
  }
}

// ── Suscripciones simuladas ─────────────────────────────────────────────────

function toStripe(s: MockSub): Stripe.Subscription {
  return {
    id: s.id,
    object: "subscription",
    customer: s.customer,
    status: s.status,
    metadata: { user_id: s.user_id },
    cancel_at_period_end: s.cancel_at_period_end,
    cancel_at: s.cancel_at_period_end ? s.current_period_end : null,
    items: { data: [{ current_period_end: s.current_period_end, price: { id: "price_simulado" } }] },
  } as unknown as Stripe.Subscription;
}

const findSub = (userId: string) =>
  (mockCollection(COLLECTION) as unknown as MockSub[]).filter((s) => s.user_id === userId).at(-1) ?? null;

function saveSub(sub: MockSub) {
  mockWrite((db) => {
    const list = (db.collections[COLLECTION] ??= []) as unknown as MockSub[];
    const i = list.findIndex((s) => s.id === sub.id);
    if (i >= 0) list[i] = sub;
    else list.push(sub);
  });
}

async function dispatch(type: string, object: unknown): Promise<SyncResult> {
  const event = { id: `evt_sim_${randomBytes(6).toString("hex")}`, type, data: { object } } as unknown as Stripe.Event;
  return handleStripeEvent(event, {
    store: getSubscriptionStore(),
    async retrieveSubscription(id) {
      const s = (mockCollection(COLLECTION) as unknown as MockSub[]).find((x) => x.id === id);
      if (!s) throw new Error(`Suscripción simulada ${id} no encontrada`);
      return toStripe(s);
    },
  });
}

const inOneMonth = () => Math.floor(Date.now() / 1000) + 30 * 86400;

/** Pago simulado correcto: crea la suscripción y lanza checkout.session.completed. */
export async function mockCompleteCheckout(userId: string): Promise<SyncResult> {
  assertMock();
  const existingCustomer = (await getSubscriptionStore().getByUserId(userId))?.stripe_customer_id;
  const sub: MockSub = {
    id: `sub_sim_${randomBytes(8).toString("hex")}`,
    user_id: userId,
    customer: existingCustomer ?? `cus_sim_${randomBytes(8).toString("hex")}`,
    status: "active",
    current_period_end: inOneMonth(),
    cancel_at_period_end: false,
  };
  saveSub(sub);
  return dispatch("checkout.session.completed", {
    object: "checkout.session",
    mode: "subscription",
    client_reference_id: userId,
    customer: sub.customer,
    subscription: sub.id,
  });
}

async function change(userId: string, patch: Partial<MockSub>, eventType: string) {
  assertMock();
  const sub = findSub(userId);
  if (!sub) throw new Error("No hay suscripción simulada");
  const next = { ...sub, ...patch };
  saveSub(next);
  if (eventType === "invoice.payment_failed") {
    return dispatch(eventType, { object: "invoice", parent: { subscription_details: { subscription: next.id } } });
  }
  return dispatch(eventType, toStripe(next));
}

export const mockCancelAtPeriodEnd = (userId: string) =>
  change(userId, { cancel_at_period_end: true }, "customer.subscription.updated");
export const mockResume = (userId: string) =>
  change(userId, { cancel_at_period_end: false }, "customer.subscription.updated");
export const mockPaymentFailed = (userId: string) => change(userId, { status: "past_due" }, "invoice.payment_failed");
export const mockPaymentRecovered = (userId: string) =>
  change(userId, { status: "active", current_period_end: inOneMonth() }, "customer.subscription.updated");

/** Cancelación inmediata (fin del periodo o borrado de cuenta). */
export async function mockCancelNow(userId: string) {
  if (!findSub(userId)) return;
  await change(userId, { status: "canceled", cancel_at_period_end: false }, "customer.subscription.deleted");
}
