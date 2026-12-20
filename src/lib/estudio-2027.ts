import { sueldoCase } from "@/lib/sueldo-pages";

/**
 * Estudio «¿Cuánto le queda a un autónomo en 2027?». Simulación con las mismas
 * fórmulas de las calculadoras (cuota por tramos 2027 e IRPF aproximado), no una
 * encuesta. Importes en céntimos salvo que se indique.
 */
export const ESTUDIO_PATH = "/estudios/sueldo-neto-autonomos-2027";
export const ESTUDIO_DATE = "2026-12-21";
export const ESTUDIO_LEVELS = [1000, 1500, 2000, 2500, 3000, 4000, 5000, 6000] as const;
export const ESTUDIO_GASTOS = [0, 10, 20, 30] as const;
export const ESTUDIO_BASE_GASTOS = 10;

export function estudioRow(eurMes: number, gastosPct = ESTUDIO_BASE_GASTOS) {
  const c = sueldoCase(eurMes, gastosPct);
  const cuotaAnual = c.cuota * 12;
  return {
    ...c,
    cuotaPct: (cuotaAnual / c.ingresos) * 100,
    irpfPct: (c.irpf / c.ingresos) * 100,
    impuestosPct: ((cuotaAnual + c.irpf) / c.ingresos) * 100,
    quedaPct: (c.netoAnual / c.ingresos) * 100,
  };
}

/** Facturación mensual (€, múltiplo de 10) necesaria para quedarse con un neto mensual dado. */
export function facturacionPara(netoEurMes: number, gastosPct = ESTUDIO_BASE_GASTOS): number {
  let lo = 0;
  let hi = 50000;
  while (hi - lo > 10) {
    const mid = Math.round((lo + hi) / 20) * 10;
    if (sueldoCase(mid, gastosPct).netoMensual >= netoEurMes * 100) hi = mid;
    else lo = mid;
  }
  return hi;
}

export const ESTUDIO_TARGETS = [1000, 1500, 2000, 2500, 3000] as const;
