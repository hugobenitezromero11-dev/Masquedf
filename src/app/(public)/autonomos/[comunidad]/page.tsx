import { Title3D } from "@/components/motion/title-3d";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatPlanPrice, getPlanPrice } from "@/lib/billing/price";
import { signupsOpen } from "@/lib/env";
import { FREE_TOOLS_PATH } from "@/lib/free-tools";
import { CUOTA_PATH } from "@/lib/cuota-pages";
import { GUIDES_PATH } from "@/lib/guides";
import { IVA_PATH } from "@/lib/iva-pages";
import { REGIONS, REGIONS_PATH, region, regionFacts } from "@/lib/regions";
import { SUELDO_PATH } from "@/lib/sueldo-pages";
import { CITY_PROFESSIONS, cityPagePath, citiesIn } from "@/lib/cities";
import { Upsell } from "@/components/free-tools/upsell";

export function generateStaticParams() {
  return REGIONS.map((r) => ({ comunidad: r.slug }));
}

export async function generateMetadata({ params }: PageProps<"/autonomos/[comunidad]">): Promise<Metadata> {
  const r = region((await params).comunidad);
  if (!r) return {};
  const title = `Autónomos ${r.en}: impuestos, facturas y cuota`;
  const description = `Lo que tienes que saber si eres autónomo ${r.en}: qué impuesto cobras (${r.tax}), dónde presentas tus impuestos, ${r.foral === "pv" ? "TicketBAI" : "VERI*FACTU"} y la cuota de autónomos.`;
  const path = `${REGIONS_PATH}/${r.slug}`;
  return { title, description, alternates: { canonical: path }, openGraph: { title, description, url: path } };
}

export default async function RegionPage({ params }: PageProps<"/autonomos/[comunidad]">) {
  const r = region((await params).comunidad);
  if (!r) notFound();
  const facts = regionFacts(r);
  const price = await getPlanPrice();
  const links: [string, string][] = [
    [CUOTA_PATH, "Cuota de autónomos según lo que ganas"],
    [SUELDO_PATH, "Sueldo neto según lo que facturas"],
    [IVA_PATH, "Qué IVA cobra cada profesión"],
    [`${FREE_TOOLS_PATH}/calendario-fiscal-autonomos`, "Calendario fiscal del autónomo"],
    [`${GUIDES_PATH}/darse-de-alta-autonomo`, "Cómo darse de alta como autónomo"],
  ];
  if (r.tax === "IGIC") links.unshift([`${GUIDES_PATH}/igic-autonomos-canarias`, "Guía del IGIC para autónomos en Canarias"]);
  const showUpsell = r.foral !== "pv";
  const cities = citiesIn(r.slug);

  return (
    <div className="mx-auto max-w-3xl px-4 pb-20 pt-8">
      <nav aria-label="Migas de pan" className="text-sm text-slate-500">
        <Link href={REGIONS_PATH} className="hover:text-brand-700 hover:underline">
          Autónomos por comunidad
        </Link>{" "}
        › {r.name}
      </nav>
      <h1 className="mt-3 font-display text-3xl font-bold text-brand-950 sm:text-5xl leading-[1.1]"><Title3D text={`Autónomos ${r.en}`} /></h1>
      <p className="mt-4 text-lg text-slate-600">Impuestos, facturas y cuota: lo que cambia si tu actividad está {r.en} y lo que es igual en toda España.</p>

      <section aria-label="Resumen" className="aurora-dark mt-8 rounded-[1.75rem] p-6 sm:p-8">
        <dl className="grid gap-3 sm:grid-cols-3">
          {[
            ["Impuesto en tus facturas", r.tax],
            ["Hacienda", r.foral === "pv" ? "Foral (diputaciones)" : r.foral === "navarra" ? "Foral de Navarra" : "Agencia Tributaria"],
            ["Facturación", r.foral === "pv" ? "TicketBAI" : r.foral === "navarra" ? "Normativa foral" : "VERI*FACTU"],
          ].map(([k, v]) => (
            <div key={k} className="glass rounded-2xl p-4">
              <dt className="text-xs font-semibold uppercase tracking-wider text-white/50">{k}</dt>
              <dd className="mt-1 font-display text-xl font-bold">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-5 text-sm text-white/70">{r.provinces.length > 1 ? "Provincias" : "Zona"}: {r.provinces.join(", ")}.</p>
      </section>

      {facts.map((f) => (
        <section key={f.h} className="mt-10">
          <h2 className="font-display text-2xl font-bold text-slate-900">{f.h}</h2>
          <p className="mt-3 text-slate-700">{f.p}</p>
        </section>
      ))}

      <section className="mt-10">
        <h2 className="font-display text-2xl font-bold text-slate-900">Herramientas y guías gratis</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {links.map(([href, label]) => (
            <li key={href}>
              <Link href={href} className="block rounded-2xl border border-slate-200 bg-white px-4 py-3 font-semibold text-brand-700 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-300">
                {label} →
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {cities.map((c) => (
        <section key={c.slug} className="mt-10">
          <h2 className="font-display text-2xl font-bold text-slate-900">Modelos de factura en {c.name}</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {CITY_PROFESSIONS.map((p) => (
              <li key={p.slug}>
                <Link href={cityPagePath(p.slug, c.slug)} className="inline-flex rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-brand-300 hover:text-brand-800">
                  {p.emoji} {p.plural}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <p className="mt-8 text-xs text-slate-500">Información general. Ante un caso concreto, consulta con tu gestoría o con la administración tributaria de tu comunidad.</p>

      {showUpsell && (
        <div className="mt-10">
          <Upsell open={signupsOpen()} priceLabel={price ? formatPlanPrice(price) : "Consultar"} from={`region-${r.slug}`} />
        </div>
      )}

      <nav aria-label="Otras comunidades" className="mt-12">
        <h2 className="font-display text-lg font-bold text-slate-900">Otras comunidades</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {REGIONS.filter((x) => x.slug !== r.slug).map((x) => (
            <li key={x.slug}>
              <Link href={`${REGIONS_PATH}/${x.slug}`} className="inline-flex rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-brand-300 hover:text-brand-800">
                {x.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
