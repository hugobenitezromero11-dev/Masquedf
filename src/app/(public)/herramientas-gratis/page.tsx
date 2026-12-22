import { Title3D } from "@/components/motion/title-3d";
import type { Metadata } from "next";
import Link from "next/link";
import { formatPlanPrice, getPlanPrice } from "@/lib/billing/price";
import { BRAND } from "@/lib/brand";
import { appUrl, signupsOpen } from "@/lib/env";
import { FREE_TOOLS, FREE_TOOLS_PATH } from "@/lib/free-tools";
import { PROFESSIONS } from "@/lib/invoice-professions";
import { JsonLd } from "@/components/free-tools/json-ld";
import { Upsell } from "@/components/free-tools/upsell";

const TITLE = "Herramientas gratis para autónomos y para el día a día";
const DESCRIPTION =
  "Calculadora de IVA, factura con IRPF, precio por hora, margen, préstamo, generador de QR y de contraseñas y más. Gratis, sin registro y en el móvil.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: FREE_TOOLS_PATH },
  openGraph: { title: TITLE, description: DESCRIPTION, url: FREE_TOOLS_PATH, type: "website" },
};

export default async function FreeToolsIndex() {
  const price = await getPlanPrice();
  const priceLabel = price ? formatPlanPrice(price) : "4,99 €/mes";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: TITLE,
    itemListElement: FREE_TOOLS.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.h1, url: `${appUrl()}${FREE_TOOLS_PATH}/${t.slug}` })),
  };
  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-10">
      <JsonLd data={jsonLd} />
      <header className="mx-auto max-w-2xl text-center">
        <p className="text-base font-bold text-brand-600">Gratis · Sin registro</p>
        <h1 className="mt-3 font-display text-4xl font-bold text-brand-950 sm:text-5xl leading-[1.1]"><Title3D text={TITLE} /></h1>
        <p className="mt-4 text-lg text-slate-600">
          Calculadoras y utilidades que funcionan al momento en tu navegador. Sin anuncios, sin instalar nada y sin darnos tu email.
        </p>
      </header>
      <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FREE_TOOLS.map((t) => (
          <li key={t.slug}>
            <Link
              href={`${FREE_TOOLS_PATH}/${t.slug}`}
              className="group flex h-full gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-500/10"
            >
              <span aria-hidden="true" className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${t.color} text-xl text-white shadow-md transition-transform group-hover:-rotate-6`}>
                {t.emoji}
              </span>
              <span>
                <span className="block font-display text-lg font-bold text-slate-900">{t.name}</span>
                <span className="mt-1 block text-sm leading-relaxed text-slate-600">{t.lead}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <section aria-labelledby="novedades" className="mt-16">
        <h2 id="novedades" className="font-display text-2xl font-bold text-slate-900">Más para autónomos, gratis</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { href: "/verifactu", emoji: "🛡️", title: "Preparado para VERI*FACTU", text: "Registro con huella, QR tributario y envío a Hacienda en tus facturas, con la suscripción." },
            { href: "/novedades", emoji: "🆕", title: "Novedades de Masquedf", text: "Presupuestos que se aceptan con un clic, envío a la gestoría y asistente con tus datos." },
            { href: "/modelo-factura", emoji: "🧾", title: `${PROFESSIONS.length} modelos de factura por profesión`, text: "Peluqueros, médicos, transportistas, reformas, psicólogos y más, con su IVA y retención." },
            { href: "/herramientas-gratis/generador-facturas", emoji: "🏝️", title: "Facturas con IGIC para Canarias", text: "En el generador, elige IGIC y el tipo del 7 %, 3 % o 0 %." },
            { href: "/guias", emoji: "📚", title: "Guías para autónomos", text: "IGIC en Canarias, la Renta, la factura rectificativa y la retención de IRPF." },
            { href: "/alternativa-holded-quipu", emoji: "⚖️", title: "Masquedf frente a Holded y Quipu", text: "Comparativa de precios para autónomos, con el IVA incluido." },
          ].map((n) => (
            <li key={n.href}>
              <Link href={n.href} className="group flex h-full gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-500/10">
                <span aria-hidden="true" className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-slate-50 text-xl">{n.emoji}</span>
                <span>
                  <span className="block font-semibold text-slate-900 group-hover:text-brand-700">{n.title}</span>
                  <span className="mt-1 block text-sm text-slate-600">{n.text}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <div className="mt-14">
        <Upsell open={signupsOpen()} priceLabel={priceLabel} from="herramientas gratis" />
      </div>
      <p className="mt-6 text-center text-sm text-slate-500">
        ¿Echas algo en falta? <Link href="/contacto" className="font-semibold text-brand-700 hover:underline">Cuéntanos qué herramienta te gustaría</Link> y la añadimos a {BRAND.name}.
      </p>
    </div>
  );
}
