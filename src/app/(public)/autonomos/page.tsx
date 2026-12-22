import { Title3D } from "@/components/motion/title-3d";
import type { Metadata } from "next";
import Link from "next/link";
import { REGIONS, REGIONS_PATH } from "@/lib/regions";

export const metadata: Metadata = {
  title: "Autónomos por comunidad autónoma: impuestos y facturación",
  description: "Qué impuesto cobras (IVA, IGIC o IPSI), dónde presentas tus impuestos y si te toca VERI*FACTU o TicketBAI, según tu comunidad autónoma.",
  alternates: { canonical: REGIONS_PATH },
};

export default function RegionsIndexPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 pb-20 pt-8">
      <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand-600">Autónomos en España</p>
      <Title3D as="h1" className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">Autónomos por comunidad autónoma</Title3D>
      <p className="mt-4 text-lg text-slate-600">Elige tu comunidad para ver qué impuesto cobras, dónde lo presentas y qué sistema de facturación te toca.</p>
      <div className="mt-8 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[520px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3">Comunidad</th>
              <th className="px-4 py-3">Impuesto</th>
              <th className="px-4 py-3">Hacienda</th>
              <th className="px-4 py-3">Facturación</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {REGIONS.map((r) => (
              <tr key={r.slug} className="hover:bg-brand-50/50">
                <td className="px-4 py-3">
                  <Link href={`${REGIONS_PATH}/${r.slug}`} className="font-semibold text-brand-700 hover:underline">
                    {r.name}
                  </Link>
                </td>
                <td className="px-4 py-3">{r.tax}</td>
                <td className="px-4 py-3">{r.foral ? "Foral" : "Agencia Tributaria"}</td>
                <td className="px-4 py-3">{r.foral === "pv" ? "TicketBAI" : r.foral === "navarra" ? "Normativa foral" : "VERI*FACTU"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
