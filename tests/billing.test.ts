import Stripe from "stripe";
import { describe, expect, it } from "vitest";
import { describeSubscription, hasActiveAccess } from "@/lib/billing/access";
import { TRIAL_DAYS, trialEligible } from "@/lib/billing/trial";
import { handleStripeEvent, subscriptionFields, type SyncDeps } from "@/lib/billing/sync";
import type { SubscriptionRecord, SubscriptionStore } from "@/lib/billing/types";
import { processStripeWebhook } from "@/lib/billing/webhook";

// ── Dobles de prueba ────────────────────────────────────────────────────────

function memoryStore(initial: SubscriptionRecord[] = []): SubscriptionStore & { rows: Map<string, SubscriptionRecord> } {
  const rows = new Map(initial.map((r) => [r.user_id, r]));
  return {
    rows,
    async getByUserId(id) {
      return rows.get(id) ?? null;
    },
    async findUserIdByCustomerId(c) {
      return [...rows.values()].find((r) => r.stripe_customer_id === c)?.user_id ?? null;
    },
    async upsert(userId, fields) {
      const prev = rows.get(userId) ?? {
        user_id: userId,
        stripe_customer_id: null,
        stripe_subscription_id: null,
        status: null,
        current_period_end: null,
        cancel_at_period_end: false,
        price_id: null,
        updated_at: "",
      };
      rows.set(userId, { ...prev, ...fields, updated_at: new Date().toISOString() });
    },
  };
}

const PERIOD_END = 1_800_000_000; // 2027-01-15

function sub(p: Partial<{ id: string; status: Stripe.Subscription.Status; customer: string; user: string; cancel: boolean }> = {}) {
  return {
    id: p.id ?? "sub_1",
    object: "subscription",
    customer: p.customer ?? "cus_1",
    status: p.status ?? "active",
    metadata: p.user === undefined ? { user_id: "user-1" } : p.user ? { user_id: p.user } : {},
    cancel_at_period_end: p.cancel ?? false,
    cancel_at: null,
    items: { data: [{ current_period_end: PERIOD_END, price: { id: "price_1" } }] },
  } as unknown as Stripe.Subscription;
}

function setup(stripeSubs: Stripe.Subscription[], initial: SubscriptionRecord[] = []) {
  const store = memoryStore(initial);
  const remote = new Map(stripeSubs.map((s) => [s.id, s]));
  const deps: SyncDeps = {
    store,
    async retrieveSubscription(id) {
      const s = remote.get(id);
      if (!s) throw new Error("no existe");
      return s;
    },
  };
  return { store, remote, deps };
}

const ev = (type: string, object: unknown) => ({ id: "evt_1", type, data: { object } }) as unknown as Stripe.Event;

// ── Sincronización ──────────────────────────────────────────────────────────

describe("webhooks de Stripe → acceso", () => {
  it("checkout completado activa el acceso del usuario de client_reference_id", async () => {
    const { store, deps } = setup([sub({ user: "" })]);
    const r = await handleStripeEvent(
      ev("checkout.session.completed", { mode: "subscription", client_reference_id: "user-1", subscription: "sub_1", customer: "cus_1" }),
      deps,
    );
    expect(r).toMatchObject({ handled: true, userId: "user-1", status: "active" });
    const row = store.rows.get("user-1")!;
    expect(row).toMatchObject({ stripe_customer_id: "cus_1", stripe_subscription_id: "sub_1", price_id: "price_1" });
    expect(row.current_period_end).toBe(new Date(PERIOD_END * 1000).toISOString());
    expect(hasActiveAccess(row)).toBe(true);
  });

  it("cancelar al final del periodo mantiene el acceso hasta entonces", async () => {
    const { store, deps, remote } = setup([sub()]);
    await handleStripeEvent(ev("customer.subscription.created", sub()), deps);
    remote.set("sub_1", sub({ cancel: true }));
    await handleStripeEvent(ev("customer.subscription.updated", sub({ cancel: true })), deps);
    expect(store.rows.get("user-1")).toMatchObject({ status: "active", cancel_at_period_end: true });
    expect(hasActiveAccess(store.rows.get("user-1"))).toBe(true);
  });

  it("suscripción borrada (cancelada en el portal) quita el acceso", async () => {
    const { store, deps, remote } = setup([sub()]);
    await handleStripeEvent(ev("customer.subscription.created", sub()), deps);
    remote.set("sub_1", sub({ status: "canceled" }));
    await handleStripeEvent(ev("customer.subscription.deleted", sub({ status: "canceled" })), deps);
    expect(hasActiveAccess(store.rows.get("user-1"))).toBe(false);
  });

  it("pago fallido deja la suscripción en past_due y sin acceso", async () => {
    const { store, deps, remote } = setup([sub()]);
    await handleStripeEvent(ev("customer.subscription.created", sub()), deps);
    remote.set("sub_1", sub({ status: "past_due" }));
    await handleStripeEvent(ev("invoice.payment_failed", { parent: { subscription_details: { subscription: "sub_1" } } }), deps);
    expect(store.rows.get("user-1")?.status).toBe("past_due");
    expect(hasActiveAccess(store.rows.get("user-1"))).toBe(false);
  });

  it("eventos desordenados: siempre se guarda el estado actual de Stripe", async () => {
    // Stripe ya está cancelada, pero llega tarde un "created" antiguo.
    const { store, deps } = setup([sub({ status: "canceled" })]);
    await handleStripeEvent(ev("customer.subscription.created", sub({ status: "active" })), deps);
    expect(store.rows.get("user-1")?.status).toBe("canceled");
  });

  it("es idempotente: el mismo evento dos veces deja el mismo resultado", async () => {
    const { store, deps } = setup([sub()]);
    const e = ev("customer.subscription.updated", sub());
    await handleStripeEvent(e, deps);
    const first = { ...store.rows.get("user-1")!, updated_at: "" };
    await handleStripeEvent(e, deps);
    expect({ ...store.rows.get("user-1")!, updated_at: "" }).toEqual(first);
    expect(store.rows.size).toBe(1);
  });

  it("encuentra al usuario por el cliente de Stripe si falta metadata", async () => {
    const existing = { ...memoryStore().rows, user_id: "user-9", stripe_customer_id: "cus_9" } as unknown as SubscriptionRecord;
    const { store, deps } = setup([sub({ user: "", customer: "cus_9", id: "sub_9" })], [existing]);
    const r = await handleStripeEvent(ev("customer.subscription.updated", sub({ id: "sub_9" })), deps);
    expect(r).toMatchObject({ handled: true, userId: "user-9" });
    expect(store.rows.get("user-9")?.status).toBe("active");
  });

  it("ignora suscripciones sin usuario y eventos no relacionados", async () => {
    const { store, deps } = setup([sub({ user: "", customer: "cus_x" })]);
    expect((await handleStripeEvent(ev("customer.subscription.updated", sub()), deps)).handled).toBe(false);
    expect((await handleStripeEvent(ev("checkout.session.completed", { mode: "payment" }), deps)).handled).toBe(false);
    expect((await handleStripeEvent(ev("charge.refunded", {}), deps)).handled).toBe(false);
    expect(store.rows.size).toBe(0);
  });

  it("una suscripción antigua cancelada no pisa la activa", async () => {
    const active = {
      user_id: "user-1", stripe_customer_id: "cus_1", stripe_subscription_id: "sub_new", status: "active",
      current_period_end: null, cancel_at_period_end: false, price_id: "price_1", updated_at: "",
    };
    const { store, deps } = setup([sub({ id: "sub_old", status: "canceled" })], [active]);
    await handleStripeEvent(ev("customer.subscription.deleted", sub({ id: "sub_old" })), deps);
    expect(store.rows.get("user-1")).toMatchObject({ stripe_subscription_id: "sub_new", status: "active" });
  });

  it("subscriptionFields marca cancel_at como cancelación programada", () => {
    const s = { ...sub(), cancel_at: PERIOD_END } as unknown as Stripe.Subscription;
    expect(subscriptionFields(s).cancel_at_period_end).toBe(true);
  });
});

// ── Firma del webhook ───────────────────────────────────────────────────────

describe("verificación de firma del webhook", () => {
  const stripe = new Stripe("sk_test_dummy");
  const secret = "whsec_prueba_123";
  const payload = JSON.stringify(
    ev("checkout.session.completed", { mode: "subscription", client_reference_id: "user-1", subscription: "sub_1" }),
  );

  it("acepta un evento firmado y activa el acceso", async () => {
    const { store, deps } = setup([sub()]);
    const header = stripe.webhooks.generateTestHeaderString({ payload, secret });
    const res = await processStripeWebhook(payload, header, { secret, webhooks: stripe.webhooks, deps });
    expect(res.status).toBe(200);
    expect(hasActiveAccess(store.rows.get("user-1"))).toBe(true);
  });

  it("rechaza firmas falsas, de otro secreto, cuerpos alterados o sin firma", async () => {
    const { store, deps } = setup([sub()]);
    const opts = { secret, webhooks: stripe.webhooks, deps };
    const otherSecret = stripe.webhooks.generateTestHeaderString({ payload, secret: "whsec_otro" });
    const good = stripe.webhooks.generateTestHeaderString({ payload, secret });
    expect((await processStripeWebhook(payload, otherSecret, opts)).status).toBe(400);
    expect((await processStripeWebhook(payload.replace("user-1", "user-2"), good, opts)).status).toBe(400);
    expect((await processStripeWebhook(payload, "t=1,v1=abc", opts)).status).toBe(400);
    expect((await processStripeWebhook(payload, null, opts)).status).toBe(400);
    expect(store.rows.size).toBe(0);
  });

  it("devuelve 500 si falla el guardado, para que Stripe reintente", async () => {
    const { deps } = setup([sub()]);
    deps.store.upsert = async () => {
      throw new Error("BD caída");
    };
    const header = stripe.webhooks.generateTestHeaderString({ payload, secret });
    const res = await processStripeWebhook(payload, header, { secret, webhooks: stripe.webhooks, deps });
    expect(res.status).toBe(500);
  });
});

describe("prueba gratuita", () => {
  it("dura 3 días", () => expect(TRIAL_DAYS).toBe(3));
  it("solo la primera vez", () => {
    expect(trialEligible(null)).toBe(true);
    expect(trialEligible({ stripe_subscription_id: null })).toBe(true);
    expect(trialEligible({ stripe_subscription_id: "sub_123" })).toBe(false);
  });
  it("avisa del primer cobro durante la prueba", () => {
    const v = describeSubscription({ status: "trialing", current_period_end: "2027-01-20T10:00:00Z", cancel_at_period_end: false });
    expect(v.label).toBe("En periodo de prueba");
    expect(v.detail).toContain("primer cobro");
  });
});
