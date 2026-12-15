"use server";

import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/guards";
import {
  mockCancelAtPeriodEnd,
  mockCancelNow,
  mockCompleteCheckout,
  mockPaymentFailed,
  mockPaymentRecovered,
  mockResume,
  verifyMockCheckoutToken,
} from "@/lib/billing/mock-stripe";
import { paymentsMode } from "@/lib/env";

/** Acciones del Stripe simulado. Solo existen en modo de prueba. */
function assertMockPayments() {
  if (paymentsMode() !== "mock") notFound();
}

export async function mockPay(fd: FormData): Promise<void> {
  assertMockPayments();
  const user = await requireUser("/suscribirse");
  if (verifyMockCheckoutToken(String(fd.get("t") ?? "")) !== user.id) redirect("/suscribirse");
  if (fd.get("outcome") === "declined") redirect("/suscribirse?rechazado=1");
  await mockCompleteCheckout(user.id);
  redirect("/suscribirse/exito");
}

const PORTAL_ACTIONS = {
  cancel: mockCancelAtPeriodEnd,
  resume: mockResume,
  "cancel-now": mockCancelNow,
  "payment-failed": mockPaymentFailed,
  "payment-recovered": mockPaymentRecovered,
} as const;

export async function mockPortalAction(fd: FormData): Promise<void> {
  assertMockPayments();
  const user = await requireUser("/cuenta");
  const op = String(fd.get("op") ?? "") as keyof typeof PORTAL_ACTIONS;
  if (!(op in PORTAL_ACTIONS)) redirect("/prueba/portal");
  await PORTAL_ACTIONS[op](user.id);
  redirect("/prueba/portal?hecho=1");
}
