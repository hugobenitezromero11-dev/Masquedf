import type { Block } from "@/lib/convert/blocks";
import type { Sheet } from "@/lib/convert/table";
import { formatCents } from "@/lib/money";
import { formatDate } from "@/lib/time";
import { STATUS_LABEL, TAX_LABEL, taxOf, type InvoiceRow } from "./invoice";
import type { Transaction } from "./finance";
import {
  countable,
  filingDeadline,
  inQuarter,
  quarterFigures,
  quarterLabel,
  vatIncluded,
  type Quarter,
  type QuarterFigures,
} from "./fiscal";

/**
 * «Envíalo a la gestoría»: todo el trimestre en un paquete. Aquí está la parte
 * pura (hojas de Excel, resumen y texto del email); el ZIP con los PDF se
 * monta en gestoria-zip.ts.
 */

export { previousQuarter, quarterLabel, quarterOf, type Quarter } from "./fiscal";

/** Facturas emitidas en el trimestre, por fecha y número. */
export function issuedInQuarter(invoices: InvoiceRow[], qt: Quarter): InvoiceRow[] {
  return countable(invoices)
    .filter((d) => inQuarter(d.issue_date, qt))
    .sort((a, b) => a.issue_date.localeCompare(b.issue_date) || a.number.localeCompare(b.number));
}

/** Importe para Excel: «1234.56» se guarda como número. */
const num = (cents: number) => (cents / 100).toFixed(2);

export function quarterSheets(invoices: InvoiceRow[], txs: Transaction[], qt: Quarter, f = quarterFigures(invoices, txs, qt)): Sheet[] {
  const issued = issuedInQuarter(invoices, qt);
  const moves = txs.filter((t) => inQuarter(t.date, qt)).sort((a, b) => a.date.localeCompare(b.date));
  return [
    {
      name: "Facturas emitidas",
      rows: [
        ["Número", "Fecha", "Cliente", "NIF cliente", "Base imponible", "Impuesto", "Tipo (%)", "Cuota", "Retención IRPF (%)", "Retención", "Total", "Estado"],
        ...issued.map((d) => [
          d.number, d.issue_date, d.client.name, d.client.tax_id, num(d.subtotal_cents), TAX_LABEL[taxOf(d)], String(d.vat_rate),
          num(d.vat_cents), String(d.irpf_rate), num(d.irpf_cents), num(d.total_cents), STATUS_LABEL[d.status] ?? d.status,
        ]),
      ],
    },
    {
      name: "Ingresos y gastos",
      rows: [
        ["Fecha", "Tipo", "Categoría", "Descripción", "Importe", "IVA incluido (%)", "Cuota de IVA"],
        ...moves.map((t) => [
          t.date, t.kind === "ingreso" ? "Ingreso" : "Gasto", t.category, t.description, num(t.amount_cents),
          t.kind === "gasto" && t.vat_rate ? String(t.vat_rate) : "", t.kind === "gasto" && t.vat_rate ? num(vatIncluded(t.amount_cents, t.vat_rate)) : "",
        ]),
      ],
    },
    { name: "Resumen 303 y 130", rows: summaryRows(f) },
  ];
}

function summaryRows(f: QuarterFigures): string[][] {
  const rows: string[][] = [
    ["Concepto", "Importe (€)"],
    [`Trimestre`, quarterLabel(f.quarter)],
    ["Facturas emitidas", String(f.facturas)],
    ["Base imponible facturada", num(f.base_cents)],
    ["", ""],
    ["MODELO 303 (IVA del trimestre)", ""],
    ...f.m303.devengado.map((r) => [`IVA devengado al ${r.rate} % (base ${num(r.base_cents).replace(".", ",")} €)`, num(r.cuota_cents)]),
    ["Total IVA devengado", num(f.m303.devengado_cents)],
    ["IVA soportado deducible (gastos con IVA indicado)", num(f.m303.soportado_cents)],
    ["Resultado estimado del 303", num(f.m303.resultado_cents)],
  ];
  if (f.igic) {
    rows.push(["", ""], ["IGIC (modelo 420 de Canarias)", ""]);
    for (const r of f.igic.devengado) rows.push([`IGIC al ${r.rate} %`, num(r.cuota_cents)]);
    rows.push(["Total IGIC repercutido", num(f.igic.devengado_cents)]);
  }
  const m = f.m130;
  rows.push(
    ["", ""],
    ["MODELO 130 (pago fraccionado de IRPF, acumulado del año)", ""],
    ["Ingresos computables", num(m.ingresos_cents)],
    ["Gastos deducibles", num(m.gastos_cents)],
    ["Rendimiento neto", num(m.rendimiento_cents)],
    ["20 % del rendimiento", num(m.veinte_cents)],
    ["Retenciones que te han practicado", num(m.retenciones_cents)],
    ["Pagos fraccionados de trimestres anteriores", num(m.pagos_anteriores_cents)],
    ["Resultado estimado del 130", num(m.resultado_cents)],
    ["", ""],
    ["Cálculo orientativo preparado con Masquedf. Revísalo con tu gestoría.", ""],
  );
  return rows;
}

/** Resumen del trimestre para el PDF del paquete. */
export function summaryBlocks(f: QuarterFigures, issued: InvoiceRow[], who: string): Block[] {
  const qt = quarterLabel(f.quarter);
  const eur = formatCents;
  const blocks: Block[] = [
    { t: "h", level: 1, text: `Resumen del trimestre ${qt}` },
    { t: "p", text: `${who ? `${who} · ` : ""}Preparado con Masquedf. Plazo para presentar los modelos: hasta el ${formatDate(filingDeadline(f.quarter))}.` },
    { t: "h", level: 2, text: "Modelo 303 · IVA" },
    {
      t: "table",
      rows: [
        ["Concepto", "Base", "Cuota"],
        ...f.m303.devengado.map((r) => [`IVA devengado al ${r.rate} %`, eur(r.base_cents), eur(r.cuota_cents)]),
        ["Total IVA devengado", "", eur(f.m303.devengado_cents)],
        ["IVA soportado deducible", "", eur(f.m303.soportado_cents)],
        [f.m303.resultado_cents >= 0 ? "Resultado estimado (a ingresar)" : "Resultado estimado (a compensar)", "", eur(f.m303.resultado_cents)],
      ],
    },
  ];
  if (f.m303.gastos_sin_iva > 0) {
    blocks.push({ t: "p", text: `Hay ${f.m303.gastos_sin_iva} gasto(s) sin IVA indicado: si llevaban IVA, el soportado será mayor. Adjunta sus facturas.` });
  }
  if (f.igic) {
    blocks.push(
      { t: "h", level: 2, text: "IGIC · modelo 420 (Canarias)" },
      { t: "table", rows: [["Tipo", "Base", "Cuota"], ...f.igic.devengado.map((r) => [`${r.rate} %`, eur(r.base_cents), eur(r.cuota_cents)]), ["Total IGIC repercutido", "", eur(f.igic.devengado_cents)]] },
    );
  }
  const m = f.m130;
  blocks.push(
    { t: "h", level: 2, text: "Modelo 130 · pago fraccionado de IRPF" },
    { t: "p", text: `Importes acumulados del 1 de enero al final del ${qt} (estimación directa).` },
    {
      t: "table",
      rows: [
        ["Concepto", "Importe"],
        ["Ingresos computables", eur(m.ingresos_cents)],
        ["Gastos deducibles", eur(m.gastos_cents)],
        ["Rendimiento neto", eur(m.rendimiento_cents)],
        ["20 % del rendimiento", eur(m.veinte_cents)],
        ["Retenciones que te han practicado", `-${eur(m.retenciones_cents)}`],
        ["Pagos de trimestres anteriores", `-${eur(m.pagos_anteriores_cents)}`],
        ["Resultado estimado (a ingresar)", eur(m.resultado_cents)],
      ],
    },
    { t: "h", level: 2, text: `Facturas emitidas (${issued.length})` },
    issued.length
      ? { t: "table", rows: [["Número", "Fecha", "Cliente", "Base", "Impuesto", "Retención", "Total"], ...issued.map((d) => [d.number, formatDate(d.issue_date), d.client.name, eur(d.subtotal_cents), eur(d.vat_cents), eur(d.irpf_cents), eur(d.total_cents)])] }
      : { t: "p", text: "No hay facturas emitidas en este trimestre." },
    { t: "hr" },
    { t: "p", text: "Cálculo orientativo hecho a partir de las facturas y los gastos anotados en Masquedf. No incluye facturas anuladas ni presupuestos. Revísalo con tu gestoría antes de presentar los modelos." },
  );
  return blocks;
}

/** Texto del email a la gestoría. */
export function gestoriaEmailText(f: QuarterFigures, who: string, files: number): string {
  const qt = quarterLabel(f.quarter);
  return [
    "Hola,",
    "",
    `Te envío la documentación del trimestre ${qt}${who ? ` de ${who}` : ""}.`,
    "",
    "En el ZIP adjunto van:",
    `· ${f.facturas === 1 ? "La factura emitida" : `Las ${f.facturas} facturas emitidas`} en PDF.`,
    "· El libro de facturas emitidas y el listado de ingresos y gastos en Excel.",
    "· Un resumen con el cálculo orientativo del 303 y el 130.",
    "",
    `Resumen rápido: base facturada ${formatCents(f.base_cents)}, IVA devengado ${formatCents(f.m303.devengado_cents)}, IVA soportado ${formatCents(f.m303.soportado_cents)}, retenciones ${formatCents(f.retenciones_cents)}.`,
    "",
    "Cualquier cosa, respóndeme a este mismo correo.",
    "",
    "Un saludo,",
    who || "",
    "",
    `(${files} archivos preparados con Masquedf · masquedf.es)`,
  ].join("\n");
}
