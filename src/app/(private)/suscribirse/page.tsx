import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ActionForm, CheckboxField } from "@/components/forms";
import { SubmitButton } from "@/components/submit-button";
import { Alert, Card, PageHeader } from "@/components/ui";
import { requireUser } from "@/lib/auth/guards";
import { hasActiveAccess } from "@/lib/billing/access";
import { formatPlanPrice, getPlanPrice } from "@/lib/billing/price";
import { getSubscriptionForUser } from "@/lib/billing/subscription";
import { paymentsMode } from "@/lib/env";
import { startCheckout } from "./actions";

export const metadata: Metadata = { title: "Suscribirse" };

const FEATURES = [
  "Tareas y hábitos con recordatorios",
  "Facturas y presupuestos con IVA e IRPF",
  "Limpieza y conversión de datos (CSV, Excel, vCard, PDF)",
  "Ingresos, gastos e inversiones con gráficas",
  "Notas y citas con avisos y calendario",
];

export default async function SubscribePage({ searchParams }: PageProps<"/suscribirse">) {
  const user = await requireUser("/suscribirse");
  const sp = await searchParams;
  const sub = await getSubscriptionForUser(user.id);
  if (hasActiveAccess(sub)) redirect("/panel");
  const price = await getPlanPrice();
  const pendingPayment = ["past_due", "unpaid"].includes(sub?.status ?? "");
  const simulated = paymentsMode() === "mock";

  return (
    <main id="contenido" className="mx-auto max-w-xl px-4 py-10">
      <PageHeader title={pendingPayment ? "Tienes un pago pendiente" : "Activa tu suscripción"} />
      <div className="space-y-4">
        {sp.cancelado && <Alert kind="info">Has salido de la página de pago. No se ha cobrado nada.</Alert>}
        {sp.rechazado && <Alert kind="error">El pago ha sido rechazado. Prueba con otra tarjeta.</Alert>}
        {pendingPayment && (
          <Alert kind="warning">
            No hemos podido cobrar la última cuota y el acceso está en pausa. Actualiza tu tarjeta y lo recuperarás al momento.
          </Alert>
        )}
        <Card className="p-6">
          <p className="text-sm font-medium text-brand-700">Plan único</p>
          <p className="mt-1 text-3xl font-bold">
            {price ? formatPlanPrice(price) : "—"}
          </p>
          <p className="text-sm text-slate-600">IVA incluido · Cancela cuando quieras</p>
          <ul className="mt-5 space-y-2 text-sm">
            {FEATURES.map((f) => (
              <li key={f} className="flex gap-2">
                <span aria-hidden="true" className="text-emerald-600">✓</span>
                {f}
              </li>
            ))}
          </ul>
          <ActionForm action={startCheckout} className="mt-6 space-y-4" showSuccess={false}>
            {!pendingPayment && (
              <CheckboxField
                name="terms"
                label={
                  <>
                    Acepto los <Link href="/terminos" className="underline" target="_blank">términos</Link> y la{" "}
                    <Link href="/privacidad" className="underline" target="_blank">política de privacidad</Link>, y pido
                    empezar a usar el servicio ya. Entiendo que, al empezar, pierdo el derecho de desistimiento de 14 días
                    (<Link href="/terminos#cancelacion" className="underline" target="_blank">más información</Link>).
                  </>
                }
              />
            )}
            {pendingPayment && <input type="hidden" name="terms" value="on" />}
            <SubmitButton className="w-full" pendingText="Abriendo el pago seguro…">
              {pendingPayment ? "Actualizar tarjeta" : simulated ? "Continuar al pago simulado" : "Continuar al pago seguro"}
            </SubmitButton>
            <p className="text-center text-xs text-slate-500">
              {simulated
                ? "Modo de prueba: no se cobra nada."
                : "El pago lo gestiona Stripe. Masquedf no ve ni guarda los datos de tu tarjeta."}
            </p>
          </ActionForm>
        </Card>
        <p className="text-center text-sm text-slate-600">
          Conectado como {user.email} · <Link href="/cuenta" className="underline">Mi cuenta</Link>
        </p>
      </div>
    </main>
  );
}
