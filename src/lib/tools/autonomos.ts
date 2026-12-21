/**
 * Cuota de autónomos por ingresos reales, sueldo neto aproximado y calendario
 * fiscal. Importes en céntimos. Cifras de 2027: el RDL 46/2026 mantiene las
 * bases de 2025-2026; solo sube el MEI (tipo total 31,6 %).
 */

export const CUOTA_YEAR = 2027;
/** Tipo total de cotización del autónomo (contingencias comunes y profesionales, cese, FP y MEI). */
export const CUOTA_RATE = 31.6;
/** Tarifa plana para nuevos autónomos (primeros 12 meses). */
export const TARIFA_PLANA_CENTS = 8000;
/** Deducción por gastos genéricos sobre el rendimiento (7 % persona física). */
export const GASTOS_GENERICOS = 7;

/** Tramos por rendimiento neto mensual (hasta, en €) y su base mínima (€). */
export const TRAMOS = [
  { tabla: "reducida", hasta: 670, base: 653.59 },
  { tabla: "reducida", hasta: 900, base: 718.95 },
  { tabla: "reducida", hasta: 1166.7, base: 849.67 },
  { tabla: "general", hasta: 1300, base: 950.98 },
  { tabla: "general", hasta: 1500, base: 960.78 },
  { tabla: "general", hasta: 1700, base: 960.78 },
  { tabla: "general", hasta: 1850, base: 1143.79 },
  { tabla: "general", hasta: 2030, base: 1209.15 },
  { tabla: "general", hasta: 2330, base: 1274.51 },
  { tabla: "general", hasta: 2760, base: 1356.21 },
  { tabla: "general", hasta: 3190, base: 1437.91 },
  { tabla: "general", hasta: 3620, base: 1519.61 },
  { tabla: "general", hasta: 4050, base: 1601.31 },
  { tabla: "general", hasta: 6000, base: 1732.03 },
  { tabla: "general", hasta: Infinity, base: 1928.1 },
] as const;

const r = (n: number) => Math.round(n);

/** Cuota mensual mínima según lo que ganas al mes (ingresos − gastos, sin contar la propia cuota). */
export function cuotaAutonomos(netMonthlyCents: number) {
  const computable = r((Math.max(0, netMonthlyCents) * (100 - GASTOS_GENERICOS)) / 100);
  const idx = TRAMOS.findIndex((t) => computable / 100 <= t.hasta);
  const tramo = TRAMOS[idx];
  const baseCents = r(tramo.base * 100);
  const cuota = r((baseCents * CUOTA_RATE) / 100);
  return { computable, tramo: idx + 1, tabla: tramo.tabla, desde: idx === 0 ? 0 : TRAMOS[idx - 1].hasta, hasta: tramo.hasta, base: baseCents, cuota, anual: cuota * 12 };
}

/** Escala de IRPF aproximada (estatal + autonómica media), en euros. */
export const IRPF_SCALE = [
  { hasta: 12450, tipo: 19 },
  { hasta: 20200, tipo: 24 },
  { hasta: 35200, tipo: 30 },
  { hasta: 60000, tipo: 37 },
  { hasta: 300000, tipo: 45 },
  { hasta: Infinity, tipo: 47 },
] as const;
export const MINIMO_PERSONAL = 5550;

export function scaleTax(baseEur: number) {
  let tax = 0;
  let prev = 0;
  for (const t of IRPF_SCALE) {
    if (baseEur <= prev) break;
    tax += ((Math.min(baseEur, t.hasta) - prev) * t.tipo) / 100;
    prev = t.hasta;
  }
  return tax;
}

/**
 * Lo que te queda limpio al año como autónomo (estimación directa simplificada):
 * ingresos − gastos − cuota de autónomos − 5 % de gastos de difícil justificación
 * (máx. 2.000 €) e IRPF con la escala general y el mínimo personal.
 */
export function sueldoNetoAutonomo(i: { ingresos: number; gastos: number; cuotaMensual: number }) {
  const cuotaAnual = i.cuotaMensual * 12;
  const rendimiento = i.ingresos - i.gastos - cuotaAnual;
  const dificil = rendimiento > 0 ? Math.min(r(rendimiento * 0.05), 200000) : 0;
  const base = Math.max(0, rendimiento - dificil);
  const irpf = r(Math.max(0, scaleTax(base / 100) - scaleTax(MINIMO_PERSONAL)) * 100);
  const neto = rendimiento - irpf;
  return {
    cuotaAnual,
    rendimiento,
    baseImponible: base,
    irpf,
    tipoEfectivo: rendimiento > 0 ? (irpf / rendimiento) * 100 : 0,
    netoAnual: neto,
    netoMensual: r(neto / 12),
  };
}

// ── Calendario fiscal ─────────────────────────────────────────────────────

export type FiscalDate = { date: string; title: string; detail: string };

/** Si el plazo acaba en sábado o domingo, pasa al lunes siguiente. */
export function nextBusinessDay(y: number, m: number, d: number): string {
  const dt = new Date(Date.UTC(y, m - 1, d));
  while (dt.getUTCDay() === 0 || dt.getUTCDay() === 6) dt.setUTCDate(dt.getUTCDate() + 1);
  return dt.toISOString().slice(0, 10);
}

export function fiscalCalendar(year: number): FiscalDate[] {
  const q = (m: number, t: string): FiscalDate => ({
    date: nextBusinessDay(year, m, 20),
    title: `Modelos 303 y 130 · ${t}`,
    detail: `IVA (303) y pago fraccionado del IRPF (130) del ${t}. Si domicilias el pago, el plazo acaba 5 días antes.`,
  });
  return [
    {
      date: nextBusinessDay(year, 1, 30),
      title: `Modelos 303, 130 y 390 · 4.º trimestre de ${year - 1}`,
      detail: `IVA y pago fraccionado del IRPF del último trimestre de ${year - 1} y resumen anual del IVA (390).`,
    },
    q(4, "1.er trimestre"),
    {
      date: nextBusinessDay(year, 6, 30),
      title: `Fin de la campaña de la Renta ${year - 1}`,
      detail: "Último día para presentar la declaración de la Renta (empieza a principios de abril). Si sale a pagar y la domicilias, el plazo acaba unos días antes.",
    },
    q(7, "2.º trimestre"),
    q(10, "3.er trimestre"),
  ];
}

