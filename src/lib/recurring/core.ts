import { taxOf, type InvoiceRow } from "@/lib/tools/invoice";

/**
 * Facturas recurrentes (lógica pura, sin base de datos): fechas de emisión y
 * copia de la factura plantilla.
 */

export const FREQUENCIES = [
  { id: "mensual", label: "Cada mes", months: 1 },
  { id: "trimestral", label: "Cada trimestre", months: 3 },
  { id: "anual", label: "Cada año", months: 12 },
] as const;
export type Frequency = (typeof FREQUENCIES)[number]["id"];

export const frequencyLabel = (f: Frequency) => FREQUENCIES.find((x) => x.id === f)?.label ?? f;

export type RecurringInvoice = {
  id: string;
  user_id: string;
  source_invoice_id: string;
  frequency: Frequency;
  next_date: string;
  /** Día del mes en que se emite (si el mes no lo tiene, el último). */
  anchor_day: number;
  active: boolean;
  send_email: boolean;
  runs: number;
  last_invoice_id: string | null;
  last_run_at: string | null;
  last_error: string | null;
  created_at: string;
};

const daysIn = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();

/**
 * Suma meses a una fecha manteniendo el día del mes (`anchorDay`); si el mes
 * no lo tiene, usa el último día (31 → 28/29 de febrero → 31 de marzo).
 */
export function addMonths(dateISO: string, months: number, anchorDay = Number(dateISO.slice(8, 10))): string {
  const y = Number(dateISO.slice(0, 4));
  const m = Number(dateISO.slice(5, 7)) - 1 + months;
  const year = y + Math.floor(m / 12);
  const month = ((m % 12) + 12) % 12 + 1;
  const day = Math.min(anchorDay, daysIn(year, month));
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/**
 * Siguiente fecha de emisión después de `today`, saltando los periodos
 * atrasados (si el cron no pudo emitir, se emite una sola factura, no varias).
 */
export function nextAfter(current: string, frequency: Frequency, today: string, anchorDay: number): string {
  const months = FREQUENCIES.find((f) => f.id === frequency)!.months;
  let next = addMonths(current, months, anchorDay);
  for (let i = 0; next <= today && i < 1200; i++) next = addMonths(next, months, anchorDay);
  return next;
}

/** Días entre dos fechas ISO (b − a). */
export const daysBetween = (a: string, b: string) =>
  Math.round((Date.parse(`${b.slice(0, 10)}T00:00:00Z`) - Date.parse(`${a.slice(0, 10)}T00:00:00Z`)) / 86_400_000);

export const addDays = (dateISO: string, days: number) =>
  new Date(Date.parse(`${dateISO.slice(0, 10)}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);

/**
 * Nueva factura copiada de la plantilla: mismo cliente, conceptos e importes,
 * con número y fecha nuevos. El vencimiento conserva los días de plazo.
 */
export function invoiceFromTemplate(src: InvoiceRow, number: string, issueDate: string): Record<string, unknown> {
  const plazo = src.due_date ? Math.max(0, daysBetween(src.issue_date, src.due_date)) : null;
  return {
    kind: "factura",
    number,
    issue_date: issueDate,
    due_date: plazo === null ? null : addDays(issueDate, plazo),
    issuer: src.issuer,
    client: src.client,
    lines: src.lines,
    ...(taxOf(src) === "igic" ? { tax: "igic" as const } : {}),
    vat_rate: src.vat_rate,
    irpf_rate: src.irpf_rate,
    notes: src.notes,
    subtotal_cents: src.subtotal_cents,
    vat_cents: src.vat_cents,
    irpf_cents: src.irpf_cents,
    total_cents: src.total_cents,
    status: "pendiente",
    updated_at: new Date().toISOString(),
  };
}
