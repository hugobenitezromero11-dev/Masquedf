import { Title3D } from "@/components/motion/title-3d";
import type { Metadata } from "next";
import Link from "next/link";
import { FREE_TOOLS_PATH } from "@/lib/free-tools";
import { fmtEur, fmtInt } from "@/lib/cuota-pages";
import { SUELDO_AMOUNTS, SUELDO_PATH, sueldoCase, sueldoSlug } from "@/lib/sueldo-pages";
import { CUOTA_YEAR } from "@/lib/tools/autonomos";

export const metadata: Metadata = {
  title: `Sueldo neto de autónomo ${CUOTA_YEAR}: cuánto te queda según lo que facturas`,
  description: `Tabla del sueldo neto de un autónomo en ${CUOTA_YEAR}: si facturas de 1.000 € a 10.000 € al mes, cuánto pagas de cuota e IRPF y cuánto te queda limpio.`,
  alternates: { canonical: SUELDO_PATH },
};

export default function SueldoIndexPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 pb-20 pt-8">
      <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand-600">Autónomos · {CUOTA_YEAR}</p>
      <Title3D as="h1" className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">Sueldo neto de autónomo según lo que facturas</Title3D>
      <p className="mt-4 text-lg text-slate-600">Facturación mensual sin IVA, con un 10 % de gastos. Pulsa en tu cantidad para ver el desglose y compararlo con más o menos gastos.</p>
      <div className="mt-8 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[520px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3">Si facturas al mes</th>
              <th className="px-4 py-3 text-right">Cuota/mes</th>
              <th className="px-4 py-3 text-right">IRPF/año</th>
              <th className="px-4 py-3 text-right">Te queda/mes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {SUELDO_AMOUNTS.map((n) => {
              const s = sueldoCase(n, 10);
              return (
                <tr key={n} className="hover:bg-brand-50/50">
                  <td className="px-4 py-3">
                    <Link href={`${SUELDO_PATH}/${sueldoSlug(n)}`} className="font-semibold text-brand-700 hover:underline">
                      {fmtInt(n)} €
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">{fmtEur(s.cuota)}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{fmtEur(s.irpf, 0)}</td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums text-emerald-700">{fmtEur(s.netoMensual, 0)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-6 text-slate-700">
        ¿Otra cantidad u otros gastos? Usa la{" "}
        <Link href={`${FREE_TOOLS_PATH}/calculadora-sueldo-neto-autonomo`} className="font-semibold text-brand-700 hover:underline">
          calculadora de sueldo neto de autónomo
        </Link>
        .
      </p>
      <p className="mt-3 text-slate-700">
        📊 ¿Cuánto se va en cuota e IRPF y cuánto hay que facturar para ganar un sueldo? Míralo en el{" "}
        <Link href="/estudios/sueldo-neto-autonomos-2027" className="font-semibold text-brand-700 hover:underline">
          estudio de lo que le queda a un autónomo en 2027
        </Link>
        .
      </p>
    </div>
  );
}
