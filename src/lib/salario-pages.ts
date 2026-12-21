import { autonomoVsAsalariado } from "@/lib/tools/vs-asalariado";

/** Páginas «Salario neto de X € brutos al año» (nómina) con la comparación como autónomo. */
export const SALARIO_PATH = "/salario-neto";

export const SALARIO_AMOUNTS: readonly number[] = [
  ...Array.from({ length: 46 }, (_, i) => 15000 + i * 1000), // 15.000 → 60.000
  65000, 70000, 75000, 80000, 90000, 100000,
];

export const salarioSlug = (eur: number) => `${eur}-euros-brutos`;
export function salarioAmount(slug: string): number | null {
  const m = /^(\d+)-euros-brutos$/.exec(slug);
  const n = m ? Number(m[1]) : NaN;
  return SALARIO_AMOUNTS.includes(n) ? n : null;
}

/** Nómina de `eur` brutos al año y lo que haría falta facturar como autónomo (10 % gastos, 11 meses). */
export function salarioCase(eur: number) {
  const v = autonomoVsAsalariado({ brutoAnual: eur * 100, gastosPct: 10, meses: 11, cuotaMensual: null });
  const n = v.nomina;
  return { ...v, n, mes12: Math.round(n.neto / 12), mes14: Math.round(n.neto / 14), tipoIrpf: (n.irpf / n.bruto) * 100 };
}
