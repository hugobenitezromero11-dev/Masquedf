import { Title3D } from "@/components/motion/title-3d";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BRAND } from "@/lib/brand";
import { formatPlanPrice, getPlanPrice } from "@/lib/billing/price";
import { CITIES, CITY_PROFESSIONS, city, cityFacts, cityPagePath, cityRegion, hasCityPages } from "@/lib/cities";
import { appUrl, signupsOpen } from "@/lib/env";
import { IVA_PATH } from "@/lib/iva-pages";
import { PROFESSIONS_PATH, profession } from "@/lib/invoice-professions";
import { REGIONS_PATH } from "@/lib/regions";
import { InvoiceGenerator } from "@/components/free-tools/invoice-generator";
import { JsonLd } from "@/components/free-tools/json-ld";
import { ShareButtons } from "@/components/free-tools/share-buttons";
import { Upsell } from "@/components/free-tools/upsell";

export const dynamicParams = false;

export function generateStaticParams() {
  return CITY_PROFESSIONS.flatMap((p) => CITIES.map((c) => ({ profesion: p.slug, ciudad: c.slug })));
}

async function load(params: PageProps<"/modelo-factura/[profesion]/[ciudad]">["params"]) {
  const { profesion, ciudad } = await params;
  const p = profession(profesion);
  const c = city(ciudad);
  if (!p || !c || !hasCityPages(p.slug)) return null;
  return { p, c };
}

const titleOf = (plural: string, cityName: string) => `Modelo de factura para ${plural} en ${cityName}`;

export async function generateMetadata({ params }: PageProps<"/modelo-factura/[profesion]/[ciudad]">): Promise<Metadata> {
  const x = await load(params);
  if (!x) return {};
  const { p, c } = x;
  const title = `${titleOf(p.plural, c.name)} (gratis, PDF)`;
  const description = `Factura gratis para ${p.plural} en ${c.name}: ${p.vat ? `IVA ${p.vat} %` : "exenta de IVA"}${p.irpf ? `, retención del ${p.irpf} %` : ""}, dónde presentar los impuestos y VERI*FACTU. Rellénala y descárgala en PDF sin registrarte.`;
  const path = cityPagePath(p.slug, c.slug);
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, type: "website" },
    twitter: { card: "summary", title, description },
  };
}

export default async function CityProfessionPage({ params }: PageProps<"/modelo-factura/[profesion]/[ciudad]">) {
  const x = await load(params);
  if (!x) notFound();
  const { p, c } = x;
  const r = cityRegion(c);
  const price = await getPlanPrice();
  const path = cityPagePath(p.slug, c.slug);
  const url = `${appUrl()}${path}`;
  const title = titleOf(p.plural, c.name);
  const facts = cityFacts(p, c);
  const faqs = [
    {
      q: `¿Qué IVA llevan las facturas de ${p.plural} en ${c.name}?`,
      a: p.vat
        ? `El ${p.vat} % en el caso habitual, el mismo que en el resto de la península y Baleares. Hay casos con otro tipo: los explicamos en la página del IVA para ${p.plural}.`
        : `Su actividad habitual está exenta de IVA, igual que en el resto del territorio con IVA. La factura debe indicar el artículo de la exención.`,
    },
    {
      q: `¿Tengo que usar VERI*FACTU si trabajo en ${c.name}?`,
      a: `Sí: ${c.name} está en territorio común, donde se aplica VERI*FACTU. Solo en el País Vasco (TicketBAI) y en Navarra hay sistemas forales distintos.`,
    },
    ...p.faqs,
  ];
  const sameCity = CITY_PROFESSIONS.filter((o) => o.slug !== p.slug);
  const otherCities = CITIES.filter((o) => o.slug !== c.slug);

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
              areaServed: { "@type": "City", name: c.name },
              offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
              publisher: { "@type": "Organization", name: BRAND.name, url: appUrl() },
            },
            { "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Inicio", item: appUrl() },
                { "@type": "ListItem", position: 2, name: "Modelos de factura", item: `${appUrl()}${PROFESSIONS_PATH}` },
                { "@type": "ListItem", position: 3, name: `Factura para ${p.plural}`, item: `${appUrl()}${PROFESSIONS_PATH}/${p.slug}` },
                { "@type": "ListItem", position: 4, name: c.name, item: url },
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
          <li aria-hidden="true">›</li>
          <li><Link href={`${PROFESSIONS_PATH}/${p.slug}`} className="hover:text-slate-900">Factura para {p.plural}</Link></li>
          <li aria-hidden="true">›</li>
          <li className="text-slate-700">{c.name}</li>
        </ol>
      </nav>

      <header className="mt-6 flex items-start gap-4">
        <span aria-hidden="true" className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-fuchsia-500 to-pink-400 text-2xl shadow-lg">{p.emoji}</span>
        <div>
          <h1 className="font-display text-3xl font-bold text-brand-950 sm:text-4xl leading-[1.1]"><Title3D text={title} /></h1>
          <p className="mt-2 text-lg text-slate-600">
            Si trabajas en {c.name}{c.province !== c.name ? ` (${c.province})` : ""}, rellena esta factura con tus datos y descárgala en PDF. Ya lleva el IVA y la retención que se aplican {r.en}, y debajo te contamos dónde presentar los impuestos.
          </p>
          <ul className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
            <li className="rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-700">✓ Gratis y sin registro</li>
            <li className="rounded-full bg-sky-50 px-2.5 py-1 text-sky-700">{p.vat ? `IVA ${p.vat} %` : "Exenta de IVA"}</li>
            <li className="rounded-full bg-violet-50 px-2.5 py-1 text-violet-700">{p.irpf ? `Retención ${p.irpf} %` : "Sin retención"}</li>
            <li className="rounded-full bg-amber-50 px-2.5 py-1 text-amber-700">📍 {c.name}</li>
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
          {facts.map((f) => (
            <section key={f.h}>
              <h2 className="font-display text-2xl font-bold text-slate-900">{f.h}</h2>
              <p className="mt-3 leading-relaxed">{f.p}</p>
            </section>
          ))}
          <section>
            <h2 className="font-display text-2xl font-bold text-slate-900">Consejos para {p.plural}</h2>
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
            <h2 className="font-display text-2xl font-bold text-slate-900">Preguntas frecuentes</h2>
            <div className="mt-4 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
              {faqs.map((f) => (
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
          <p className="text-sm text-slate-600">
            Más información:{" "}
            <Link href={`${IVA_PATH}/${p.slug}`} className="font-semibold text-brand-700 underline">IVA para {p.plural}</Link>
            {" · "}
            <Link href={`${REGIONS_PATH}/${r.slug}`} className="font-semibold text-brand-700 underline">autónomos {r.en}</Link>
            {" · "}
            <Link href="/verifactu" className="font-semibold text-brand-700 underline">qué es VERI*FACTU</Link>
          </p>
          <p className="text-xs text-slate-500">Información orientativa: comprueba tu caso con tu gestoría o en la Agencia Tributaria.</p>
        </article>
        <aside className="space-y-8">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">Otras profesiones en {c.name}</h2>
            <ul className="mt-3 space-y-2">
              {sameCity.slice(0, 8).map((o) => (
                <li key={o.slug}>
                  <Link href={cityPagePath(o.slug, c.slug)} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm hover:shadow-md">
                    <span aria-hidden="true">{o.emoji}</span> Factura para {o.plural}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">Factura para {p.plural} en otras ciudades</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {otherCities.map((o) => (
                <li key={o.slug}>
                  <Link href={cityPagePath(p.slug, o.slug)} className="inline-flex rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-brand-300 hover:text-brand-800">
                    {o.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      <div className="mt-12">
        <Upsell open={signupsOpen()} priceLabel={price ? formatPlanPrice(price) : "4,99 €/mes"} from={`${p.slug}-${c.slug}`} />
      </div>
    </div>
  );
}
