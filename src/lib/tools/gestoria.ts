import { TAX_LABEL, taxOf, type InvoiceRow } from "./invoice";
import type { Transaction } from "./finance";

/**
 * «Envíalo a la gestoría»: el trimestre en archivos que abre Excel
 * (CSV con «;» y decimales con coma, como usa Excel en español).
 */

export type Quarter = { year: number; q: 1 | 2 | 3 | 4 };

export function quarterOf(dateISO: string): Quarter {
  return { year: Number(dateISO.slice(0, 4)), q: (Math.floor((Number(dateISO.slice(5, 7)) - 1) / 3) + 1) as Quarter["q"] };
}

export function previousQuarter({ year, q }: Quarter): Quarter {
  return q === 1 ? { year: year - 1, q: 4 } : { year, q: (q - 1) as Quarter["q"] };
}

export const quarterLabel = ({ year, q }: Quarter) => `${q}T ${year}`;

const inQuarter = (date: string, qt: Quarter) => {
  const x = quarterOf(date);
  return x.year === qt.year && x.q === qt.q;
};

const euros = (cents: number) => (cents / 100).toFixed(2).replace(".", ",");
const cell = (v: string | number) => {
  const s = String(v);
  return /[;"\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const csv = (rows: Array<Array<string | number>>) => "\uFEFF" + rows.map((r) => r.map(cell).join(";")).join("\r\n") + "\r\n";

export function quarterPack(invoices: InvoiceRow[], transactions: Transaction[], qt: Quarter): Record<string, string> {
  const issued = invoices
    .filter((d) => d.kind === "factura" && d.status !== "anulada" && inQuarter(d.issue_date, qt))
    .sort((a, b) => a.issue_date.localeCompare(b.issue_date) || a.number.localeCompare(b.number));
  const moves = transactions.filter((t) => inQuarter(t.date, qt)).sort((a, b) => a.date.localeCompare(b.date));

  const facturas = csv([
    ["Número", "Fecha", "Cliente", "NIF cliente", "Base imponible", "Impuesto", "Tipo (%)", "Cuota", "Retención IRPF (%)", "Retención", "Total", "Estado"],
    ...issued.map((d) => [
      d.number, d.issue_date, d.client.name, d.client.tax_id, euros(d.subtotal_cents), TAX_LABEL[taxOf(d)], d.vat_rate,
      euros(d.vat_cents), d.irpf_rate, euros(d.irpf_cents), euros(d.total_cents), d.status,
    ]),
  ]);
  const movimientos = csv([
    ["Fecha", "Tipo", "Categoría", "Descripción", "Importe"],
    ...moves.map((t) => [t.date, t.kind === "ingreso" ? "Ingreso" : "Gasto", t.category, t.description, euros(t.amount_cents)]),
  ]);

  const sum = (xs: InvoiceRow[], k: "subtotal_cents" | "vat_cents" | "irpf_cents" | "total_cents") => xs.reduce((a, d) => a + d[k], 0);
  const lines = [
    `Resumen del trimestre ${quarterLabel(qt)} (preparado con Masquedf)`,
    "",
    `Facturas emitidas: ${issued.length}`,
    `Base imponible total: ${euros(sum(issued, "subtotal_cents"))} €`,
  ];
  for (const tax of ["iva", "igic"] as const) {
    const of = issued.filter((d) => taxOf(d) === tax);
    if (!of.length) continue;
    lines.push(`${TAX_LABEL[tax]} repercutido: ${euros(sum(of, "vat_cents"))} €`);
    for (const rate of [...new Set(of.map((d) => d.vat_rate))].sort((a, b) => b - a)) {
      const r = of.filter((d) => d.vat_rate === rate);
      lines.push(`  · al ${rate} %: base ${euros(sum(r, "subtotal_cents"))} €, cuota ${euros(sum(r, "vat_cents"))} €`);
    }
  }
  const income = moves.filter((t) => t.kind === "ingreso").reduce((a, t) => a + t.amount_cents, 0);
  const expenses = moves.filter((t) => t.kind === "gasto").reduce((a, t) => a + t.amount_cents, 0);
  lines.push(
    `Retenciones de IRPF que te han practicado: ${euros(sum(issued, "irpf_cents"))} €`,
    `Total facturado (con impuestos y retenciones): ${euros(sum(issued, "total_cents"))} €`,
    "",
    `Ingresos anotados en Finanzas: ${euros(income)} €`,
    `Gastos anotados en Finanzas: ${euros(expenses)} €`,
    "",
    "Archivos: facturas-emitidas.csv (libro de facturas emitidas) y movimientos.csv (ingresos y gastos).",
    "Se abren con Excel, Numbers o Google Sheets. No incluye facturas anuladas ni presupuestos.",
    "Recuerda enviar también a tu gestoría las facturas de tus gastos.",
  );
  return { "facturas-emitidas.csv": facturas, "movimientos.csv": movimientos, "LEEME-resumen.txt": lines.join("\r\n") + "\r\n" };
}
