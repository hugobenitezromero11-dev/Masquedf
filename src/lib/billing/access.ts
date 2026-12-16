/**
 * Lógica de acceso según el estado de la suscripción. Función pura: es la
 * única fuente de verdad para decidir quién entra en la herramienta.
 */

export type SubscriptionStatus =
  | "active"
  | "trialing"
  | "past_due"
  | "canceled"
  | "unpaid"
  | "incomplete"
  | "incomplete_expired"
  | "paused";

export type SubscriptionSnapshot = {
  status: string | null;
  current_period_end: string | null;
  cancel_at_period_end?: boolean | null;
};

/** Estados de Stripe que dan acceso. `past_due` NO da acceso. */
export const ACCESS_STATUSES: ReadonlySet<string> = new Set(["active", "trialing"]);

export function hasActiveAccess(sub: SubscriptionSnapshot | null | undefined): boolean {
  if (!sub || !sub.status) return false;
  return ACCESS_STATUSES.has(sub.status);
}

export type SubscriptionView = {
  label: string;
  tone: "good" | "warning" | "critical" | "neutral";
  detail?: string;
};

const fmtDate = (iso: string) =>
  new Intl.DateTimeFormat("es-ES", { dateStyle: "long", timeZone: "Europe/Madrid" }).format(
    new Date(iso),
  );

/** Texto para mostrar el estado al usuario en la página de cuenta. */
export function describeSubscription(sub: SubscriptionSnapshot | null | undefined): SubscriptionView {
  if (!sub || !sub.status) return { label: "Sin suscripción", tone: "neutral" };
  const end = sub.current_period_end ? fmtDate(sub.current_period_end) : null;
  switch (sub.status) {
    case "active":
    case "trialing":
      if (sub.cancel_at_period_end) {
        return {
          label: "Activa (cancelada)",
          tone: "warning",
          detail: end ? `Tendrás acceso hasta el ${end}. No se volverá a cobrar.` : undefined,
        };
      }
      return {
        label: sub.status === "trialing" ? "En periodo de prueba" : "Activa",
        tone: "good",
        detail: end
          ? sub.status === "trialing"
            ? `Prueba gratis hasta el ${end}. Ese día se hará el primer cobro, salvo que canceles antes.`
            : `Próxima renovación: ${end}.`
          : undefined,
      };
    case "past_due":
    case "unpaid":
      return {
        label: "Pago pendiente",
        tone: "critical",
        detail: "No hemos podido cobrar la última cuota. Actualiza tu método de pago para recuperar el acceso.",
      };
    case "incomplete":
      return { label: "Pago incompleto", tone: "warning", detail: "El primer pago no se ha completado." };
    case "paused":
      return { label: "En pausa", tone: "warning" };
    case "canceled":
    case "incomplete_expired":
      return { label: "Cancelada", tone: "neutral", detail: "Puedes volver a suscribirte cuando quieras." };
    default:
      return { label: sub.status, tone: "neutral" };
  }
}
