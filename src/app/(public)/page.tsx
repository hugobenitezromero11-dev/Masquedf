import type { ReactNode } from "react";
import { Emoji3D } from "@/components/obj-3d";
import { Title3D } from "@/components/motion/title-3d";
import type { Metadata } from "next";
import { EnergyPartnerCard } from "@/components/panel/energy-partner";
import Link from "next/link";
import { FEATURES_PATH, FEATURE_PAGES } from "@/lib/features";
import { formatPlanPrice, getPlanPrice } from "@/lib/billing/price";
import { BRAND, SOCIAL } from "@/lib/brand";
import { appUrl, signupsOpen } from "@/lib/env";
import { FREE_TOOLS, FREE_TOOLS_PATH } from "@/lib/free-tools";
import { LANDING_FAQ } from "@/lib/landing-faq";
import { JsonLd } from "@/components/free-tools/json-ld";
import { Hero } from "@/components/landing/hero";
import { TrialVideo } from "@/components/landing/trial-video";
import { Features } from "@/components/landing/features";
import { envioDisponible } from "@/lib/verifactu/sender";
import { LandingMotion, Reveal } from "@/components/landing/reveal";
import { Faq, FinalCta, Marquee, PricingCard, Steps } from "@/components/landing/sections";
import { Testimonials } from "@/components/landing/testimonials";
import { Differences } from "@/components/landing/differences";

export const metadata: Metadata = { alternates: { canonical: "/", languages: { es: "/", en: "/en", "x-default": "/" } } };

function SectionTitle({ id, kicker, title, text, dark }: { id: string; kicker: string; title: ReactNode; text?: string; dark?: boolean }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <Title3D as="p" flat className={`text-sm font-bold uppercase tracking-[0.18em] ${dark ? "text-fuchsia-300" : "text-brand-600"}`}>
        {kicker}
      </Title3D>
      <Title3D id={id} tone={dark ? "dark" : "light"} className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">
        {title}
      </Title3D>
      {text && (
        <Reveal as="p" delay={0.16} className={`mt-4 text-lg ${dark ? "text-white/70" : "text-slate-600"}`}>
          {text}
        </Reveal>
      )}
    </div>
  );
}

export default async function LandingPage() {
  const price = await getPlanPrice();
  const priceLabel = price ? formatPlanPrice(price) : "Consultar";
  const open = signupsOpen();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", name: BRAND.name, alternateName: ["Masquedf", "Masquedf.es"], url: appUrl(), logo: `${appUrl()}/icon.png`, description: "Oficina digital para autónomos en España: facturas, finanzas, impuestos y calculadoras gratis.", email: BRAND.email, telephone: `+${BRAND.whatsapp}`, contactPoint: { "@type": "ContactPoint", telephone: `+${BRAND.whatsapp}`, contactType: "customer support", availableLanguage: "es" }, address: { "@type": "PostalAddress", addressLocality: BRAND.city, addressCountry: "ES" }, sameAs: SOCIAL.map((x) => x.url) },
      { "@type": "WebSite", name: BRAND.name, alternateName: "Masquedf", url: appUrl(), inLanguage: "es-ES" },
      {
        "@type": "SoftwareApplication",
        name: BRAND.name,
        url: appUrl(),
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web, Android, iOS",
        inLanguage: "es-ES",
        description: "Asistente con IA, facturas con tu logo, finanzas, tareas, notas, conversor de archivos, voz a texto y más de 20 herramientas en una sola suscripción.",
        offers: { "@type": "Offer", price: price ? (price.amount / 100).toFixed(2) : "4.99", priceCurrency: (price?.currency ?? "eur").toUpperCase() },
      },
      { "@type": "FAQPage", mainEntity: LANDING_FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
    ],
  };

  return (
    <LandingMotion>
      <JsonLd data={jsonLd} />
      <Hero open={open} priceLabel={priceLabel} />

      <div className="mx-auto max-w-6xl px-4 pb-12 pt-8">
        <EnergyPartnerCard medium="portada" className="w-full" />
      </div>

      <Marquee />

      <TrialVideo open={open} priceLabel={priceLabel} />

      <section id="herramientas" aria-labelledby="modulos" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-24 pt-8">
        <SectionTitle
          id="modulos"
          kicker="Más de 20 herramientas"
          title={<>Todo lo que usas a diario, <span className="t3d-hl">en una sola cuenta</span></>}
          text={`Deja de saltar entre aplicaciones. ${BRAND.name} reúne lo esencial para tu negocio y para tu día a día: facturas preparadas para VERI*FACTU, envío a tu gestoría y un asistente de inteligencia artificial incluido.`}
        />
        <Features verifactuListo={envioDisponible()} />
        <div className="mt-10 rounded-[2rem] border border-brand-100 bg-gradient-to-br from-brand-50 via-white to-fuchsia-50 p-6 sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h3 className="font-display text-2xl font-bold text-slate-900">
              <span className="mr-2 rounded-full bg-emerald-500 px-2.5 py-0.5 align-middle text-xs font-extrabold uppercase tracking-wider text-white">Nuevo</span>
              Para que cobres antes y sin sustos
            </h3>
            <Link href={FEATURES_PATH} data-track="Ver todas las funciones" className="font-semibold text-brand-700 hover:underline">
              Ver todas las funciones →
            </Link>
          </div>
          <ul className="mt-5 grid gap-4 sm:grid-cols-3">
            {FEATURE_PAGES.map((f) => (
              <li key={f.slug}>
                <Link
                  href={`${FEATURES_PATH}/${f.slug}`}
                  data-track={`Función ${f.slug}`}
                  className="card-3d group block h-full rounded-3xl border border-slate-200 bg-white p-5"
                >
                  <span aria-hidden="true" className="block text-3xl"><Emoji3D emoji={f.emoji} className="h-20 w-20" /></span>
                  <span className="mt-2 block font-display text-lg font-bold text-slate-900 group-hover:text-brand-700">{f.name}</span>
                  <span className="mt-1 block text-sm text-slate-600">{f.teaser}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="gratis" className="mx-auto max-w-6xl px-4 pb-24">
        <div className="card-3d rounded-[2rem] border border-slate-200 bg-white p-6 sm:p-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-emerald-600">Gratis · Sin registro</p>
              <Title3D id="gratis" className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">Pruébalas ahora, sin crear cuenta</Title3D>
              <p className="mt-2 text-slate-600">Calculadoras y utilidades que puedes usar gratis, ahora mismo, en el móvil o el ordenador.</p>
            </div>
            <Link href={FREE_TOOLS_PATH} data-track="Ver herramientas gratis" className="font-semibold text-brand-700 hover:underline">
              Ver todas →
            </Link>
          </div>
          <ul className="mt-7 flex flex-wrap gap-2.5">
            {FREE_TOOLS.map((t) => (
              <li key={t.slug}>
                <Link
                  href={`${FREE_TOOLS_PATH}/${t.slug}`}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 chip-3d px-4 py-2 text-sm font-semibold text-slate-700 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-800"
                >
                  <span aria-hidden="true">{t.emoji}</span>
                  {t.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="como" className="aurora-dark">
        <div className="mx-auto max-w-6xl px-4 py-24">
          <SectionTitle id="como" kicker="Cómo funciona" title={<>Empieza en <span className="t3d-hl">menos de dos minutos</span></>} dark />
          <Steps />
        </div>
      </section>

      <Testimonials />

      <Differences />

      <section id="precio" aria-labelledby="precio-titulo" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-24">
        <SectionTitle id="precio-titulo" kicker="Precio" title={<>Un único plan, <span className="t3d-hl">sin sorpresas</span></>} />
        <PricingCard open={open} priceLabel={priceLabel} planName={BRAND.name} />
      </section>

      <section aria-labelledby="faq" className="mx-auto max-w-6xl px-4 pb-24">
        <SectionTitle id="faq" kicker="Preguntas frecuentes" title="¿Tienes dudas?" />
        <Faq />
      </section>

      <FinalCta open={open} />
    </LandingMotion>
  );
}
