"use server";

import { redirect, unstable_rethrow } from "next/navigation";
import type { ActionResult } from "@/lib/action-result";
import { requireUser } from "@/lib/auth/guards";
import { hasActiveAccess } from "@/lib/billing/access";
import { getPaymentGateway, NoCustomerError } from "@/lib/billing/gateway";
import { getSubscriptionForUser } from "@/lib/billing/subscription";

const PAY_ERROR = "No hemos podido abrir la página de pago. Inténtalo de nuevo en unos segundos.";

/** Inicia el pago en Stripe Checkout (o en el pago simulado del modo de prueba). */
export async function startCheckout(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const user = await requireUser("/suscribirse");
  if (fd.get("terms") !== "on") {
    return { ok: false, error: "Revisa los campos marcados.", fieldErrors: { terms: "Tienes que aceptar las condiciones para continuar." } };
  }
  const sub = await getSubscriptionForUser(user.id);
  if (hasActiveAccess(sub)) redirect("/panel");
  let url: string;
  try {
    const gateway = getPaymentGateway();
    // Con un pago pendiente no se crea otra suscripción: se actualiza la tarjeta.
    url = ["past_due", "unpaid"].includes(sub?.status ?? "")
      ? await gateway.createPortal(user)
      : await gateway.createCheckout(user);
  } catch (err) {
    unstable_rethrow(err);
    console.error("[checkout]", err);
    return { ok: false, error: PAY_ERROR };
  }
  redirect(url);
}

/** Abre el portal de cliente de Stripe (cancelar, cambiar tarjeta, facturas). */
export async function openPortal(): Promise<ActionResult> {
  const user = await requireUser("/cuenta");
  let url: string;
  try {
    url = await getPaymentGateway().createPortal(user);
  } catch (err) {
    unstable_rethrow(err);
    if (err instanceof NoCustomerError) return { ok: false, error: "Todavía no tienes ninguna suscripción." };
    console.error("[portal]", err);
    return { ok: false, error: "No hemos podido abrir el portal de pagos. Inténtalo de nuevo en unos segundos." };
  }
  redirect(url);
}
