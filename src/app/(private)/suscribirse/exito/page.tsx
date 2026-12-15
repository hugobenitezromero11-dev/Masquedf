import type { Metadata } from "next";
import { CheckoutWaiter } from "@/components/checkout-waiter";
import { Card } from "@/components/ui";
import { requireUser } from "@/lib/auth/guards";

export const metadata: Metadata = { title: "Pago completado" };

export default async function SuccessPage({ searchParams }: PageProps<"/suscribirse/exito">) {
  await requireUser("/suscribirse/exito");
  const sp = await searchParams;
  const sessionId = typeof sp.session_id === "string" ? sp.session_id : null;
  return (
    <main id="contenido" className="mx-auto max-w-lg px-4 py-16">
      <Card className="p-8">
        <h1 className="mb-6 text-center text-2xl font-bold">¡Gracias por suscribirte!</h1>
        <CheckoutWaiter sessionId={sessionId} />
      </Card>
    </main>
  );
}
