import "server-only";
import { appUrl, paymentsMode } from "@/lib/env";
import { getStripe } from "@/lib/server/stripe";
import { getSubscriptionStore } from "@/lib/billing/store";
import { getReferralStore } from "./store";
import {
  canonicalEmail,
  inviteUrl,
  normalizeCode,
  randomCode,
  REFERRAL_COUPON_ID,
  REFERRAL_PERCENT_OFF,
  referralProgress,
  type ReferralProgress,
} from "./rules";

/** Estados de Stripe en los que tiene sentido aplicar el descuento a la suscripción. */
const LIVE_SUB = new Set(["active", "trialing", "past_due", "unpaid", "incomplete", "paused"]);

/** Devuelve el código del usuario, creándolo la primera vez. */
export async function getOrCreateCode(userId: string): Promise<string> {
  const store = getReferralStore();
  const existing = await store.getCode(userId);
  if (existing) return existing.code;
  for (let i = 0; i < 5; i++) {
    if (await store.insertCode(userId, randomCode())) break;
    // Si otra petición lo creó a la vez, ya está.
    const again = await store.getCode(userId);
    if (again) return again.code;
  }
  const created = await store.getCode(userId);
  if (!created) throw new Error("No se pudo crear el código de invitación");
  return created.code;
}

/**
 * Al registrarse: si llegó con un enlace de invitación, apunta quién le
 * invitó. Ignora códigos inválidos, propios o de alias del mismo email.
 */
export async function recordReferral(referredId: string, referredEmail: string, rawCode: unknown): Promise<boolean> {
  const code = normalizeCode(rawCode);
  if (!code) return false;
  const store = getReferralStore();
  const referrerId = await store.findOwner(code);
  if (!referrerId || referrerId === referredId) return false;
  const referrerEmail = await store.emailOf(referrerId);
  if (referrerEmail && canonicalEmail(referrerEmail) === canonicalEmail(referredEmail)) return false;
  await store.addReferral(referredId, referrerId);
  return true;
}

async function ensureCoupon(): Promise<string> {
  const stripe = getStripe();
  try {
    await stripe.coupons.retrieve(REFERRAL_COUPON_ID);
  } catch {
    try {
      await stripe.coupons.create({
        id: REFERRAL_COUPON_ID,
        name: `Invita a 3 amigos · ${REFERRAL_PERCENT_OFF} %`,
        percent_off: REFERRAL_PERCENT_OFF,
        duration: "forever",
      });
    } catch (err) {
      // Si otra petición lo acaba de crear, vale igual.
      await stripe.coupons.retrieve(REFERRAL_COUPON_ID).catch(() => {
        throw err;
      });
    }
  }
  return REFERRAL_COUPON_ID;
}

/**
 * Comprueba el progreso y, si ya hay 3 amigos confirmados, aplica el 50 % a
 * la suscripción de Stripe. Idempotente: se puede llamar en cada visita.
 */
export async function syncReferralReward(userId: string): Promise<ReferralProgress> {
  const store = getReferralStore();
  const row = await store.getCode(userId);
  const confirmed = await store.confirmedCount(userId);
  const progress = referralProgress(confirmed, row?.reward_applied_at ?? null);
  if (progress.status !== "earned") return progress;

  if (paymentsMode() === "mock") {
    await getOrCreateCode(userId);
    await store.markApplied(userId);
    return referralProgress(confirmed, new Date().toISOString());
  }
  if (paymentsMode() !== "stripe") return progress;

  const sub = await getSubscriptionStore().getByUserId(userId);
  if (!sub?.stripe_subscription_id || !LIVE_SUB.has(sub.status ?? "")) {
    // Sin suscripción todavía: se aplicará en el pago (ver referralDiscounts).
    return progress;
  }
  const stripe = getStripe();
  const coupon = await ensureCoupon();
  const current = await stripe.subscriptions.retrieve(sub.stripe_subscription_id, { expand: ["discounts"] });
  const has = (current.discounts ?? []).some(
    (d) => typeof d !== "string" && d.source?.coupon && (typeof d.source.coupon === "string" ? d.source.coupon : d.source.coupon.id) === coupon,
  );
  if (!has) {
    await stripe.subscriptions.update(
      sub.stripe_subscription_id,
      { discounts: [{ coupon }] },
      { idempotencyKey: `invita3-${userId}-${sub.stripe_subscription_id}` },
    );
  }
  await getOrCreateCode(userId);
  await store.markApplied(userId);
  console.info("[invitaciones] descuento aplicado", userId);
  return referralProgress(confirmed, new Date().toISOString());
}

/** Descuentos a poner en Stripe Checkout si ya se ganó el premio. */
export async function referralDiscounts(userId: string): Promise<{ coupon: string }[]> {
  const store = getReferralStore();
  const row = await store.getCode(userId);
  if (row?.reward_applied_at) return [];
  if ((await store.confirmedCount(userId)) < referralProgress(0, null).needed) return [];
  return [{ coupon: await ensureCoupon() }];
}

/** Cuando un invitado confirma su email, revisa el premio de quien le invitó. */
export async function onReferredConfirmed(referredId: string): Promise<void> {
  const referrerId = await getReferralStore().referrerOf(referredId);
  if (referrerId) await syncReferralReward(referrerId);
}

export type ReferralPanel = ReferralProgress & { code: string; url: string };

export async function getReferralPanel(userId: string): Promise<ReferralPanel> {
  const code = await getOrCreateCode(userId);
  let progress: ReferralProgress;
  try {
    progress = await syncReferralReward(userId);
  } catch (err) {
    console.error("[invitaciones] sincronizar", err);
    const store = getReferralStore();
    progress = referralProgress(await store.confirmedCount(userId), (await store.getCode(userId))?.reward_applied_at ?? null);
  }
  return { ...progress, code, url: inviteUrl(appUrl(), code) };
}
