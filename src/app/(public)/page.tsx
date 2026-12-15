import { formatPlanPrice, getPlanPrice } from "@/lib/billing/price";
import { BRAND } from "@/lib/brand";
import { signupsOpen } from "@/lib/env";
import { Hero } from "@/components/landing/hero";
import { Features } from "@/components/landing/features";
import { LandingMotion, Reveal } from "@/components/landing/reveal";
import { Faq, FinalCta, Marquee, PricingCard, Steps } from "@/components/landing/sections";

function SectionTitle({ id, kicker, title, text }: { id: string; kicker: string; title: string; text?: string }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <Reveal as="p" className="text-sm font-bold uppercase tracking-[0.18em] text-brand-600">
        {kicker}
      </Reveal>
      <Reveal as="h2" delay={0.08} className="mt-3 font-display text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
        <span id={id}>{title}</span>
      </Reveal>
      {text && (
        <Reveal as="p" delay={0.16} className="mt-4 text-lg text-slate-600">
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

  return (
    <LandingMotion>
      <Hero open={open} priceLabel={priceLabel} />

      <Marquee />

      <section id="herramientas" aria-labelledby="modulos" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-24 pt-8">
        <SectionTitle
          id="modulos"
          kicker="Más de 20 herramientas"
          title="Todo lo que usas a diario, en una sola cuenta"
          text={`Deja de saltar entre aplicaciones. ${BRAND.name} reúne lo esencial para tu negocio y para tu día a día, y ahora con un asistente de inteligencia artificial incluido.`}
        />
        <Features />
      </section>

      <section aria-labelledby="como" className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-24">
          <SectionTitle id="como" kicker="Cómo funciona" title="Empieza en menos de dos minutos" />
          <Steps />
        </div>
      </section>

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
