/**
 * Calculadoras para autónomos. Todo en céntimos (enteros) para no arrastrar
 * errores de coma flotante; los porcentajes, en número (21 = 21 %).
 */

export const round = (n: number) => Math.round(n + Number.EPSILON * Math.sign(n));

/** «1.234,56», «1234.56», «1234,5» o «1 234» → céntimos. null si no es un número. */
export function parseMoney(input: string): number | null {
  let s = input.trim().replace(/\s|€/g, "");
  if (!s) return null;
  const neg = s.startsWith("-");
  if (neg) s = s.slice(1);
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, "");
  else s = s.replace(",", ".");
  if (!/^\d+(\.\d+)?$/.test(s)) return null;
  const cents = round(Number(s) * 100);
  return neg ? -cents : cents;
}

export function parseNumber(input: string): number | null {
  const s = input.trim().replace(/\s|%/g, "").replace(",", ".");
  if (!s || !/^-?\d+(\.\d+)?$/.test(s)) return null;
  return Number(s);
}

// ── IVA ─────────────────────────────────────────────────────────────────────

export const IVA_RATES = [21, 10, 4, 0] as const;

export function vatFromBase(baseCents: number, rate: number) {
  const vat = round((baseCents * rate) / 100);
  return { base: baseCents, vat, total: baseCents + vat };
}

/** Desglosa un precio con IVA incluido. */
export function vatFromTotal(totalCents: number, rate: number) {
  const base = round((totalCents * 100) / (100 + rate));
  return { base, vat: totalCents - base, total: totalCents };
}

// ── Factura con IRPF ────────────────────────────────────────────────────────

export const IRPF_RATES = [15, 7, 19, 0] as const;

export function invoiceNet(baseCents: number, vatRate: number, irpfRate: number) {
  const vat = round((baseCents * vatRate) / 100);
  const irpf = round((baseCents * irpfRate) / 100);
  return {
    base: baseCents,
    vat,
    irpf,
    /** Lo que pone la factura como total (lo que te pagan). */
    toReceive: baseCents + vat - irpf,
    /** Lo que es realmente tuyo: el IVA va a Hacienda y el IRPF ya te lo han adelantado. */
    yours: baseCents - irpf,
  };
}

/** ¿Qué base pongo para cobrar X limpio en mano (después de IRPF, sin contar IVA)? */
export function baseForNet(netCents: number, irpfRate: number) {
  if (irpfRate >= 100) return null;
  return round((netCents * 100) / (100 - irpfRate));
}

// ── Tarifa por hora ─────────────────────────────────────────────────────────

export type RateInput = {
  /** Lo que quieres ganar limpio al mes (después de impuestos y gastos). */
  netMonthly: number;
  /** Gastos fijos del negocio al mes (sin cuota de autónomo). */
  expensesMonthly: number;
  /** Cuota de autónomos al mes. */
  quotaMonthly: number;
  /** Tipo medio estimado de IRPF sobre el beneficio (%). */
  taxRate: number;
  /** Horas que puedes facturar por semana (no todas las que trabajas). */
  billableHoursWeek: number;
  /** Semanas al año sin trabajar (vacaciones, festivos, enfermedad). */
  weeksOff: number;
};

export function hourlyRate(i: RateInput) {
  const weeks = Math.max(0, 52 - i.weeksOff);
  const hoursYear = weeks * i.billableHoursWeek;
  if (hoursYear <= 0 || i.taxRate >= 100) return null;
  const netYear = i.netMonthly * 12;
  // Beneficio antes de IRPF necesario para quedarte el neto.
  const profitYear = round((netYear * 100) / (100 - i.taxRate));
  const costsYear = (i.expensesMonthly + i.quotaMonthly) * 12;
  const revenueYear = profitYear + costsYear;
  return {
    perHour: round(revenueYear / hoursYear),
    perDay: round((revenueYear / hoursYear) * (i.billableHoursWeek / 5)),
    revenueYear,
    revenueMonth: round(revenueYear / 12),
    hoursYear,
    taxesYear: profitYear - netYear,
    costsYear,
  };
}

// ── Margen y precio ─────────────────────────────────────────────────────────

/** Precio de venta para conseguir un margen sobre el precio (no sobre el coste). */
export function priceForMargin(costCents: number, marginPct: number) {
  if (marginPct >= 100) return null;
  const price = round((costCents * 100) / (100 - marginPct));
  return { price, profit: price - costCents, markup: costCents ? ((price - costCents) / costCents) * 100 : 0 };
}

export function marginOf(costCents: number, priceCents: number) {
  if (priceCents <= 0) return null;
  const profit = priceCents - costCents;
  return { profit, margin: (profit / priceCents) * 100, markup: costCents ? (profit / costCents) * 100 : 0 };
}

// ── Porcentajes ─────────────────────────────────────────────────────────────

export const percentOf = (pct: number, value: number) => (value * pct) / 100;
export const percentChange = (from: number, to: number) => (from === 0 ? null : ((to - from) / Math.abs(from)) * 100);
export const whatPercent = (part: number, total: number) => (total === 0 ? null : (part / total) * 100);

// ── Préstamo (sistema francés) ──────────────────────────────────────────────

export function loanPayment(principalCents: number, annualRate: number, months: number) {
  if (months <= 0 || principalCents <= 0) return null;
  const r = annualRate / 100 / 12;
  const payment = r === 0 ? principalCents / months : (principalCents * r) / (1 - (1 + r) ** -months);
  const p = round(payment);
  return { payment: p, total: p * months, interest: p * months - principalCents };
}

// ── Ahorro e interés compuesto ──────────────────────────────────────────────

/** Valor año a año con aportación mensual e interés compuesto mensual. */
export function savingsGrowth(initialCents: number, monthlyCents: number, annualRate: number, years: number) {
  const r = annualRate / 100 / 12;
  const points: { year: number; contributed: number; value: number }[] = [{ year: 0, contributed: initialCents, value: initialCents }];
  let value = initialCents;
  let contributed = initialCents;
  for (let m = 1; m <= Math.min(years, 60) * 12; m++) {
    value = value * (1 + r) + monthlyCents;
    contributed += monthlyCents;
    if (m % 12 === 0) points.push({ year: m / 12, contributed, value: round(value) });
  }
  const last = points[points.length - 1];
  return { points, final: last.value, contributed: last.contributed, gains: last.value - last.contributed };
}

// ── Fechas y plazos ─────────────────────────────────────────────────────────

const DAY = 86_400_000;
const utc = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
};
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);

/** Fecha + N días naturales (o laborables, saltando sábados y domingos). */
export function addDays(start: string, days: number, businessOnly = false): string {
  let t = utc(start);
  if (!businessOnly) return iso(t + days * DAY);
  const step = days >= 0 ? 1 : -1;
  let left = Math.abs(days);
  while (left > 0) {
    t += step * DAY;
    const wd = new Date(t).getUTCDay();
    if (wd !== 0 && wd !== 6) left--;
  }
  return iso(t);
}

/** Días entre dos fechas: naturales y laborables (lunes a viernes, sin contar festivos). */
export function daysBetween(a: string, b: string) {
  const [from, to] = utc(a) <= utc(b) ? [utc(a), utc(b)] : [utc(b), utc(a)];
  const natural = Math.round((to - from) / DAY);
  let business = 0;
  for (let t = from + DAY; t <= to; t += DAY) {
    const wd = new Date(t).getUTCDay();
    if (wd !== 0 && wd !== 6) business++;
  }
  return { natural, business, weeks: Math.floor(natural / 7) };
}

export const WEEKDAYS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
export const weekdayOf = (isoDate: string) => WEEKDAYS[new Date(utc(isoDate)).getUTCDay()];

// ── Modelo 303 (IVA trimestral) ─────────────────────────────────────────────

export type Vat303Input = {
  /** Bases imponibles de lo facturado en el trimestre, por tipo de IVA. */
  sales: { base: number; rate: number }[];
  /** IVA de tus facturas de gastos deducibles (cuota soportada). */
  deductibleVat: number;
  /** Cuotas a compensar de trimestres anteriores. */
  carryOver: number;
};

export function vat303(i: Vat303Input) {
  const lines = i.sales.map((s) => ({ ...s, vat: round((s.base * s.rate) / 100) }));
  const charged = lines.reduce((a, l) => a + l.vat, 0);
  const result = charged - i.deductibleVat - i.carryOver;
  return {
    lines,
    /** IVA repercutido (el que has cobrado a tus clientes). */
    charged,
    deductible: i.deductibleVat,
    carryOver: i.carryOver,
    /** Positivo: a ingresar. Negativo: a compensar (o a devolver en el 4.º trimestre). */
    result,
  };
}

// ── Modelo 130 (pago fraccionado del IRPF) ─────────────────────────────────

/** Deducción del art. 110.3.c del Reglamento del IRPF según el rendimiento neto del año anterior. */
export const DEDUCTION_130 = [
  { id: "no", label: "Más de 12.000 €", cents: 0 },
  { id: "9000", label: "Hasta 9.000 €", cents: 10000 },
  { id: "10000", label: "9.000–10.000 €", cents: 7500 },
  { id: "11000", label: "10.000–11.000 €", cents: 5000 },
  { id: "12000", label: "11.000–12.000 €", cents: 2500 },
] as const;

export type Irpf130Input = {
  /** Ingresos desde el 1 de enero hasta el final del trimestre. */
  income: number;
  /** Gastos deducibles desde el 1 de enero (incluida la cuota de autónomos). */
  expenses: number;
  /** Retenciones que te han hecho tus clientes desde el 1 de enero. */
  withholdings: number;
  /** Suma de lo que pagaste en los 130 de trimestres anteriores de este año. */
  previousPayments: number;
  /** Deducción por rendimientos bajos (por trimestre). */
  deduction?: number;
};

export function irpf130(i: Irpf130Input) {
  const profit = i.income - i.expenses;
  const twentyPct = profit > 0 ? round((profit * 20) / 100) : 0;
  const beforeDeduction = twentyPct - i.withholdings - i.previousPayments;
  const deduction = Math.max(0, Math.min(i.deduction ?? 0, Math.max(0, beforeDeduction)));
  const result = beforeDeduction - deduction;
  return {
    profit,
    twentyPct,
    withholdings: i.withholdings,
    previousPayments: i.previousPayments,
    deduction,
    /** Si sale negativo, se presenta con resultado 0 y no se paga nada. */
    result,
    toPay: Math.max(0, result),
  };
}

/**
 * Interés de demora en operaciones comerciales (Ley 3/2004, art. 7): tipo del BCE + 8 puntos,
 * fijado cada semestre por el Tesoro. Revisa el tipo cada 1 de enero y 1 de julio.
 */
export const LATE_RATE = { rate: 10.4, period: "segundo semestre de 2026" };
/** Indemnización fija por costes de cobro (Ley 3/2004, art. 8). */
export const LATE_FEE_CENTS = 4000;

/** Intereses de demora (interés simple, base 365) entre el vencimiento y el pago, en céntimos. */
export function lateInterest(amountCents: number, dueDate: string, payDate: string, ratePct: number) {
  const days = utc(payDate) > utc(dueDate) ? Math.round((utc(payDate) - utc(dueDate)) / DAY) : 0;
  const interest = Math.round((amountCents * (ratePct / 100) * days) / 365);
  const fee = days > 0 ? LATE_FEE_CENTS : 0;
  return { days, interest, fee, total: amountCents + interest + fee };
}

/**
 * Recargo por presentar una autoliquidación fuera de plazo sin requerimiento de Hacienda
 * (art. 27 de la Ley General Tributaria, redacción de la Ley 11/2021): 1 % más un 1 % por cada
 * mes completo de retraso; pasados 12 meses, 15 % más intereses de demora. Se reduce un 25 % si
 * se paga en plazo (art. 27.5).
 */
export function lateFilingSurcharge(amountCents: number, deadline: string, filedOn: string) {
  const d = new Date(utc(deadline));
  const f = new Date(utc(filedOn));
  if (f <= d) return { late: false, months: 0, pct: 0, surcharge: 0, reduced: 0, interest: false };
  let months = (f.getUTCFullYear() - d.getUTCFullYear()) * 12 + (f.getUTCMonth() - d.getUTCMonth());
  if (f.getUTCDate() < d.getUTCDate()) months--;
  months = Math.max(0, months);
  const pct = months >= 12 ? 15 : 1 + months;
  const surcharge = Math.round((amountCents * pct) / 100);
  return { late: true, months, pct, surcharge, reduced: Math.round(surcharge * 0.75), interest: months >= 12 };
}
