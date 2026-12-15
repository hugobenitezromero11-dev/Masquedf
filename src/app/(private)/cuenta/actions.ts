"use server";

import { redirect, unstable_rethrow } from "next/navigation";
import type { ActionResult } from "@/lib/action-result";
import { requireUser } from "@/lib/auth/guards";
import { deleteUserAccount } from "@/lib/auth/service";
import { getPaymentGateway } from "@/lib/billing/gateway";

/**
 * Derecho de supresión (RGPD art. 17): cancela la suscripción en Stripe y
 * borra el usuario; sus datos se borran en cascada en la base de datos.
 */
export async function deleteAccount(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const user = await requireUser("/cuenta");
  if (String(fd.get("confirm") ?? "").trim().toUpperCase() !== "BORRAR") {
    return { ok: false, error: "Revisa los campos marcados.", fieldErrors: { confirm: "Escribe BORRAR para confirmar." } };
  }
  try {
    // Primero se para el cobro: si falla, no se borra nada.
    await getPaymentGateway().cancelNow(user);
    await deleteUserAccount(user.id);
  } catch (err) {
    unstable_rethrow(err);
    console.error("[cuenta] borrar", err);
    return { ok: false, error: "No hemos podido borrar la cuenta. Inténtalo de nuevo o escríbenos." };
  }
  redirect("/?cuenta=borrada");
}
