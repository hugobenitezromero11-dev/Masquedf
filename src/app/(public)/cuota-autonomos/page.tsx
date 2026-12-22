import { Title3D } from "@/components/motion/title-3d";
import type { Metadata } from "next";
import Link from "next/link";
import { FREE_TOOLS_PATH } from "@/lib/free-tools";
import { CUOTA_AMOUNTS, CUOTA_PATH, cuotaCase, cuotaSlug, fmtEur, fmtInt } from "@/lib/cuota-pages";
import { CUOTA_YEAR, TARIFA_PLANA_CENTS } from "@/lib/tools/autonomos";

export const metadata: Metadata = {
  title: `Cuota de autónomos ${CUOTA_YEAR}: cuánto pagas según lo que ganas (tabla)`,
  description: `Tabla de la cuota de autónomos ${CUOTA_YEAR} según lo que ganas al mes: de 600 € a 7.000 €, con tu tramo, la base mínima, la cuota mensual y lo que te queda limpio.`,
  alternates: { canonical: CUOTA_PATH },
};

export default function CuotaIndexPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 pb-20 pt-8">
      <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand-600">Seguridad Social · {CUOTA_YEAR}</p>
      <Title3D as="h1" className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">
        Cuota de autónomos {CUOTA_YEAR} según lo que ganas
      </Title3D>
      <p className="mt-4 text-lg text-slate-600">
        Busca lo que ganas al mes (ingresos menos gastos) y mira cuánto pagas de cuota, tu tramo y lo que te queda limpio. Si acabas de darte de alta, los primeros 12 meses
        pagas la tarifa plana de {fmtEur(TARIFA_PLANA_CENTS, 0)}.
      </p>
      <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3">Si ganas al mes</th>
              <th className="px-4 py-3">Tramo</th>
              <th className="px-4 py-3 text-right">Cuota/mes</th>
              <th className="hidden px-4 py-3 text-right sm:table-cell">Te queda/mes (aprox.)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {CUOTA_AMOUNTS.map((n) => {
              const c = cuotaCase(n);
              return (
                <tr key={n} className="hover:bg-brand-50/50">
                  <td className="px-4 py-3">
                    <Link href={`${CUOTA_PATH}/${cuotaSlug(n)}`} className="font-semibold text-brand-700 hover:underline">
                      {fmtInt(n)} €
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {c.tramo} · {c.tabla}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums">{fmtEur(c.cuota)}</td>
                  <td className="hidden px-4 py-3 text-right tabular-nums text-emerald-700 sm:table-cell">{fmtEur(c.netoMensual, 0)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-6 text-slate-700">
        ¿Otra cantidad? Usa la{" "}
        <Link href={`${FREE_TOOLS_PATH}/calculadora-cuota-autonomos`} className="font-semibold text-brand-700 hover:underline">
          calculadora de la cuota de autónomos
        </Link>
        .
      </p>
    </div>
  );
}
