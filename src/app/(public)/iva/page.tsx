import { Title3D } from "@/components/motion/title-3d";
import type { Metadata } from "next";
import Link from "next/link";
import { PROFESSION_GROUPS, PROFESSIONS } from "@/lib/invoice-professions";
import { IVA_PATH } from "@/lib/iva-pages";

export const metadata: Metadata = {
  title: "¿Qué IVA cobra cada profesión? Tabla para autónomos",
  description: "El IVA que aplica cada autónomo según su profesión: 21 %, exento o con excepciones. Psicólogos, fisioterapeutas, profesores, fontaneros, diseñadores y más.",
  alternates: { canonical: IVA_PATH },
};

export default function IvaIndexPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 pb-20 pt-8">
      <p className="text-base font-bold text-brand-600">IVA para autónomos</p>
      <h1 className="mt-3 font-display text-4xl font-bold text-brand-950 sm:text-5xl leading-[1.1]"><Title3D text="¿Qué IVA cobra cada profesión?" /></h1>
      <p className="mt-4 text-lg text-slate-600">Busca tu profesión para ver qué IVA pones en tus facturas, las excepciones y un ejemplo con el cálculo.</p>
      {PROFESSION_GROUPS.map((g) => (
        <section key={g.id} className="mt-10">
          <h2 className="font-display text-xl font-bold text-slate-900">{g.label}</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {PROFESSIONS.filter((p) => p.group === g.id).map((p) => (
              <li key={p.slug}>
                <Link href={`${IVA_PATH}/${p.slug}`} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-300">
                  <span className="font-semibold capitalize text-slate-800">
                    <span aria-hidden="true">{p.emoji} </span>
                    {p.plural}
                  </span>
                  <span className={`rounded-full px-2.5 py-0.5 text-sm font-bold ${p.vat === 0 ? "bg-emerald-50 text-emerald-700" : "bg-brand-50 text-brand-700"}`}>
                    {p.vat === 0 ? "Exento" : `${p.vat} %`}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
