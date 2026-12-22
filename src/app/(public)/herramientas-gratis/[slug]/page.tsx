import { Title3D } from "@/components/motion/title-3d";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatPlanPrice, getPlanPrice } from "@/lib/billing/price";
import { BRAND } from "@/lib/brand";
import { appUrl, signupsOpen } from "@/lib/env";
import { EMBED_PATH, EMBEDDABLE, FREE_TOOLS, FREE_TOOLS_PATH, freeTool } from "@/lib/free-tools";
import { EmbedCode } from "@/components/free-tools/embed-code";
import { JsonLd } from "@/components/free-tools/json-ld";
import { ShareButtons } from "@/components/free-tools/share-buttons";
import { ToolWidget } from "@/components/free-tools/tool-widget";
import { Upsell } from "@/components/free-tools/upsell";
import { UsageNudge } from "@/components/free-tools/usage-nudge";

export function generateStaticParams() {
  return FREE_TOOLS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/herramientas-gratis/[slug]">): Promise<Metadata> {
  const tool = freeTool((await params).slug);
  if (!tool) return {};
  const path = `${FREE_TOOLS_PATH}/${tool.slug}`;
  return {
    title: tool.metaTitle,
    description: tool.description,
    alternates: { canonical: path },
    openGraph: { title: tool.metaTitle, description: tool.description, url: path, type: "website" },
    twitter: { card: "summary_large_image", title: tool.metaTitle, description: tool.description },
  };
}

export default async function FreeToolPage({ params }: PageProps<"/herramientas-gratis/[slug]">) {
  const tool = freeTool((await params).slug);
  if (!tool) notFound();
  const price = await getPlanPrice();
  const priceLabel = price ? formatPlanPrice(price) : "4,99 €/mes";
  const url = `${appUrl()}${FREE_TOOLS_PATH}/${tool.slug}`;
  const related = tool.related.map((s) => freeTool(s)).filter((t) => t !== undefined);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: tool.h1,
        url,
        description: tool.description,
        applicationCategory: tool.category,
        operatingSystem: "Cualquiera (navegador web)",
        inLanguage: "es-ES",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
        publisher: { "@type": "Organization", name: BRAND.name, url: appUrl() },
      },
      {
        "@type": "FAQPage",
        mainEntity: tool.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Inicio", item: appUrl() },
          { "@type": "ListItem", position: 2, name: "Herramientas gratis", item: `${appUrl()}${FREE_TOOLS_PATH}` },
          { "@type": "ListItem", position: 3, name: tool.name, item: url },
        ],
      },
    ],
  };

  return (
    <div className={`mx-auto px-4 pb-20 pt-8 ${tool.slug === "generador-facturas" ? "max-w-7xl" : "max-w-5xl"}`}>
      <JsonLd data={jsonLd} />
      <nav aria-label="Migas de pan" className="text-sm text-slate-500">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li><Link href="/" className="hover:text-slate-900">Inicio</Link></li>
          <li aria-hidden="true">›</li>
          <li><Link href={FREE_TOOLS_PATH} className="hover:text-slate-900">Herramientas gratis</Link></li>
          <li aria-hidden="true">›</li>
          <li aria-current="page" className="font-medium text-slate-700">{tool.name}</li>
        </ol>
      </nav>

      <header className="mt-6 flex items-start gap-4">
        <span aria-hidden="true" className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${tool.color} text-2xl text-white shadow-lg`}>
          {tool.emoji}
        </span>
        <div>
          <h1 className="font-display text-3xl font-bold text-brand-950 sm:text-4xl leading-[1.1]"><Title3D text={tool.h1} /></h1>
          <p className="mt-2 text-lg text-slate-600">{tool.lead}</p>
          <ul className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
            <li className="rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-700">✓ Gratis</li>
            <li className="rounded-full bg-sky-50 px-2.5 py-1 text-sky-700">✓ Sin registro</li>
            <li className="rounded-full bg-violet-50 px-2.5 py-1 text-violet-700">✓ Funciona en el móvil</li>
          </ul>
        </div>
      </header>

      <section aria-label={tool.name} className="mt-8">
        {tool.slug === "generador-facturas" ? (
          <ToolWidget slug={tool.slug} />
        ) : (
          <UsageNudge slug={tool.slug} name={tool.name} open={signupsOpen()}>
            <ToolWidget slug={tool.slug} />
          </UsageNudge>
        )}
      </section>

      {tool.slug === "generador-facturas" && (
        <p className="mt-5 text-sm text-slate-600">
          📋 ¿Quieres un modelo para tu profesión, con el IVA y la retención ya puestos?{" "}
          <Link href="/modelo-factura" className="font-semibold text-brand-700 underline">Modelos de factura por profesión</Link>
        </p>
      )}

      <div className="mt-5">
        <ShareButtons url={url} title={tool.h1} />
      </div>

      {EMBEDDABLE[tool.slug] && (
        <div className="mt-6">
          <EmbedCode src={`${appUrl()}${EMBED_PATH}/${tool.slug}`} title={`${tool.name} · Masquedf`} height={EMBEDDABLE[tool.slug]!} />
        </div>
      )}

      <div className="mt-10">
        <Upsell open={signupsOpen()} priceLabel={priceLabel} from={tool.name} />
      </div>

      <div className="mt-14 grid gap-10 lg:grid-cols-[1fr_20rem]">
        <article className="min-w-0 space-y-8 text-slate-700">
          <section>
            <h2 className="font-display text-2xl font-bold text-slate-900">Cómo se usa</h2>
            <ol className="mt-4 space-y-3">
              {tool.steps.map((s, i) => (
                <li key={s} className="flex gap-3">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-600 text-sm font-bold text-white">{i + 1}</span>
                  <span className="pt-0.5">{s}</span>
                </li>
              ))}
            </ol>
          </section>
          {tool.body.map((b) => (
            <section key={b.h}>
              <h2 className="font-display text-2xl font-bold text-slate-900">{b.h}</h2>
              {b.p.map((p) => (
                <p key={p} className="mt-3 leading-relaxed">{p}</p>
              ))}
            </section>
          ))}
          {tool.examples && (
            <section>
              <h2 className="font-display text-2xl font-bold text-slate-900">{tool.examples.h}</h2>
              {tool.examples.intro && <p className="mt-3 leading-relaxed">{tool.examples.intro}</p>}
              <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                <table className="w-full min-w-[32rem] text-left text-sm">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      {tool.examples.head.map((h) => (
                        <th key={h} scope="col" className="px-4 py-3 font-semibold">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {tool.examples.rows.map((row) => (
                      <tr key={row.join("|")}>
                        {row.map((c, i) => (
                          <td key={i} className={`px-4 py-2.5 tabular-nums ${i === 0 ? "font-semibold text-slate-900" : ""} ${i === row.length - 1 ? "font-semibold text-emerald-700" : ""}`}>{c}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {tool.examples.note && <p className="mt-2 text-xs text-slate-500">{tool.examples.note}</p>}
            </section>
          )}
          <section>
            <h2 className="font-display text-2xl font-bold text-slate-900">Preguntas frecuentes</h2>
            <div className="mt-4 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
              {tool.faqs.map((f) => (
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
          {tool.links && tool.links.length > 0 && (
            <section>
              <h2 className="font-display text-2xl font-bold text-slate-900">Te puede interesar</h2>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {tool.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 transition-shadow hover:shadow-md">
                      {l.label}
                      <span aria-hidden="true" className="text-brand-600">→</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <p className="text-xs text-slate-500">Resultados orientativos. Para decisiones fiscales o financieras, consulta con un profesional.</p>
        </article>

        <aside aria-label="Otras herramientas gratis" className="lg:sticky lg:top-24 lg:self-start">
          <h2 className="font-display text-lg font-bold text-slate-900">Otras herramientas gratis</h2>
          <ul className="mt-3 space-y-2">
            {related.map((r) => (
              <li key={r.slug}>
                <Link href={`${FREE_TOOLS_PATH}/${r.slug}`} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 transition-shadow hover:shadow-md">
                  <span aria-hidden="true" className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${r.color} text-white`}>{r.emoji}</span>
                  <span className="text-sm font-semibold text-slate-800">{r.name}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href={FREE_TOOLS_PATH} className="mt-3 inline-block text-sm font-semibold text-brand-700 hover:underline">
            Ver todas →
          </Link>
        </aside>
      </div>
    </div>
  );
}
