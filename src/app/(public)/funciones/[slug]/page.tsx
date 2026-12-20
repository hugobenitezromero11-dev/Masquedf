import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BRAND } from "@/lib/brand";
import { formatPlanPrice, getPlanPrice } from "@/lib/billing/price";
import { TRIAL_DAYS } from "@/lib/billing/trial";
import { appUrl, signupsOpen } from "@/lib/env";
import { FEATURES_PATH, FEATURE_PAGES, GESTION_VIDEO, featurePage, videoObject } from "@/lib/features";
import { NovedadesVideo } from "@/components/landing/novedades-video";
import { JsonLd } from "@/components/free-tools/json-ld";
import { Upsell } from "@/components/free-tools/upsell";
import { Float3D, Rise3D, Tilt3D } from "@/components/motion/three-d";

export function generateStaticParams() {
  return FEATURE_PAGES.map((f) => ({ slug: f.slug }));
}

export async function generateMetadata({ params }: PageProps<"/funciones/[slug]">): Promise<Metadata> {
  const f = featurePage((await params).slug);
  if (!f) return {};
  const path = `${FEATURES_PATH}/${f.slug}`;
  const image = { url: f.shots[0].src, width: f.shots[0].width, height: f.shots[0].height, alt: f.shots[0].alt };
  return {
    title: f.title,
    description: f.description,
    alternates: { canonical: path },
    openGraph: { title: f.title, description: f.description, url: path, type: "website", images: [image] },
    twitter: { card: "summary_large_image", title: f.title, description: f.description },
  };
}

export default async function FeaturePageView({ params }: PageProps<"/funciones/[slug]">) {
  const f = featurePage((await params).slug);
  if (!f) notFound();
  const price = await getPlanPrice();
  const priceLabel = price ? formatPlanPrice(price) : "Consultar";
  const open = signupsOpen();
  const base = appUrl();
  const url = `${base}${FEATURES_PATH}/${f.slug}`;
  const others = FEATURE_PAGES.filter((o) => o.slug !== f.slug);
  const withVideo = GESTION_VIDEO.slugs.includes(f.slug);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-8 sm:pt-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebPage",
              name: f.title,
              url,
              description: f.description,
              inLanguage: "es-ES",
              datePublished: f.published,
              primaryImageOfPage: `${base}${f.shots[0].src}`,
              isPartOf: { "@type": "WebSite", name: BRAND.name, url: base },
            },
            {
              "@type": "HowTo",
              name: `Cómo usar: ${f.name}`,
              step: f.steps.map((s, i) => ({ "@type": "HowToStep", position: i + 1, text: s })),
            },
            {
              "@type": "FAQPage",
              mainEntity: f.faqs.map((q) => ({ "@type": "Question", name: q.q, acceptedAnswer: { "@type": "Answer", text: q.a } })),
            },
            ...(withVideo ? [videoObject(GESTION_VIDEO, base)] : []),
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: BRAND.name, item: base },
                { "@type": "ListItem", position: 2, name: "Funciones", item: `${base}${FEATURES_PATH}` },
                { "@type": "ListItem", position: 3, name: f.name, item: url },
              ],
            },
          ],
        }}
      />

      <nav aria-label="Migas de pan" className="text-sm text-slate-500">
        <Link href="/" className="hover:text-slate-900">Inicio</Link> <span aria-hidden="true">/</span>{" "}
        <Link href={FEATURES_PATH} className="hover:text-slate-900">Funciones</Link> <span aria-hidden="true">/</span>{" "}
        <span className="text-slate-700">{f.name}</span>
      </nav>

      <div className="mt-6 grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-sm font-bold text-emerald-800 ring-1 ring-emerald-200">
            <span aria-hidden="true">✨</span> Nuevo en {BRAND.name}
          </p>
          <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            <span aria-hidden="true">{f.emoji} </span>
            {f.h1}
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-slate-600">{f.intro}</p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            {open ? (
              <Link
                href="/registro"
                data-track={`Empezar prueba (${f.slug})`}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-fuchsia-600 px-6 py-3.5 font-semibold text-white shadow-lg shadow-fuchsia-500/25 transition-transform hover:-translate-y-0.5"
              >
                Pruébalo gratis {TRIAL_DAYS} días <span aria-hidden="true">→</span>
              </Link>
            ) : (
              <span className="inline-flex rounded-xl bg-slate-100 px-6 py-3.5 font-semibold text-slate-600">Muy pronto disponible</span>
            )}
            <span className="text-sm text-slate-500">Después, {priceLabel}. Sin permanencia.</span>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-sm">
          <div aria-hidden="true" className="absolute -inset-6 -z-10 rounded-[3rem] bg-gradient-to-br from-brand-200 via-fuchsia-100 to-amber-100 blur-2xl" />
          <Float3D>
            {/* eslint-disable-next-line @next/next/no-img-element -- captura estática ya optimizada (webp) */}
            <img
              src={f.shots[0].src}
              alt={f.shots[0].alt}
              width={f.shots[0].width}
              height={f.shots[0].height}
              fetchPriority="high"
              className="w-full rounded-3xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/20"
            />
          </Float3D>
          <span aria-hidden="true" className="absolute -right-3 -top-4 grid h-14 w-14 place-items-center rounded-2xl bg-white text-3xl shadow-xl shadow-fuchsia-500/20 ring-1 ring-slate-200 motion-safe:animate-bounce">
            {f.emoji}
          </span>
        </div>
      </div>

      <section aria-labelledby="ventajas" className="mt-20">
        <h2 id="ventajas" className="font-display text-3xl font-bold tracking-tight text-slate-900">Qué hace por ti</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {f.points.map((p, i) => (
            <Rise3D as="li" key={p.t} delay={i * 0.08} className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <span aria-hidden="true" className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-gradient-to-br from-brand-100 to-fuchsia-100 opacity-70" />
              <span aria-hidden="true" className="relative grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-fuchsia-500 text-sm font-bold text-white shadow-lg shadow-fuchsia-500/30">{i + 1}</span>
              <h3 className="relative mt-3 font-display text-lg font-bold text-slate-900">{p.t}</h3>
              <p className="relative mt-2 text-slate-600">{p.d}</p>
            </Rise3D>
          ))}
        </ul>
      </section>

      <section aria-labelledby="pasos" className="mt-20 grid items-start gap-10 lg:grid-cols-2">
        <div>
          <h2 id="pasos" className="font-display text-3xl font-bold tracking-tight text-slate-900">Cómo se usa</h2>
          <ol className="mt-6 space-y-4">
            {f.steps.map((s, i) => (
              <Rise3D as="li" key={s} delay={i * 0.1} hover={false} className="flex gap-4">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-600 font-bold text-white">{i + 1}</span>
                <p className="pt-1.5 text-slate-700">{s}</p>
              </Rise3D>
            ))}
          </ol>
        </div>
        {f.shots[1] && (
          <Tilt3D className="mx-auto w-full max-w-md rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10">
            {/* eslint-disable-next-line @next/next/no-img-element -- captura estática ya optimizada (webp) */}
            <img src={f.shots[1].src} alt={f.shots[1].alt} width={f.shots[1].width} height={f.shots[1].height} loading="lazy" className="w-full rounded-3xl" />
          </Tilt3D>
        )}
      </section>

      {withVideo && (
        <section aria-labelledby="video" className="mt-20 grid items-center gap-8 rounded-3xl border border-slate-200 bg-gradient-to-br from-brand-50 via-white to-fuchsia-50 p-6 sm:grid-cols-[1fr_auto] sm:p-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-fuchsia-600">En vídeo · {GESTION_VIDEO.seconds} segundos</p>
            <h2 id="video" className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900">Míralo en acción</h2>
            <p className="mt-3 max-w-md text-slate-600">
              Las cuatro funciones nuevas (proyectos y horas, clientes, stock y equipo) con capturas reales de la app.
            </p>
          </div>
          <NovedadesVideo video={GESTION_VIDEO} className="sm:w-[260px]" />
        </section>
      )}

      <section aria-labelledby="faq" className="mt-20 max-w-3xl">
        <h2 id="faq" className="font-display text-3xl font-bold tracking-tight text-slate-900">Preguntas frecuentes</h2>
        <div className="mt-6 divide-y divide-slate-200 rounded-3xl border border-slate-200 bg-white">
          {f.faqs.map((q) => (
            <details key={q.q} className="group p-5 sm:p-6">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-slate-900">
                {q.q}
                <span aria-hidden="true" className="text-slate-400 transition-transform group-open:rotate-45">＋</span>
              </summary>
              <p className="mt-3 text-slate-600">{q.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section aria-labelledby="mas" className="mt-20">
        <h2 id="mas" className="font-display text-2xl font-bold text-slate-900">Más novedades</h2>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2">
          {others.map((o) => (
            <li key={o.slug}>
              <Link href={`${FEATURES_PATH}/${o.slug}`} className="flex h-full gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
                <span aria-hidden="true" className="text-3xl">{o.emoji}</span>
                <span>
                  <span className="block font-semibold text-slate-900">{o.name}</span>
                  <span className="mt-1 block text-sm text-slate-600">{o.description}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-sm">
          <Link href="/novedades" className="font-semibold text-brand-700 hover:underline">Ver todas las novedades →</Link>
        </p>
      </section>

      <div className="mt-16">
        <Upsell open={open} priceLabel={priceLabel} from={`funciones-${f.slug}`} />
      </div>
    </div>
  );
}
