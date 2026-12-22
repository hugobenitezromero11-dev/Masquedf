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
import { cookies } from "next/headers";
import { PaperReader } from "@/components/paper/paper-reader";
import { PAPER_FREE_USES } from "@/lib/ia/paper-shared";
import { PAPER_COOKIE, paperUsed } from "@/lib/ia/paper-quota";
import { Hero } from "@/components/landing/hero";
import { TrialVideo } from "@/components/landing/trial-video";
import { Features } from "@/components/landing/features";
import { envioDisponible } from "@/lib/verifactu/sender";
import { Title3D } from "@/components/motion/title-3d";
import { LandingMotion, Reveal } from "@/components/landing/reveal";
import { Faq, FinalCta, Marquee, PricingCard, Steps } from "@/components/landing/sections";
import { Testimonials } from "@/components/landing/testimonials";
import { Differences } from "@/components/landing/differences";

export const metadata: Metadata = { alternates: { canonical: "/", languages: { es: "/", en: "/en", "x-default": "/" } } };

function SectionTitle({ id, kicker, title, text, dark }: { id: string; kicker: string; title: string; text?: string; dark?: boolean }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <Reveal as="p" className={`text-base font-bold ${dark ? "text-amber-400" : "text-brand-600"}`}>
        {kicker}
      </Reveal>
      <h2 id={id} className={`mt-3 font-display text-4xl font-bold leading-[1.08] sm:text-[3.4rem] ${dark ? "text-white" : "text-brand-950"}`}>
        <Title3D text={title} dark={dark} />
      </h2>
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
  const papeles = PAPER_FREE_USES - paperUsed((await cookies()).get(PAPER_COOKIE)?.value);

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

      <section id="papel" aria-labelledby="papel-titulo" className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-20 pt-20">
        <SectionTitle
          id="papel-titulo"
          kicker="Nuevo · 3 papeles gratis, sin registro"
          title="Hazle una foto. Te decimos qué hacer."
          text="Para tu negocio y para tu casa: ese papel que no entiendes, explicado en dos frases."
        />
        <div className="mt-12">
          <PaperReader initialLeft={papeles} canTrial={open} priceLabel={priceLabel} />
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 pb-12 pt-8">
        <EnergyPartnerCard medium="portada" className="w-full" />
      </div>

      <Marquee />

      <TrialVideo open={open} priceLabel={priceLabel} />

      <section id="herramientas" aria-labelledby="modulos" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-24 pt-8">
        <SectionTitle
          id="modulos"
          kicker="Más de 20 herramientas"
          title="Todo lo que usas a diario, en una sola cuenta"
          text={`Deja de saltar entre aplicaciones. ${BRAND.name} reúne lo esencial para tu negocio y para tu día a día: facturas preparadas para VERI*FACTU, envío a tu gestoría y un asistente de inteligencia artificial incluido.`}
        />
        <Features verifactuListo={envioDisponible()} />
        <div className="mt-10 rounded-[2rem] bg-brand-100 p-6 sm:p-9">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h3 className="font-display text-2xl font-bold text-slate-900">
              <span className="mr-2 rounded-full bg-brand-600 px-2.5 py-0.5 align-middle text-xs font-extrabold text-white">Nuevo</span>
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
                  className="card3d group block h-full rounded-3xl p-5 transition-transform duration-300 hover:-translate-y-1.5"
                >
                  <span aria-hidden="true" className="text-3xl">{f.emoji}</span>
                  <span className="mt-2 block font-display text-lg font-bold text-slate-900 group-hover:text-brand-700">{f.name}</span>
                  <span className="mt-1 block text-sm text-slate-600">{f.teaser}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="gratis" className="mx-auto max-w-6xl px-4 pb-24">
        <div className="rounded-[2rem] bg-sun p-6 text-[#2a1600] shadow-[inset_0_2px_0_#fff0b0,0_10px_0_#b97a00,0_30px_36px_-14px_rgba(44,18,128,.35)] sm:p-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-base font-bold">Gratis · Sin registro</p>
              <h2 id="gratis" className="mt-2 font-display text-3xl font-bold sm:text-5xl">Pruébalas ahora, sin crear cuenta</h2>
              <p className="mt-2 text-lg">Calculadoras y utilidades que puedes usar gratis, ahora mismo, en el móvil o el ordenador.</p>
            </div>
            <Link href={FREE_TOOLS_PATH} data-track="Ver herramientas gratis" className="font-bold underline underline-offset-4">
              Ver todas →
            </Link>
          </div>
          <ul className="mt-7 flex flex-wrap gap-2.5">
            {FREE_TOOLS.map((t) => (
              <li key={t.slug}>
                <Link
                  href={`${FREE_TOOLS_PATH}/${t.slug}`}
                  className="inline-flex items-center gap-2 min-h-11 rounded-xl bg-white px-4 text-sm font-bold text-brand-950 shadow-[0_3px_0_#d99a00] transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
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
          <SectionTitle id="como" kicker="Cómo funciona" title="Empieza en menos de dos minutos" dark />
          <Steps />
        </div>
      </section>

      <Testimonials />

      <Differences />

      <section id="precio" aria-labelledby="precio-titulo" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-24">
        <SectionTitle id="precio-titulo" kicker="Precio" title="Un único plan, sin sorpresas" />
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
