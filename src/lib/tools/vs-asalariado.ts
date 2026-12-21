/**
 * Simulador «autónomo o asalariado»: neto de una nómina, lo que le cuestas a
 * la empresa y cuánto tendrías que facturar como autónomo para quedarte lo
 * mismo. Cifras orientativas de 2027 (céntimos). Escala de IRPF general media.
 */
import { MINIMO_PERSONAL, cuotaAutonomos, scaleTax, sueldoNetoAutonomo } from "./autonomos";

/** Cotización del trabajador: contingencias comunes 4,70 + desempleo 1,55 + FP 0,10 + MEI. */
export const SS_TRABAJADOR = 6.52;
/** Cotización de la empresa (comunes, desempleo, FP, FOGASA, accidentes medio y MEI). */
export const SS_EMPRESA = 32.2;
/** Base máxima de cotización anual aproximada. */
export const BASE_MAX_ANUAL = 6121440;

const r = Math.round;

/** Reducción por obtención de rendimientos del trabajo (euros). */
function reduccionTrabajo(rnEur: number) {
  if (rnEur <= 14852) return 7302;
  if (rnEur <= 19747.5) return 7302 - 1.75 * (rnEur - 14852);
  return 0;
}

export function nominaNeta(brutoAnual: number) {
  const baseSS = Math.min(brutoAnual, BASE_MAX_ANUAL);
  const ss = r((baseSS * SS_TRABAJADOR) / 100);
  const empresa = r((baseSS * SS_EMPRESA) / 100);
  const rn = (brutoAnual - ss) / 100;
  const base = Math.max(0, rn - 2000 - reduccionTrabajo(rn));
  const irpf = r(Math.max(0, scaleTax(base) - scaleTax(MINIMO_PERSONAL)) * 100);
  const neto = brutoAnual - ss - irpf;
  return { bruto: brutoAnual, ss, irpf, neto, costeEmpresa: brutoAnual + empresa, ssEmpresa: empresa };
}

function autonomoNeto(ingresos: number, gastosPct: number, cuotaFija: number | null) {
  const gastos = r((ingresos * gastosPct) / 100);
  const cuotaMes = cuotaFija ?? cuotaAutonomos(r((ingresos - gastos) / 12)).cuota;
  const s = sueldoNetoAutonomo({ ingresos, gastos, cuotaMensual: cuotaMes });
  return { ingresos, gastos, cuota: s.cuotaAnual, irpf: s.irpf, neto: s.netoAnual, cuotaMes };
}

export type VsInput = {
  brutoAnual: number;
  /** Gastos del negocio como autónomo, en % de lo facturado. */
  gastosPct: number;
  /** Meses que facturas al año (11 si descuentas un mes de vacaciones sin cobrar). */
  meses: number;
  /** Cuota fija (p. ej., tarifa plana de 80 €); null = la de tu tramo. */
  cuotaMensual: number | null;
};

export function autonomoVsAsalariado(i: VsInput) {
  const nomina = nominaNeta(i.brutoAnual);
  // Facturación necesaria para el mismo neto (búsqueda binaria).
  let lo = 0;
  let hi = Math.max(100000, i.brutoAnual * 4);
  for (let k = 0; k < 60; k++) {
    const mid = (lo + hi) / 2;
    if (autonomoNeto(mid, i.gastosPct, i.cuotaMensual).neto < nomina.neto) lo = mid;
    else hi = mid;
  }
  const igual = autonomoNeto(r(hi), i.gastosPct, i.cuotaMensual);
  const mismoBruto = autonomoNeto(i.brutoAnual, i.gastosPct, i.cuotaMensual);
  return {
    nomina,
    /** Autónomo que factura lo mismo que el bruto de la nómina. */
    mismoBruto,
    /** Autónomo que se queda el mismo neto que la nómina. */
    igual,
    facturarMes: r(igual.ingresos / i.meses),
    /** Cuánto más tienes que facturar que el bruto de la nómina, en %. */
    extraPct: i.brutoAnual > 0 ? ((igual.ingresos - i.brutoAnual) / i.brutoAnual) * 100 : 0,
  };
}
