import { Title3D } from "@/components/motion/title-3d";
import type { Metadata } from "next";
import Link from "next/link";
import { appUrl } from "@/lib/env";
import { GUIDES, GUIDES_PATH } from "@/lib/guides";
import { JsonLd } from "@/components/free-tools/json-ld";

const TITLE = "Guías para autónomos: impuestos, facturas y trámites";
const DESCRIPTION = "Guías claras y actualizadas para autónomos: Verifactu, gastos deducibles, modelo 303, la Renta, el IGIC de Canarias, la retención de IRPF y más.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: GUIDES_PATH },
  openGraph: { title: TITLE, description: DESCRIPTION, url: GUIDES_PATH, type: "website" },
};

export default function GuidesPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 pb-20 pt-10">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          itemListElement: GUIDES.map((g, i) => ({ "@type": "ListItem", position: i + 1, name: g.title, url: `${appUrl()}${GUIDES_PATH}/${g.slug}` })),
        }}
      />
      <p className="text-sm font-semibold uppercase tracking-wider text-brand-600">Guías</p>
      <h1 className="mt-2 font-display text-4xl font-bold text-brand-950 leading-[1.1]"><Title3D text="Guías para autónomos" /></h1>
      <p className="mt-3 max-w-2xl text-lg text-slate-600">
        Impuestos, facturas y trámites explicados sin tecnicismos. Con calculadoras gratis para pasar de la teoría a los números.
      </p>
      <Link
        href="/calendario-fiscal-2027"
        className="mt-8 flex items-center gap-4 rounded-3xl bg-gradient-to-r from-brand-600 to-fuchsia-600 p-5 text-white shadow-lg shadow-fuchsia-500/25 transition-transform hover:-translate-y-0.5"
      >
        <span aria-hidden="true" className="text-4xl">📅</span>
        <span>
          <span className="block font-display text-lg font-bold">Calendario fiscal del autónomo 2027 →</span>
          <span className="block text-sm text-white/85">Todos los plazos del año. El 303 del 4T de 2026 termina el 1 de febrero.</span>
        </span>
      </Link>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {GUIDES.map((g) => (
          <li key={g.slug}>
            <Link href={`${GUIDES_PATH}/${g.slug}`} className="group flex h-full gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
              <span aria-hidden="true" className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-50 to-fuchsia-50 text-2xl ring-1 ring-brand-100">{g.emoji}</span>
              <span>
                <span className="block font-semibold text-slate-900 group-hover:text-brand-700">{g.title}</span>
                <span className="mt-1 block text-sm text-slate-600">{g.description}</span>
                <span className="mt-2 block text-xs text-slate-400">{g.minutes} min de lectura</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-10 text-sm text-slate-600">
        ¿Prefieres hacer números? Prueba nuestras <Link href="/herramientas-gratis" className="font-semibold text-brand-700 underline">herramientas gratis para autónomos</Link>.
      </p>
    </div>
  );
}
