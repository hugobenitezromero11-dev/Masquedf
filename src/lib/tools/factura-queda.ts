/**
 * «¿Cuánto me queda de una factura?»: reparte la base de una factura entre
 * gastos, cuota de autónomos e IRPF, en la misma proporción que todo lo que
 * facturas en el año. El IVA va aparte (es de Hacienda). Importes en céntimos.
 */
import { cuotaAutonomos, sueldoNetoAutonomo } from "./autonomos";

export type FacturaQuedaInput = {
  /** Base de la factura (sin IVA). */
  base: number;
  vat: number;
  /** Retención de IRPF que aplica el cliente (0 si es particular). */
  retencion: number;
  /** Lo que facturas al mes de media (sin IVA). */
  mensual: number;
  /** Gastos del negocio, en % de lo que facturas. */
  gastosPct: number;
  /** Cuota de autónomos al mes; null = la de tu tramo. */
  cuotaMensual: number | null;
};

const r = Math.round;

export function facturaQueda(i: FacturaQuedaInput) {
  const ingresos = i.mensual * 12;
  const gastosAnual = r((ingresos * i.gastosPct) / 100);
  const cuotaMes = i.cuotaMensual ?? cuotaAutonomos(r((ingresos - gastosAnual) / 12)).cuota;
  const s = sueldoNetoAutonomo({ ingresos, gastos: gastosAnual, cuotaMensual: cuotaMes });
  const share = (annual: number) => (ingresos > 0 ? r((i.base * annual) / ingresos) : 0);

  const gastos = r((i.base * i.gastosPct) / 100);
  const cuota = share(s.cuotaAnual);
  const irpf = Math.max(0, share(s.irpf));
  const queda = i.base - gastos - cuota - irpf;
  const iva = r((i.base * i.vat) / 100);
  const retenido = r((i.base * i.retencion) / 100);
  return {
    base: i.base,
    iva,
    retenido,
    /** Lo que entra en tu cuenta cuando el cliente paga. */
    cobras: i.base + iva - retenido,
    gastos,
    cuota,
    irpf,
    /** IRPF que aún tienes que apartar (el retenido ya lo pagó el cliente por ti). */
    irpfApartar: Math.max(0, irpf - retenido),
    queda,
    pct: i.base > 0 ? (queda / i.base) * 100 : 0,
    cuotaMes,
    tipoEfectivo: s.tipoEfectivo,
  };
}

export type FacturaQueda = ReturnType<typeof facturaQueda>;

export function quedaMood(pct: number): string {
  if (pct >= 72) return "¡Nada mal! 😎";
  if (pct >= 60) return "Podría ser peor… 🥲";
  if (pct >= 45) return "Hacienda somos todos. Sobre todo yo 😭";
  return "Trabajo para Hacienda y me pagan en propinas 💀";
}
