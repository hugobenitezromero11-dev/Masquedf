import type { Metadata } from "next";
import Link from "next/link";
import { SubmitButton } from "@/components/submit-button";
import { Alert, Card } from "@/components/ui";
import { requireUser } from "@/lib/auth/guards";
import { describeSubscription } from "@/lib/billing/access";
import { getSubscriptionForUser } from "@/lib/billing/subscription";
import { mockPortalAction } from "../actions";

export const metadata: Metadata = { title: "Portal de pagos simulado" };

export default async function MockPortalPage({ searchParams }: PageProps<"/prueba/portal">) {
  const user = await requireUser("/cuenta");
  const sp = await searchParams;
  const sub = await getSubscriptionForUser(user.id);
  const view = describeSubscription(sub);
  const btn = (op: string, label: string, variant: "secondary" | "danger" = "secondary") => (
    <form action={mockPortalAction}>
      <input type="hidden" name="op" value={op} />
      <SubmitButton variant={variant} className="w-full" pendingText="…">{label}</SubmitButton>
    </form>
  );
  return (
    <main id="contenido" className="mx-auto max-w-md px-4 py-10">
      <Alert kind="warning">
        <strong>Portal simulado.</strong> Imita el portal de cliente de Stripe. Cada botón genera el mismo webhook que enviaría Stripe.
      </Alert>
      {sp.hecho && <div className="mt-4"><Alert kind="success">Hecho. Estado actualizado por el webhook.</Alert></div>}
      <Card className="mt-4 space-y-3 p-6">
        <p className="text-sm text-slate-600">Estado: <strong>{view.label}</strong></p>
        {view.detail && <p className="text-sm text-slate-600">{view.detail}</p>}
        {sub?.stripe_subscription_id ? (
          <div className="grid gap-2">
            {sub.cancel_at_period_end ? btn("resume", "Reanudar suscripción") : btn("cancel", "Cancelar al final del periodo")}
            {btn("cancel-now", "Cancelar ya (fin del periodo)", "danger")}
            {sub.status === "past_due" ? btn("payment-recovered", "Simular pago recuperado") : btn("payment-failed", "Simular pago fallido")}
          </div>
        ) : (
          <p className="text-sm">No tienes suscripción.</p>
        )}
        <Link href="/cuenta" className="block pt-2 text-center text-sm text-brand-700 underline">← Volver a Mi cuenta</Link>
      </Card>
    </main>
  );
}
