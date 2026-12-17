export type Transaction = {
  id: string;
  kind: "ingreso" | "gasto";
  amount_cents: number;
  category: string;
  date: string; // YYYY-MM-DD
  description: string;
  /** Tipo de IVA incluido en el importe de un gasto (0 o ausente: sin IVA indicado). */
  vat_rate?: number | null;
};

export type Investment = {
  id: string;
  name: string;
  ticker: string;
  quantity: number;
  buy_price_cents: number;
  current_price_cents: number;
  price_updated_at?: string | null;
};

export const EXPENSE_CATEGORIES = [
  "Material y suministros",
  "Software y suscripciones",
  "Cuota de autónomos",
  "Impuestos",
  "Alquiler",
  "Transporte",
  "Formación",
  "Comidas",
  "Otros",
];
/** Tipos de IVA que se pueden indicar en un gasto (0 = sin IVA o no lo sé). */
export const EXPENSE_VAT_RATES = [0, 21, 10, 4] as const;

export const INCOME_CATEGORIES = ["Ventas", "Servicios", "Intereses y dividendos", "Otros"];

export type MonthSummary = { month: string; income: number; expenses: number; balance: number };

export const monthOf = (date: string) => date.slice(0, 7);

export function shiftMonth(month: string, delta: number): string {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return d.toISOString().slice(0, 7);
}

export function summarizeMonth(txs: Transaction[], month: string): MonthSummary {
  let income = 0;
  let expenses = 0;
  for (const t of txs) {
    if (monthOf(t.date) !== month) continue;
    if (t.kind === "ingreso") income += t.amount_cents;
    else expenses += t.amount_cents;
  }
  return { month, income, expenses, balance: income - expenses };
}

/** Serie de los últimos `n` meses terminando en `month` (incluido). */
export function monthlySeries(txs: Transaction[], month: string, n: number): MonthSummary[] {
  return Array.from({ length: n }, (_, i) => summarizeMonth(txs, shiftMonth(month, i - (n - 1))));
}

/** Gastos (o ingresos) por categoría de un mes, ordenados de mayor a menor. */
export function byCategory(
  txs: Transaction[],
  month: string,
  kind: Transaction["kind"] = "gasto",
): Array<{ category: string; cents: number }> {
  const map = new Map<string, number>();
  for (const t of txs) {
    if (t.kind !== kind || monthOf(t.date) !== month) continue;
    map.set(t.category, (map.get(t.category) ?? 0) + t.amount_cents);
  }
  return [...map.entries()]
    .map(([category, cents]) => ({ category, cents }))
    .sort((a, b) => b.cents - a.cents);
}

export type InvestmentPerf = Investment & {
  invested_cents: number;
  value_cents: number;
  gain_cents: number;
  gain_pct: number | null;
};

export function investmentPerformance(inv: Investment): InvestmentPerf {
  const invested = Math.round(inv.quantity * inv.buy_price_cents);
  const value = Math.round(inv.quantity * inv.current_price_cents);
  return {
    ...inv,
    invested_cents: invested,
    value_cents: value,
    gain_cents: value - invested,
    gain_pct: invested === 0 ? null : ((value - invested) / invested) * 100,
  };
}

export function portfolioTotals(invs: Investment[]) {
  const perf = invs.map(investmentPerformance);
  const invested = perf.reduce((a, p) => a + p.invested_cents, 0);
  const value = perf.reduce((a, p) => a + p.value_cents, 0);
  return {
    perf,
    invested_cents: invested,
    value_cents: value,
    gain_cents: value - invested,
    gain_pct: invested === 0 ? null : ((value - invested) / invested) * 100,
  };
}
