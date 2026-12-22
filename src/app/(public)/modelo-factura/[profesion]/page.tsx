import { Title3D } from "@/components/motion/title-3d";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BRAND } from "@/lib/brand";
import { formatPlanPrice, getPlanPrice } from "@/lib/billing/price";
import { appUrl, signupsOpen } from "@/lib/env";
import { PROFESSIONS, PROFESSIONS_PATH, profession } from "@/lib/invoice-professions";
import { CITIES, cityPagePath, hasCityPages } from "@/lib/cities";
import { InvoiceGenerator } from "@/components/free-tools/invoice-generator";
import { JsonLd } from "@/components/free-tools/json-ld";
import { ShareButtons } from "@/components/free-tools/share-buttons";
import { Upsell } from "@/components/free-tools/upsell";

export function generateStaticParams() {
  return PROFESSIONS.map((p) => ({ profesion: p.slug }));
}

const titleOf = (plural: string) => `Modelo de factura para ${plural}`;

export async function generateMetadata({ params }: PageProps<"/modelo-factura/[profesion]">): Promise<Metadata> {
  const p = profession((await params).profesion);
  if (!p) return {};
  const title = `${titleOf(p.plural)} (gratis, en PDF)`;
  const description = `Modelo de factura gratis para ${p.plural}: ${p.vat ? `IVA ${p.vat} %` : "exenta de IVA"}${p.irpf ? `, retención del ${p.irpf} %` : ""} y ejemplo listo para rellenar. Descárgala en PDF sin registrarte.`;
  const path = `${PROFESSIONS_PATH}/${p.slug}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function ProfessionPage({ params }: PageProps<"/modelo-factura/[profesion]">) {
  const p = profession((await params).profesion);
  if (!p) notFound();
  const price = await getPlanPrice();
  const url = `${appUrl()}${PROFESSIONS_PATH}/${p.slug}`;
  const title = titleOf(p.plural);
  // Primero las de su mismo grupo; así cada página enlaza a sus vecinas y ninguna se queda sin enlaces.
  const i = PROFESSIONS.indexOf(p);
  const ring = [...PROFESSIONS.slice(i + 1), ...PROFESSIONS.slice(0, i)];
  const others = [...ring.filter((o) => o.group === p.group), ...ring.filter((o) => o.group !== p.group)].slice(0, 6);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebApplication",
              name: title,
              url,
              applicationCategory: "BusinessApplication",
              operatingSystem: "Cualquiera (navegador web)",
              inLanguage: "es-ES",
              isAccessibleForFree: true,
              offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
              publisher: { "@type": "Organization", name: BRAND.name, url: appUrl() },
            },
            { "@type": "FAQPage", mainEntity: p.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Inicio", item: appUrl() },
                { "@type": "ListItem", position: 2, name: "Modelos de factura", item: `${appUrl()}${PROFESSIONS_PATH}` },
                { "@type": "ListItem", position: 3, name: title, item: url },
              ],
            },
          ],
        }}
      />
      <nav aria-label="Migas de pan" className="text-sm text-slate-500">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li><Link href="/" className="hover:text-slate-900">Inicio</Link></li>
          <li aria-hidden="true">›</li>
          <li><Link href={PROFESSIONS_PATH} className="hover:text-slate-900">Modelos de factura</Link></li>
        </ol>
      </nav>

      <header className="mt-6 flex items-start gap-4">
        <span aria-hidden="true" className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-fuchsia-500 to-pink-400 text-2xl shadow-lg">{p.emoji}</span>
        <div>
          <h1 className="font-display text-3xl font-bold text-brand-950 sm:text-4xl leading-[1.1]"><Title3D text={title} /></h1>
          <p className="mt-2 text-lg text-slate-600">{p.intro}</p>
          <ul className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
            <li className="rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-700">✓ Gratis y sin registro</li>
            <li className="rounded-full bg-sky-50 px-2.5 py-1 text-sky-700">{p.vat ? `IVA ${p.vat} %` : "Exenta de IVA"}</li>
            <li className="rounded-full bg-violet-50 px-2.5 py-1 text-violet-700">{p.irpf ? `Retención ${p.irpf} %` : "Sin retención"}</li>
          </ul>
        </div>
      </header>

      <section aria-label="Generador de facturas" className="mt-8">
        <InvoiceGenerator preset={{ key: p.slug, vat: p.vat, irpf: p.irpf, lines: p.lines, notes: p.notes }} />
      </section>

      <div className="mt-5">
        <ShareButtons url={url} title={title} />
      </div>

      <div className="mt-14 grid gap-10 lg:grid-cols-[1fr_20rem]">
        <article className="min-w-0 space-y-8 text-slate-700">
          <section>
            <h2 className="font-display text-2xl font-bold text-slate-900">Qué tener en cuenta al facturar</h2>
            <ul className="mt-4 space-y-3">
              {p.tips.map((t) => (
                <li key={t} className="flex gap-2.5 leading-relaxed">
                  <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="font-display text-2xl font-bold text-slate-900">Qué debe llevar tu factura</h2>
            <p className="mt-3 leading-relaxed">
              Número correlativo, fecha, tus datos y los de tu cliente (nombre, NIF y dirección), la descripción del servicio, la base imponible, el tipo y la cuota de IVA (o la mención de la exención) y, si corresponde, la retención de IRPF. El generador ya lo incluye todo.
            </p>
          </section>
          <section>
            <h2 className="font-display text-2xl font-bold text-slate-900">Preguntas frecuentes</h2>
            <div className="mt-4 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
              {p.faqs.map((f) => (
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
          {hasCityPages(p.slug) && (
            <section>
              <h2 className="font-display text-2xl font-bold text-slate-900">Factura para {p.plural} en tu ciudad</h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {CITIES.map((c) => (
                  <li key={c.slug}>
                    <Link href={cityPagePath(p.slug, c.slug)} className="inline-flex rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-brand-300 hover:text-brand-800">
                      📍 {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <p className="text-sm text-slate-600">
            Te puede interesar:{" "}
            <Link href="/guias/retencion-irpf-facturas" className="font-semibold text-brand-700 underline">retención de IRPF, ¿15 % o 7 %?</Link>
            {" · "}
            <Link href="/guias/factura-rectificativa" className="font-semibold text-brand-700 underline">cómo hacer una factura rectificativa</Link>
            {" · "}
            <Link href="/guias/igic-autonomos-canarias" className="font-semibold text-brand-700 underline">facturar con IGIC en Canarias</Link>
          </p>
          <p className="text-xs text-slate-500">Información orientativa: comprueba tu caso con tu gestoría o en la Agencia Tributaria.</p>
        </article>
        <aside>
          <h2 className="font-display text-lg font-bold text-slate-900">Otras profesiones</h2>
          <ul className="mt-3 space-y-2">
            {others.map((o) => (
              <li key={o.slug}>
                <Link href={`${PROFESSIONS_PATH}/${o.slug}`} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm hover:shadow-md">
                  <span aria-hidden="true">{o.emoji}</span> Factura para {o.plural}
                </Link>
              </li>
            ))}
            <li><Link href={PROFESSIONS_PATH} className="text-sm font-semibold text-brand-700 underline">Ver todas</Link></li>
          </ul>
        </aside>
      </div>

      <div className="mt-12">
        <Upsell open={signupsOpen()} priceLabel={price ? formatPlanPrice(price) : "4,99 €/mes"} from={title} />
      </div>
    </div>
  );
}
