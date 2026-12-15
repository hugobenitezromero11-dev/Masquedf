import type { Metadata } from "next";
import { ButtonLink, Card } from "@/components/ui";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = { title: "Contacto" };

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-3xl font-bold tracking-tight">Contacto</h1>
      <p className="mt-3 text-slate-600">
        ¿Tienes dudas sobre {BRAND.name}, tu suscripción o un cobro? Escríbenos y te responderemos
        lo antes posible, normalmente en 1 o 2 días laborables.
      </p>
      <Card className="mt-8 space-y-3">
        <p>
          <span className="block text-sm text-slate-500">Email de atención al cliente</span>
          <a href={`mailto:${BRAND.email}`} className="text-lg font-semibold text-brand-700 underline">
            {BRAND.email}
          </a>
        </p>
        <p>
          <span className="block text-sm text-slate-500">Titular</span>
          {BRAND.owner} · {BRAND.city}, {BRAND.country}
        </p>
        <ButtonLink href={`mailto:${BRAND.email}?subject=${encodeURIComponent(`Consulta sobre ${BRAND.name}`)}`}>
          Escribir un email
        </ButtonLink>
      </Card>
    </div>
  );
}
