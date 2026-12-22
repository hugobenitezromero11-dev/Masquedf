import { Title3D } from "@/components/motion/title-3d";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BRAND } from "@/lib/brand";
import { appUrl } from "@/lib/env";
import { TEMPLATES, TEMPLATES_PATH, template, templateFileUrl } from "@/lib/templates";
import { JsonLd } from "@/components/free-tools/json-ld";
import { ShareButtons } from "@/components/free-tools/share-buttons";

export const dynamicParams = false;

export function generateStaticParams() {
  return TEMPLATES.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/plantillas/[slug]">): Promise<Metadata> {
  const t = template((await params).slug);
  if (!t) return {};
  const path = `${TEMPLATES_PATH}/${t.slug}`;
  return {
    title: t.metaTitle,
    description: t.description,
    alternates: { canonical: path },
    openGraph: { title: t.metaTitle, description: t.description, url: path, type: "website" },
    twitter: { card: "summary_large_image", title: t.metaTitle, description: t.description },
  };
}

export default async function TemplatePage({ params }: PageProps<"/plantillas/[slug]">) {
  const t = template((await params).slug);
  if (!t) notFound();
  const url = `${appUrl()}${TEMPLATES_PATH}/${t.slug}`;
  const others = TEMPLATES.filter((o) => o.slug !== t.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "DigitalDocument",
        name: t.h1,
        description: t.description,
        url,
        encodingFormat: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        inLanguage: "es-ES",
        isAccessibleForFree: true,
        publisher: { "@type": "Organization", name: BRAND.name, url: appUrl() },
      },
      {
        "@type": "FAQPage",
        mainEntity: t.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Inicio", item: appUrl() },
          { "@type": "ListItem", position: 2, name: "Plantillas", item: `${appUrl()}${TEMPLATES_PATH}` },
          { "@type": "ListItem", position: 3, name: t.name, item: url },
        ],
      },
    ],
  };

  return (
    <div className="mx-auto max-w-5xl px-4 pb-20 pt-8">
      <JsonLd data={jsonLd} />
      <nav aria-label="Migas de pan" className="text-sm text-slate-500">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li><Link href="/" className="hover:text-slate-900">Inicio</Link></li>
          <li aria-hidden="true">›</li>
          <li><Link href={TEMPLATES_PATH} className="hover:text-slate-900">Plantillas Excel</Link></li>
          <li aria-hidden="true">›</li>
          <li aria-current="page" className="font-medium text-slate-700">{t.name}</li>
        </ol>
      </nav>

      <header className="mt-6 flex items-start gap-4">
        <span aria-hidden="true" className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${t.color} text-2xl text-white shadow-lg`}>{t.emoji}</span>
        <div>
          <h1 className="font-display text-3xl font-bold text-brand-950 sm:text-4xl leading-[1.1]"><Title3D text={t.h1} /></h1>
          <p className="mt-2 text-lg text-slate-600">{t.lead}</p>
          <ul className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
            <li className="rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-700">✓ Gratis</li>
            <li className="rounded-full bg-sky-50 px-2.5 py-1 text-sky-700">✓ Sin registro</li>
            <li className="rounded-full bg-violet-50 px-2.5 py-1 text-violet-700">✓ Excel y Google Sheets</li>
          </ul>
        </div>
      </header>

      <section className="mt-8 rounded-3xl border border-brand-200 bg-gradient-to-br from-brand-50 to-white p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-4">
          <a href={templateFileUrl(t)} download data-track={`Plantilla descargada (${t.name})`} className="rounded-2xl bg-brand-600 px-6 py-3 text-base font-bold text-white shadow-lg shadow-brand-600/20 hover:bg-brand-700">
            ⬇ Descargar plantilla (.xlsx)
          </a>
          <Link href={t.online.href} className="text-sm font-semibold text-brand-700 hover:underline">{t.online.label} →</Link>
        </div>
        <h2 className="mt-6 font-display text-lg font-bold text-slate-900">Qué incluye</h2>
        <ul className="mt-3 space-y-2">
          {t.sheets.map((s) => (
            <li key={s.name} className="text-slate-700">
              <span className="mr-2 rounded-md bg-white px-2 py-0.5 text-sm font-semibold text-slate-900 ring-1 ring-slate-200">{s.name}</span>
              {s.what}
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-5">
        <ShareButtons url={url} title={t.h1} />
      </div>

      <div className="mt-14 grid gap-10 lg:grid-cols-[1fr_20rem]">
        <article className="min-w-0 space-y-8 text-slate-700">
          <section>
            <h2 className="font-display text-2xl font-bold text-slate-900">Cómo se usa</h2>
            <ol className="mt-4 space-y-3">
              {t.steps.map((s, i) => (
                <li key={s} className="flex gap-3">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-600 text-sm font-bold text-white">{i + 1}</span>
                  <span className="pt-0.5">{s}</span>
                </li>
              ))}
            </ol>
          </section>
          {t.body.map((b) => (
            <section key={b.h}>
              <h2 className="font-display text-2xl font-bold text-slate-900">{b.h}</h2>
              {b.p.map((p) => (
                <p key={p} className="mt-3 leading-relaxed">{p}</p>
              ))}
            </section>
          ))}
          <section>
            <h2 className="font-display text-2xl font-bold text-slate-900">Preguntas frecuentes</h2>
            <div className="mt-4 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
              {t.faqs.map((f) => (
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
          <section className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
            <h2 className="font-display text-xl font-bold text-slate-900">¿Cansado de rellenar Excel?</h2>
            <p className="mt-2">Con {BRAND.name} las facturas, los gastos y los impuestos se hacen solos desde el móvil.</p>
            <Link href="/registro" data-track={`Plantilla ${t.name} → registro`} className="mt-4 inline-block rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700">
              Pruébalo gratis
            </Link>
          </section>
          <p className="text-xs text-slate-500">Plantillas orientativas. Para decisiones fiscales, consulta con tu gestoría.</p>
        </article>

        <aside aria-label="Otras plantillas" className="lg:sticky lg:top-24 lg:self-start">
          <h2 className="font-display text-lg font-bold text-slate-900">Otras plantillas gratis</h2>
          <ul className="mt-3 space-y-2">
            {others.map((o) => (
              <li key={o.slug}>
                <Link href={`${TEMPLATES_PATH}/${o.slug}`} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 transition-shadow hover:shadow-md">
                  <span aria-hidden="true" className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${o.color} text-white`}>{o.emoji}</span>
                  <span className="text-sm font-semibold text-slate-800">{o.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
