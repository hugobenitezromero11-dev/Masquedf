import { Title3D } from "@/components/motion/title-3d";
import type { Metadata } from "next";
import Link from "next/link";
import { FREE_TOOLS_PATH } from "@/lib/free-tools";
import { fmtEur, fmtInt } from "@/lib/cuota-pages";
import { SALARIO_AMOUNTS, SALARIO_PATH, salarioCase, salarioSlug } from "@/lib/salario-pages";
import { CUOTA_YEAR } from "@/lib/tools/autonomos";

export const metadata: Metadata = {
  title: `Salario neto ${CUOTA_YEAR}: de bruto a neto, tabla de 15.000 € a 100.000 €`,
  description: `Cuánto es en neto tu sueldo bruto en ${CUOTA_YEAR}: neto al mes en 12 y 14 pagas, IRPF, Seguridad Social y cuánto tendrías que facturar como autónomo.`,
  alternates: { canonical: SALARIO_PATH },
};

export default function SalarioIndexPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 pb-20 pt-8">
      <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand-600">Nómina · {CUOTA_YEAR}</p>
      <Title3D as="h1" className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">Salario neto: de bruto a neto</Title3D>
      <p className="mt-4 text-lg text-slate-600">
        Lo que te queda de tu sueldo bruto anual después de la Seguridad Social y el IRPF, y lo que tendrías que facturar si te hicieras autónomo. Pulsa tu sueldo para ver el desglose.
      </p>
      <div className="mt-8 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[620px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3">Bruto al año</th>
              <th className="px-4 py-3 text-right">Neto/mes (12)</th>
              <th className="px-4 py-3 text-right">Neto/mes (14)</th>
              <th className="px-4 py-3 text-right">Neto al año</th>
              <th className="px-4 py-3 text-right">Como autónomo, facturar</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {SALARIO_AMOUNTS.map((n) => {
              const s = salarioCase(n);
              return (
                <tr key={n} className="hover:bg-brand-50/50">
                  <td className="px-4 py-3">
                    <Link href={`${SALARIO_PATH}/${salarioSlug(n)}`} className="font-semibold text-brand-700 hover:underline">
                      {fmtInt(n)} €
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">{fmtEur(s.mes12, 0)}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{fmtEur(s.mes14, 0)}</td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums text-emerald-700">{fmtEur(s.n.neto, 0)}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{fmtEur(s.igual.ingresos, 0)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-6 text-slate-700">
        ¿Te planteas hacerte autónomo? Compara con tus cifras en el{" "}
        <Link href={`${FREE_TOOLS_PATH}/autonomo-o-asalariado`} className="font-semibold text-brand-700 hover:underline">
          simulador autónomo o asalariado
        </Link>
        .
      </p>
      <p className="mt-3 text-xs text-slate-500">
        Estimación orientativa para un contrato indefinido, sin hijos ni deducciones autonómicas, con la escala general media de IRPF. Tu nómina real puede variar según tu comunidad y situación.
      </p>
    </div>
  );
}
