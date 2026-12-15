import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SubmitButton } from "@/components/submit-button";
import { Alert, Card, inputClass } from "@/components/ui";
import { requireUser } from "@/lib/auth/guards";
import { verifyMockCheckoutToken } from "@/lib/billing/mock-stripe";
import { formatPlanPrice, getPlanPrice } from "@/lib/billing/price";
import { mockPay } from "../actions";

export const metadata: Metadata = { title: "Pago simulado" };

export default async function MockCheckoutPage({ searchParams }: PageProps<"/prueba/checkout">) {
  const user = await requireUser("/suscribirse");
  const t = (await searchParams).t;
  const token = typeof t === "string" ? t : "";
  if (verifyMockCheckoutToken(token) !== user.id) redirect("/suscribirse");
  const price = await getPlanPrice();
  return (
    <main id="contenido" className="mx-auto max-w-md px-4 py-10">
      <Alert kind="warning">
        <strong>Pago simulado.</strong> Esto imita Stripe Checkout para probar la app. No se cobra nada ni se envían datos.
      </Alert>
      <Card className="mt-4 p-6">
        <p className="text-sm text-slate-600">Masquedf · Suscripción mensual</p>
        <p className="text-2xl font-bold">{price ? formatPlanPrice(price) : ""}</p>
        <form action={mockPay} className="mt-6 space-y-3">
          <input type="hidden" name="t" value={token} />
          <div>
            <label htmlFor="email" className="text-sm font-medium text-slate-700">Email</label>
            <input id="email" className={inputClass} value={user.email} readOnly />
          </div>
          <div>
            <label htmlFor="card" className="text-sm font-medium text-slate-700">Tarjeta (de prueba)</label>
            <input id="card" className={inputClass} value="4242 4242 4242 4242 · 12/34 · 123" readOnly />
          </div>
          <SubmitButton className="w-full" name="outcome" value="ok" pendingText="Pagando…">
            Pagar (simulado)
          </SubmitButton>
          <SubmitButton className="w-full" variant="secondary" name="outcome" value="declined" pendingText="…">
            Simular tarjeta rechazada
          </SubmitButton>
        </form>
        <Link href="/suscribirse?cancelado=1" className="mt-4 block text-center text-sm text-slate-600 underline">
          ← Volver sin pagar
        </Link>
      </Card>
    </main>
  );
}
