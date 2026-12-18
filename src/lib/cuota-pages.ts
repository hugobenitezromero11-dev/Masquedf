import { CUOTA_RATE, CUOTA_YEAR, GASTOS_GENERICOS, TARIFA_PLANA_CENTS, cuotaAutonomos, sueldoNetoAutonomo } from "@/lib/tools/autonomos";

/**
 * Páginas «Cuota de autónomos si gano X € al mes»: una por cantidad, con las cifras reales
 * de la calculadora (tramos de 2027). Responden búsquedas muy concretas de Google.
 */
export const CUOTA_PATH = "/cuota-autonomos";

export const CUOTA_AMOUNTS = [
  600, 700, 800, 900, 1000, 1100, 1200, 1300, 1400, 1500, 1600, 1700, 1800, 1900, 2000, 2200, 2500, 2800, 3000, 3500, 4000, 4500, 5000, 6000, 7000,
] as const;

export const cuotaSlug = (eur: number) => `gano-${eur}-euros`;

export function amountFromSlug(slug: string): number | null {
  const m = /^gano-(\d+)-euros$/.exec(slug);
  const n = m ? Number(m[1]) : NaN;
  return (CUOTA_AMOUNTS as readonly number[]).includes(n) ? n : null;
}

const eur = (cents: number, decimals = 2) =>
  new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(cents / 100);
export const fmtEur = eur;
export const fmtInt = (n: number) => new Intl.NumberFormat("es-ES").format(n);

/** Todas las cifras de una página. `eurMes`: rendimiento neto mensual (ingresos − gastos). */
export function cuotaCase(eurMes: number) {
  const c = cuotaAutonomos(eurMes * 100);
  const s = sueldoNetoAutonomo({ ingresos: eurMes * 1200, gastos: 0, cuotaMensual: c.cuota });
  return {
    eurMes,
    year: CUOTA_YEAR,
    rate: CUOTA_RATE,
    gastosGenericos: GASTOS_GENERICOS,
    tarifaPlana: TARIFA_PLANA_CENTS,
    ...c,
    irpfAnual: s.irpf,
    tipoIrpf: s.tipoEfectivo,
    netoMensual: s.netoMensual,
    netoAnual: s.netoAnual,
  };
}
export type CuotaCase = ReturnType<typeof cuotaCase>;
