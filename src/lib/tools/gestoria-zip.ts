import { zipSync } from "fflate";
import { blocksToPdf } from "@/lib/convert/pdf-writer";
import { writeXlsx } from "@/lib/convert/xlsx-writer";
import type { Transaction } from "./finance";
import { quarterFigures, quarterLabel, type Quarter, type QuarterFigures } from "./fiscal";
import { issuedInQuarter, quarterSheets, summaryBlocks } from "./gestoria";
import type { InvoiceRow } from "./invoice";
import { invoicePdf, pdfFileName } from "./invoice-pdf";

export type QuarterZip = { zip: Uint8Array; filename: string; files: number; figures: QuarterFigures; who: string };

/**
 * El paquete del trimestre: facturas en PDF, libro en Excel y resumen del
 * 303 y el 130 en PDF, todo en un ZIP.
 */
export async function buildQuarterZip(invoices: InvoiceRow[], txs: Transaction[], qt: Quarter, qrUrls: Map<string, string> = new Map()): Promise<QuarterZip> {
  const figures = quarterFigures(invoices, txs, qt);
  const issued = issuedInQuarter(invoices, qt);
  const last = [...invoices].sort((a, b) => (b.created_at ?? "").localeCompare(a.created_at ?? ""))[0];
  const who = last ? last.issuer.trade_name || last.issuer.name || "" : "";
  const label = quarterLabel(qt).replace(" ", "-");

  const files: Record<string, Uint8Array> = {};
  files[`Resumen ${label} (303 y 130).pdf`] = await blocksToPdf(summaryBlocks(figures, issued, who), { title: `Resumen ${quarterLabel(qt)}` });
  files[`Libro ${label} (facturas, ingresos y gastos).xlsx`] = writeXlsx(quarterSheets(invoices, txs, qt, figures));
  const used = new Set<string>();
  for (const d of issued) {
    let name = pdfFileName(d);
    for (let k = 2; used.has(name); k++) name = pdfFileName(d).replace(/\.pdf$/, ` (${k}).pdf`);
    used.add(name);
    files[`Facturas emitidas/${name}`] = await invoicePdf(d, { qrUrl: qrUrls.get(d.id) });
  }
  // Los PDF y el Excel ya van comprimidos: nivel bajo para ir rápido.
  const zip = zipSync(files, { level: 1 });
  return { zip, filename: `masquedf-gestoria-${label}.zip`, files: Object.keys(files).length, figures, who };
}
