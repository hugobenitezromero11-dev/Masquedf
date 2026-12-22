import { Title3D } from "@/components/motion/title-3d";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BRAND } from "@/lib/brand";
import { formatPlanPrice, getPlanPrice } from "@/lib/billing/price";
import { appUrl, signupsOpen } from "@/lib/env";
import { GUIDES, GUIDES_PATH, guide } from "@/lib/guides";
import { FEATURES_PATH, GUIDE_FEATURE, featurePage } from "@/lib/features";

/** Guías de modelos con plazos: enlazan al calendario fiscal. */
const CALENDAR_GUIDES = new Set([
  "modelo-303-paso-a-paso",
  "modelo-130-paso-a-paso",
  "modelo-390-resumen-anual-iva",
  "modelo-111-paso-a-paso",
  "modelo-115-alquiler-local",
  "modelo-347-operaciones-terceros",
  "modelo-349-operaciones-intracomunitarias",
  "presentar-303-fuera-de-plazo",
  "renta-autonomos",
  "que-enviar-a-la-gestoria",
  "igic-autonomos-canarias",
]);
import { JsonLd } from "@/components/free-tools/json-ld";
import { ShareButtons } from "@/components/free-tools/share-buttons";
import { Upsell } from "@/components/free-tools/upsell";

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/guias/[slug]">): Promise<Metadata> {
  const g = guide((await params).slug);
  if (!g) return {};
  const path = `${GUIDES_PATH}/${g.slug}`;
  return {
    title: g.metaTitle,
    description: g.description,
    alternates: { canonical: path },
    openGraph: { title: g.metaTitle, description: g.description, url: path, type: "article", modifiedTime: g.updated },
    twitter: { card: "summary_large_image", title: g.metaTitle, description: g.description },
  };
}

const dateFmt = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export default async function GuidePage({ params }: PageProps<"/guias/[slug]">) {
  const g = guide((await params).slug);
  if (!g) notFound();
  const price = await getPlanPrice();
  const url = `${appUrl()}${GUIDES_PATH}/${g.slug}`;
  const others = GUIDES.filter((o) => o.slug !== g.slug);

  return (
    <div className="mx-auto max-w-3xl px-4 pb-20 pt-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Article",
              headline: g.title,
              description: g.description,
              dateModified: g.updated,
              datePublished: g.updated,
              inLanguage: "es-ES",
              mainEntityOfPage: url,
              author: { "@type": "Organization", name: BRAND.name, url: appUrl() },
              publisher: { "@type": "Organization", name: BRAND.name, url: appUrl() },
            },
            {
              "@type": "FAQPage",
              mainEntity: g.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Inicio", item: appUrl() },
                { "@type": "ListItem", position: 2, name: "Guías", item: `${appUrl()}${GUIDES_PATH}` },
                { "@type": "ListItem", position: 3, name: g.title, item: url },
              ],
            },
          ],
        }}
      />
      <nav aria-label="Migas de pan" className="text-sm text-slate-500">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li><Link href="/" className="hover:text-slate-900">Inicio</Link></li>
          <li aria-hidden="true">›</li>
          <li><Link href={GUIDES_PATH} className="hover:text-slate-900">Guías</Link></li>
        </ol>
      </nav>

      <article className="mt-6">
        <header>
          <p aria-hidden="true" className="text-4xl">{g.emoji}</p>
          <h1 className="mt-3 font-display text-3xl font-bold text-brand-950 sm:text-4xl leading-[1.1]"><Title3D text={g.title} /></h1>
          <p className="mt-3 text-sm text-slate-500">
            Actualizada el {dateFmt.format(new Date(`${g.updated}T00:00:00Z`))} · {g.minutes} min de lectura
          </p>
          <p className="mt-5 text-lg leading-relaxed text-slate-700">{g.intro}</p>
          {CALENDAR_GUIDES.has(g.slug) && (
            <Link href="/calendario-fiscal-2027" className="mt-5 flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-900 hover:bg-amber-100">
              <span aria-hidden="true" className="text-2xl">📅</span>
              <span className="text-sm">
                <strong>Plazos de 2027:</strong> el 4T de 2026 se presenta hasta el lunes 1 de febrero. Ver el calendario fiscal completo →
              </span>
            </Link>
          )}
        </header>

        <div className="mt-8 space-y-9 text-slate-700">
          {g.sections.map((s) => (
            <section key={s.h}>
              <h2 className="font-display text-2xl font-bold text-slate-900">{s.h}</h2>
              {s.p?.map((p) => <p key={p} className="mt-3 leading-relaxed">{p}</p>)}
              {s.list && (
                <ul className="mt-3 space-y-2">
                  {s.list.map((li) => (
                    <li key={li} className="flex gap-2.5 leading-relaxed">
                      <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                      <span>{li}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          <aside className="rounded-2xl bg-gradient-to-br from-brand-50 to-fuchsia-50 p-5 ring-1 ring-brand-100">
            <p className="font-semibold text-slate-900">{g.cta.text}</p>
            <Link href={g.cta.href} data-track={`Guía → ${g.cta.label}`} className="mt-3 inline-block rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">
              {g.cta.label} (gratis) →
            </Link>
          </aside>

          {(() => {
            const fp = featurePage(GUIDE_FEATURE[g.slug] ?? "");
            return fp ? (
              <Link
                href={`${FEATURES_PATH}/${fp.slug}`}
                data-track={`Guía → función ${fp.slug}`}
                className="group flex gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
              >
                <span aria-hidden="true" className="text-3xl">{fp.emoji}</span>
                <span>
                  <span className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-600">Nuevo en {BRAND.name}</span>
                  <span className="mt-1 block font-semibold text-slate-900 group-hover:text-brand-700">{fp.name} →</span>
                  <span className="mt-1 block text-sm text-slate-600">{fp.teaser}</span>
                </span>
              </Link>
            ) : null;
          })()}

          <section>
            <h2 className="font-display text-2xl font-bold text-slate-900">Preguntas frecuentes</h2>
            <div className="mt-4 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
              {g.faqs.map((f) => (
                <details key={f.q} className="group px-5 py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-slate-900">
                    <h3>{f.q}</h3>
                    <span aria-hidden="true" className="text-xl text-slate-400 transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-2 leading-relaxed text-slate-600">{f.a}</p>
                </details>
              ))}
            </div>
          </section>

          <p className="text-xs text-slate-500">
            Esta guía es informativa y no sustituye el asesoramiento de un profesional. La normativa cambia: comprueba siempre la información vigente en la Agencia Tributaria y la Seguridad Social.
          </p>
        </div>
      </article>

      <div className="mt-8">
        <ShareButtons url={url} title={g.title} />
      </div>

      <div className="mt-10">
        <Upsell open={signupsOpen()} priceLabel={price ? formatPlanPrice(price) : "4,99 €/mes"} from={g.title} />
      </div>

      <section className="mt-12">
        <h2 className="font-display text-xl font-bold text-slate-900">Otras guías</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {others.map((o) => (
            <li key={o.slug}>
              <Link href={`${GUIDES_PATH}/${o.slug}`} className="flex gap-3 rounded-2xl border border-slate-200 bg-white p-4 hover:shadow-md">
                <span aria-hidden="true" className="text-2xl">{o.emoji}</span>
                <span className="font-medium text-slate-900">{o.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
