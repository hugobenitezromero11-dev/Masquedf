import { cuotaAutonomos, sueldoNetoAutonomo } from "@/lib/tools/autonomos";

/** Páginas «Sueldo neto de un autónomo que factura X € al mes» con las cifras de la calculadora. */
export const SUELDO_PATH = "/sueldo-neto-autonomo";

export const SUELDO_AMOUNTS = [1000, 1200, 1500, 1800, 2000, 2200, 2500, 2800, 3000, 3500, 4000, 4500, 5000, 6000, 7000, 8000, 10000] as const;
/** Porcentaje de gastos que se compara en cada página. */
export const GASTOS_PCT = [0, 10, 20, 30] as const;

export const sueldoSlug = (eur: number) => `factura-${eur}-euros`;
export function sueldoAmount(slug: string): number | null {
  const m = /^factura-(\d+)-euros$/.exec(slug);
  const n = m ? Number(m[1]) : NaN;
  return (SUELDO_AMOUNTS as readonly number[]).includes(n) ? n : null;
}

/** Facturación mensual sin IVA (€) y % de gastos → cuota, IRPF y neto. Importes en céntimos. */
export function sueldoCase(eurMes: number, gastosPct = 0) {
  const ingresos = eurMes * 1200;
  const gastos = Math.round((ingresos * gastosPct) / 100);
  const c = cuotaAutonomos(Math.round((ingresos - gastos) / 12));
  const s = sueldoNetoAutonomo({ ingresos, gastos, cuotaMensual: c.cuota });
  return { eurMes, gastosPct, ingresos, gastos, cuota: c.cuota, tramo: c.tramo, ...s };
}
