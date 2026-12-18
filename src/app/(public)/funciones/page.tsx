import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { formatPlanPrice, getPlanPrice } from "@/lib/billing/price";
import { TRIAL_DAYS } from "@/lib/billing/trial";
import { appUrl, signupsOpen } from "@/lib/env";
import { CORE_FEATURES, FEATURES_PATH, FEATURE_PAGES, NOVEDADES_VIDEO } from "@/lib/features";
import { JsonLd } from "@/components/free-tools/json-ld";
import { Upsell } from "@/components/free-tools/upsell";
import { NovedadesVideo } from "@/components/landing/novedades-video";

export const metadata: Metadata = {
  title: "Funciones para autónomos: facturas recurrentes, enlace de pago y más",
  description: `Todo lo que hace ${BRAND.name}: facturas recurrentes, enlace de pago, hucha de impuestos, VERI*FACTU, presupuestos, gastos con una foto, gestoría y asistente con IA. Pruébalo gratis ${TRIAL_DAYS} días.`,
  alternates: { canonical: FEATURES_PATH },
  openGraph: { images: [{ url: NOVEDADES_VIDEO.poster, width: 720, height: 1280 }] },
};

export default async function FuncionesPage() {
  const price = await getPlanPrice();
  const priceLabel = price ? formatPlanPrice(price) : "Consultar";
  const base = appUrl();
  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-10 sm:pt-14">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "ItemList",
              name: `Funciones de ${BRAND.name}`,
              itemListElement: FEATURE_PAGES.map((f, i) => ({ "@type": "ListItem", position: i + 1, name: f.name, url: `${base}${FEATURES_PATH}/${f.slug}` })),
            },
            {
              "@type": "VideoObject",
              name: `Novedades en ${BRAND.name}`,
              description: "Facturas recurrentes, enlace de pago, hucha de impuestos y revisión gratuita de la factura de luz y gas, en un minuto.",
              thumbnailUrl: `${base}${NOVEDADES_VIDEO.poster}`,
              contentUrl: `${base}${NOVEDADES_VIDEO.src}`,
              uploadDate: NOVEDADES_VIDEO.uploadDate,
              duration: `PT${NOVEDADES_VIDEO.seconds}S`,
              inLanguage: "es-ES",
            },
          ],
        }}
      />
      <div className="grid items-center gap-12 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand-600">Funciones</p>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-slate-900 sm:text-6xl">
            Todo lo que hace{" "}
            <span className="bg-gradient-to-r from-brand-600 to-fuchsia-600 bg-clip-text text-transparent">{BRAND.name}</span> por ti
          </h1>
          <p className="mt-5 text-lg text-slate-600">
            Facturas que se emiten solas, clientes que pagan con un botón y la tranquilidad de saber cuánto apartar para Hacienda. Todo en una app, por {priceLabel}.
          </p>
          <h2 className="mt-10 font-display text-2xl font-bold text-slate-900">✨ Lo nuevo</h2>
          <ul className="mt-4 space-y-3">
            {FEATURE_PAGES.map((f) => (
              <li key={f.slug}>
                <Link
                  href={`${FEATURES_PATH}/${f.slug}`}
                  className="group flex gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <span aria-hidden="true" className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-2xl">{f.emoji}</span>
                  <span>
                    <span className="block font-display text-lg font-bold text-slate-900 group-hover:text-brand-700">{f.name} →</span>
                    <span className="mt-1 block text-sm text-slate-600">{f.description}</span>
                  </span>
                </Link>
              </li>
            ))}
            <li>
              <Link href="/#ahorra-luz" className="group flex gap-4 rounded-3xl border border-amber-200 bg-amber-50 p-5 shadow-sm transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-lg">
                <span aria-hidden="true" className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white text-2xl">⚡</span>
                <span>
                  <span className="block font-display text-lg font-bold text-slate-900">Revisa gratis tu factura de luz y gas →</span>
                  <span className="mt-1 block text-sm text-slate-600">
                    Adjunta tu factura y obtén una asesoría gratuita sin compromiso con AISA Connect, empresa colaboradora.
                  </span>
                </span>
              </Link>
            </li>
          </ul>
        </div>
        <NovedadesVideo />
      </div>

      <section aria-labelledby="incluido" className="mt-20">
        <h2 id="incluido" className="font-display text-3xl font-bold tracking-tight text-slate-900">Y todo lo que ya incluye</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CORE_FEATURES.map((c) => (
            <li key={c.name}>
              <Link href={c.href} className="block h-full rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
                <span aria-hidden="true" className="text-3xl">{c.emoji}</span>
                <span className="mt-3 block font-semibold text-slate-900">{c.name}</span>
                <span className="mt-1 block text-sm text-slate-600">{c.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-16">
        <Upsell open={signupsOpen()} priceLabel={priceLabel} from="funciones" />
      </div>
    </div>
  );
}
