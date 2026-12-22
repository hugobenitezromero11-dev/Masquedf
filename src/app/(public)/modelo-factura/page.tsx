import { Title3D } from "@/components/motion/title-3d";
import type { Metadata } from "next";
import Link from "next/link";
import { appUrl } from "@/lib/env";
import { PROFESSION_GROUPS, PROFESSIONS, PROFESSIONS_PATH } from "@/lib/invoice-professions";
import { JsonLd } from "@/components/free-tools/json-ld";

const TITLE = "Modelos de factura por profesión: gratis y en PDF";
const DESCRIPTION =
  `${PROFESSIONS.length} modelos de factura gratis: diseñadores, peluqueros, entrenadores personales, reformas, psicólogos, fontaneros, abogados y más, con el IVA y la retención de cada profesión.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PROFESSIONS_PATH },
  openGraph: { title: TITLE, description: DESCRIPTION, url: PROFESSIONS_PATH, type: "website" },
};

export default function ProfessionsPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 pb-20 pt-10">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          itemListElement: PROFESSIONS.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: `Modelo de factura para ${p.plural}`, url: `${appUrl()}${PROFESSIONS_PATH}/${p.slug}` })),
        }}
      />
      <p className="text-sm font-semibold uppercase tracking-wider text-brand-600">Gratis · sin registro</p>
      <h1 className="mt-2 font-display text-4xl font-bold text-brand-950 leading-[1.1]"><Title3D text="Modelos de factura por profesión" /></h1>
      <p className="mt-3 max-w-2xl text-lg text-slate-600">
        Elige tu profesión y tendrás la factura lista con el IVA, la retención y la mención legal que te corresponden. Rellena tus datos y descárgala en PDF.
      </p>
      {PROFESSION_GROUPS.map((g) => (
        <section key={g.id} className="mt-10">
          <h2 className="font-display text-xl font-bold text-slate-900">{g.label}</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {PROFESSIONS.filter((p) => p.group === g.id).map((p) => (
              <li key={p.slug}>
                <Link href={`${PROFESSIONS_PATH}/${p.slug}`} className="group flex h-full items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                  <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-fuchsia-50 to-brand-50 text-2xl ring-1 ring-brand-100">{p.emoji}</span>
                  <span>
                    <span className="block text-sm text-slate-500">Factura para</span>
                    <span className="block font-semibold text-slate-900 group-hover:text-brand-700">{p.plural}</span>
                    <span className="block text-xs text-slate-500">{p.vat ? `IVA ${p.vat} %` : "Exenta de IVA"}{p.irpf ? ` · IRPF ${p.irpf} %` : ""}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <p className="mt-10 text-sm text-slate-600">
        ¿No está tu profesión? Usa el <Link href="/herramientas-gratis/generador-facturas" className="font-semibold text-brand-700 underline">generador de facturas gratis</Link> y elige tú el IVA y la retención.
      </p>
    </div>
  );
}
