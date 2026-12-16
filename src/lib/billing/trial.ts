/**
 * Prueba gratuita. Solo se ofrece a quien nunca ha tenido una suscripción:
 * cancelar y volver a suscribirse no da otra prueba.
 */
export const TRIAL_DAYS = 3;

export function trialEligible(sub: { stripe_subscription_id: string | null } | null | undefined): boolean {
  return !sub?.stripe_subscription_id;
}
