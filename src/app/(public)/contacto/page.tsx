import { Title3D } from "@/components/motion/title-3d";
import type { Metadata } from "next";
import { ButtonLink, Card } from "@/components/ui";
import { WhatsAppIcon } from "@/components/whatsapp-button";
import { BRAND, whatsappUrl } from "@/lib/brand";

export const metadata: Metadata = { title: "Contacto", description: `Escríbenos por WhatsApp al ${BRAND.phone} o por email.` };

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-3xl font-bold leading-[1.1]"><Title3D text="Contacto" /></h1>
      <p className="mt-3 text-slate-600">
        ¿Tienes dudas sobre {BRAND.name}, tu suscripción o un cobro? Escríbenos y te responderemos
        lo antes posible. Por WhatsApp suele ser lo más rápido.
      </p>
      <Card className="mt-8 space-y-3 border-emerald-200 bg-emerald-50/50">
        <p>
          <span className="block text-sm text-slate-500">WhatsApp y teléfono</span>
          <a href={`tel:+${BRAND.whatsapp}`} className="text-lg font-semibold text-slate-900">
            {BRAND.phone}
          </a>
        </p>
        <a
          href={whatsappUrl()}
          target="_blank"
          rel="noopener noreferrer"
          data-track="WhatsApp (contacto)"
          className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-5 py-3 font-semibold text-white shadow-sm hover:brightness-95"
        >
          <WhatsAppIcon className="h-5 w-5" /> Escribir por WhatsApp
        </a>
      </Card>
      <Card className="mt-4 space-y-3">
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
