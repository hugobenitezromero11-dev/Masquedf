import { roundCents } from "@/lib/money";
import { taxOf, type InvoiceRow } from "./invoice";
import type { Transaction } from "./finance";

/**
 * Cálculos fiscales orientativos del trimestre (modelos 303 y 130) a partir de
 * las facturas emitidas y los gastos anotados en Finanzas. Funciones puras: las
 * usan el paquete para la gestoría, la página de Facturas y el asistente.
 *
 * Simplificaciones (se avisan siempre como «orientativo»):
 *  · Ingresos = base imponible de las facturas emitidas (no anuladas).
 *  · Gastos deducibles = gastos de Finanzas sin su IVA, salvo la categoría
 *    «Impuestos» (pagos de IVA, IRPF…), que no es gasto deducible.
 *  · IVA soportado = el IVA de los gastos que lo llevan indicado.
 *  · 130 en estimación directa: 20 % del rendimiento acumulado del año menos
 *    retenciones y pagos de trimestres anteriores.
 */

export type Quarter = { year: number; q: 1 | 2 | 3 | 4 };

export function quarterOf(dateISO: string): Quarter {
  return { year: Number(dateISO.slice(0, 4)), q: (Math.floor((Number(dateISO.slice(5, 7)) - 1) / 3) + 1) as Quarter["q"] };
}

export function previousQuarter({ year, q }: Quarter): Quarter {
  return q === 1 ? { year: year - 1, q: 4 } : { year, q: (q - 1) as Quarter["q"] };
}

export const quarterLabel = ({ year, q }: Quarter) => `${q}T ${year}`;

export const inQuarter = (date: string, qt: Quarter) => {
  const x = quarterOf(date);
  return x.year === qt.year && x.q === qt.q;
};

/** Del 1 de enero al final del trimestre (acumulado, como pide el 130). */
const inYearUpTo = (date: string, qt: Quarter) => {
  const x = quarterOf(date);
  return x.year === qt.year && x.q <= qt.q;
};

/** Si el último día cae en sábado o domingo, el plazo pasa al lunes (siguiente día hábil). */
export function nextWorkingDay(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`);
  const wd = d.getUTCDay();
  if (wd === 6) d.setUTCDate(d.getUTCDate() + 2);
  else if (wd === 0) d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

/** Plazo de presentación de los modelos trimestrales (303 y 130): el 20 o, el del 4T, el 30 de enero; si es fin de semana, el lunes. */
export function filingDeadline({ year, q }: Quarter): string {
  return nextWorkingDay(q === 4 ? `${year + 1}-01-30` : `${year}-${String(q * 3 + 1).padStart(2, "0")}-20`);
}

/** IVA que va incluido en un importe con IVA: 121 € al 21 % → 21 €. */
export function vatIncluded(amountCents: number, rate: number | null | undefined): number {
  if (!rate || rate <= 0) return 0;
  return roundCents(amountCents - amountCents / (1 + rate / 100));
}

/** Facturas que cuentan: emitidas y no anuladas. */
export const countable = (invoices: InvoiceRow[]) => invoices.filter((d) => d.kind === "factura" && d.status !== "anulada");

const sum = <T>(xs: T[], f: (x: T) => number) => xs.reduce((a, x) => a + f(x), 0);

export type RateLine = { rate: number; base_cents: number; cuota_cents: number };

export type Model303 = {
  /** IVA repercutido por tipos (solo facturas con IVA). */
  devengado: RateLine[];
  devengado_cents: number;
  /** IVA de los gastos que lo tienen indicado. */
  soportado_cents: number;
  /** Positivo: a ingresar. Negativo: a compensar/devolver. */
  resultado_cents: number;
  /** Gastos del trimestre sin IVA indicado (el soportado puede ser mayor). */
  gastos_sin_iva: number;
};

export type ModelIgic = { devengado: RateLine[]; devengado_cents: number };

export type Model130 = {
  ingresos_cents: number;
  gastos_cents: number;
  rendimiento_cents: number;
  veinte_cents: number;
  retenciones_cents: number;
  pagos_anteriores_cents: number;
  /** Lo que saldría a ingresar (nunca negativo). */
  resultado_cents: number;
};

export type QuarterFigures = {
  quarter: Quarter;
  facturas: number;
  base_cents: number;
  total_cents: number;
  retenciones_cents: number;
  ingresos_finanzas_cents: number;
  gastos_finanzas_cents: number;
  m303: Model303;
  igic: ModelIgic | null;
  m130: Model130;
};

function byRate(docs: InvoiceRow[]): RateLine[] {
  return [...new Set(docs.map((d) => d.vat_rate))]
    .sort((a, b) => b - a)
    .map((rate) => {
      const r = docs.filter((d) => d.vat_rate === rate);
      return { rate, base_cents: sum(r, (d) => d.subtotal_cents), cuota_cents: sum(r, (d) => d.vat_cents) };
    });
}

const isExpense = (t: Transaction) => t.kind === "gasto";
const deductible = (t: Transaction) => isExpense(t) && t.category !== "Impuestos";

/** Rendimiento acumulado del año hasta el trimestre (base del 130). */
function cumulative130(invoices: InvoiceRow[], txs: Transaction[], qt: Quarter) {
  const docs = countable(invoices).filter((d) => inYearUpTo(d.issue_date, qt));
  const gastos = txs.filter((t) => deductible(t) && inYearUpTo(t.date, qt));
  const ingresos = sum(docs, (d) => d.subtotal_cents);
  const gastosNetos = sum(gastos, (t) => t.amount_cents - vatIncluded(t.amount_cents, t.vat_rate));
  const rendimiento = ingresos - gastosNetos;
  return {
    ingresos,
    gastos: gastosNetos,
    rendimiento,
    veinte: Math.max(0, roundCents(rendimiento * 0.2)),
    retenciones: sum(docs, (d) => d.irpf_cents),
  };
}

export function model130(invoices: InvoiceRow[], txs: Transaction[], qt: Quarter): Model130 {
  const c = cumulative130(invoices, txs, qt);
  // Pagos de los trimestres anteriores del mismo año (los que salieron positivos).
  let pagos = 0;
  for (let q = 1; q < qt.q; q++) {
    const prev = cumulative130(invoices, txs, { year: qt.year, q: q as Quarter["q"] });
    pagos += Math.max(0, prev.veinte - prev.retenciones - pagos);
  }
  return {
    ingresos_cents: c.ingresos,
    gastos_cents: c.gastos,
    rendimiento_cents: c.rendimiento,
    veinte_cents: c.veinte,
    retenciones_cents: c.retenciones,
    pagos_anteriores_cents: pagos,
    resultado_cents: Math.max(0, c.veinte - c.retenciones - pagos),
  };
}

export function quarterFigures(invoices: InvoiceRow[], txs: Transaction[], qt: Quarter): QuarterFigures {
  const docs = countable(invoices).filter((d) => inQuarter(d.issue_date, qt));
  const moves = txs.filter((t) => inQuarter(t.date, qt));
  const iva = docs.filter((d) => taxOf(d) === "iva");
  const igic = docs.filter((d) => taxOf(d) === "igic");
  const gastos = moves.filter(isExpense);
  const devengado = byRate(iva);
  const devengado_cents = sum(devengado, (r) => r.cuota_cents);
  const soportado_cents = sum(gastos, (t) => vatIncluded(t.amount_cents, t.vat_rate));
  return {
    quarter: qt,
    facturas: docs.length,
    base_cents: sum(docs, (d) => d.subtotal_cents),
    total_cents: sum(docs, (d) => d.total_cents),
    retenciones_cents: sum(docs, (d) => d.irpf_cents),
    ingresos_finanzas_cents: sum(moves.filter((t) => t.kind === "ingreso"), (t) => t.amount_cents),
    gastos_finanzas_cents: sum(gastos, (t) => t.amount_cents),
    m303: {
      devengado,
      devengado_cents,
      soportado_cents,
      resultado_cents: devengado_cents - soportado_cents,
      gastos_sin_iva: gastos.filter((t) => deductible(t) && !(t.vat_rate && t.vat_rate > 0)).length,
    },
    igic: igic.length ? (() => {
      const lines = byRate(igic);
      return { devengado: lines, devengado_cents: sum(lines, (r) => r.cuota_cents) };
    })() : null,
    m130: model130(invoices, txs, qt),
  };
}

/** «2026-4» → { year: 2026, q: 4 } (o null si no es válido). */
export function parseQuarter(s: unknown): Quarter | null {
  const m = typeof s === "string" ? /^(\d{4})-([1-4])$/.exec(s) : null;
  return m ? { year: Number(m[1]), q: Number(m[2]) as Quarter["q"] } : null;
}

export type TaxPiggy = {
  quarter: Quarter;
  deadline: string;
  /** IVA a ingresar en el 303 (nunca negativo). */
  iva_cents: number;
  /** IGIC repercutido (Canarias), si hay facturas con IGIC. */
  igic_cents: number;
  /** Pago fraccionado del 130 estimado. */
  irpf_cents: number;
  total_cents: number;
  /** Total cobrado (con impuestos) de las facturas del trimestre. */
  facturado_cents: number;
  /** De cada 100 € facturados, cuántos apartar (0 si no hay facturas). */
  por_cada_100: number;
};

/**
 * «Hucha de impuestos»: lo que conviene apartar del trimestre para pagar el
 * IVA (303) y el IRPF (130) sin sustos. Orientativo, como el resto de cálculos.
 */
export function taxPiggy(invoices: InvoiceRow[], txs: Transaction[], qt: Quarter): TaxPiggy {
  const f = quarterFigures(invoices, txs, qt);
  const iva = Math.max(0, f.m303.resultado_cents);
  const igic = f.igic?.devengado_cents ?? 0;
  const irpf = f.m130.resultado_cents;
  const total = iva + igic + irpf;
  return {
    quarter: qt,
    deadline: filingDeadline(qt),
    iva_cents: iva,
    igic_cents: igic,
    irpf_cents: irpf,
    total_cents: total,
    facturado_cents: f.total_cents,
    por_cada_100: f.total_cents > 0 ? Math.round((total / f.total_cents) * 100) : 0,
  };
}
