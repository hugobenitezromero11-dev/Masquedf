/**
 * Factura o presupuesto → PDF (A4) con pdf-lib, en el servidor. Mismo aspecto
 * que la plantilla «Moderna» de la web: emisor y logo arriba a la izquierda;
 * título, datos del documento y QR VERI*FACTU arriba a la derecha; cliente,
 * conceptos, totales, forma de pago, notas y pie con los datos legales. Lo usan la
 * descarga del documento, el enlace público de los presupuestos y el paquete
 * para la gestoría.
 */
import { PDFDocument, StandardFonts, degrees, rgb, type PDFFont, type PDFImage, type PDFPage, type RGB } from "pdf-lib";
import { makeSanitizer, wrap } from "@/lib/convert/pdf-writer";
import { formatCents } from "@/lib/money";
import { formatDate } from "@/lib/time";
import { lineTotalCents, TAX_LABEL, taxOf, type InvoiceLine, type InvoiceRow, type Issuer, type Party } from "./invoice";
import { formatIban, initials, inkFor, payLink, textOn } from "./invoice-brand";
import { issuerOf } from "./invoice-defaults";
import { qrMatrix } from "@/lib/verifactu/qr";

const A4 = { w: 595.28, h: 841.89 };
const M = 48;
const INK = rgb(0.06, 0.09, 0.16);
const BODY = rgb(0.2, 0.25, 0.33);
const MUTED = rgb(0.39, 0.45, 0.55);
const RULE = rgb(0.89, 0.91, 0.94);

export type PdfDoc = Pick<
  InvoiceRow,
  "kind" | "number" | "issue_date" | "due_date" | "client" | "lines" | "tax" | "vat_rate" | "irpf_rate" | "notes" | "subtotal_cents" | "vat_cents" | "irpf_cents" | "total_cents"
> & { issuer: Partial<Issuer> & Party; rectifica?: { number: string; issue_date: string } | null };

/** VERI*FACTU: URL del QR tributario que va al principio de la factura. */
export type PdfOptions = { qrUrl?: string | null; /** Marca de agua discreta en diagonal (factura gratis). */ watermark?: string };

const hex = (h: string): RGB => rgb(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255);
/** Mezcla el color con blanco (a = opacidad del color). */
const tint = (h: string, a: number): RGB => {
  const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  return rgb(...(c.map((v) => 1 - a + v * a) as [number, number, number]));
};

function dataUrlBytes(url: string): { type: "png" | "jpeg"; bytes: Uint8Array } | null {
  const m = /^data:image\/(png|jpeg);base64,(.+)$/.exec(url);
  if (!m) return null;
  try {
    const bin = atob(m[2]);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return { type: m[1] as "png" | "jpeg", bytes };
  } catch {
    return null;
  }
}

const qty = (n: number) => String(n).replace(".", ",");

export async function invoicePdf(d: PdfDoc, opts: PdfOptions = {}): Promise<Uint8Array> {
  const issuer = issuerOf(d.issuer);
  const isInvoice = d.kind === "factura";
  const title = !isInvoice ? "Presupuesto" : d.rectifica ? "Factura rectificativa" : "Factura";
  const display = issuer.trade_name || issuer.name || "Tu negocio";
  const tax = TAX_LABEL[taxOf(d)];

  const pdf = await PDFDocument.create();
  pdf.setTitle(`${title} ${d.number}`);
  pdf.setAuthor(display);
  pdf.setProducer("Masquedf");
  pdf.setCreator("Masquedf · facturas");
  const R = await pdf.embedFont(StandardFonts.Helvetica);
  const B = await pdf.embedFont(StandardFonts.HelveticaBold);
  const sr = makeSanitizer(R);
  const sb = makeSanitizer(B);
  const S = (f: PDFFont) => (f === B ? sb : sr);

  let logo: PDFImage | null = null;
  const raw = issuer.logo ? dataUrlBytes(issuer.logo) : null;
  if (raw) {
    try {
      logo = raw.type === "png" ? await pdf.embedPng(raw.bytes) : await pdf.embedJpg(raw.bytes);
    } catch {
      logo = null;
    }
  }

  const accent = hex(issuer.color);
  const on = hex(textOn(issuer.color));
  const ink = hex(inkFor(issuer.color));
  const width = A4.w - 2 * M;

  let page: PDFPage = pdf.addPage([A4.w, A4.h]);
  let y = A4.h;

  const text = (s: string, x: number, yy: number, size: number, font: PDFFont = R, color: RGB = BODY) =>
    page.drawText(S(font)(s), { x, y: yy, size, font, color });
  const right = (s: string, xRight: number, yy: number, size: number, font: PDFFont = R, color: RGB = BODY) => {
    const t = S(font)(s);
    page.drawText(t, { x: xRight - font.widthOfTextAtSize(t, size), y: yy, size, font, color });
  };
  const lines = (s: string, font: PDFFont, size: number, max: number) => wrap(S(font)(s), font, size, max);
  const ensure = (h: number) => {
    if (y - h < M + 36) {
      page = pdf.addPage([A4.w, A4.h]);
      y = A4.h - M;
    }
  };

  /* ── Cabecera: emisor a la izquierda; título, datos y QR a la derecha ── */
  page.drawRectangle({ x: 0, y: A4.h - 5, width: A4.w, height: 5, color: accent });
  const top = A4.h - M + 4;

  // QR tributario (VERI*FACTU): al principio de la factura, 30 mm.
  let qrBottom = top;
  const qrSize = opts.qrUrl ? 85 : 0;
  if (opts.qrUrl) {
    const m = qrMatrix(opts.qrUrl);
    const cell = qrSize / m.length;
    const qx = A4.w - M - qrSize;
    text("QR tributario:", qx, top - 6, 7, B, INK);
    const qTop = top - 12;
    m.forEach((row, r) =>
      row.forEach((on, c) => {
        if (on) page.drawRectangle({ x: qx + c * cell, y: qTop - (r + 1) * cell, width: cell, height: cell, color: rgb(0, 0, 0) });
      }),
    );
    const vf = "VERI*FACTU";
    text(vf, qx + qrSize / 2 - B.widthOfTextAtSize(vf, 8) / 2, qTop - qrSize - 11, 8, B, INK);
    qrBottom = qTop - qrSize - 14;
  }

  // Título y datos del documento.
  const metaR = opts.qrUrl ? A4.w - M - qrSize - 18 : A4.w - M;
  const metaW = 160;
  let my = top - 18;
  right(title.toUpperCase(), metaR, my, title.length > 12 ? 15 : 20, B, ink);
  my -= 22;
  const meta = (k: string, v: string, bold = false) => {
    text(k, metaR - metaW, my, 8.5, R, MUTED);
    right(v, metaR, my, bold ? 9.5 : 8.5, bold ? B : R, INK);
    my -= 13.5;
  };
  meta(isInvoice ? "Nº de factura" : "Nº de presupuesto", d.number || "—", true);
  meta("Fecha de emisión", formatDate(d.issue_date) || "—");
  if (d.due_date) meta(isInvoice ? "Vencimiento" : "Válido hasta", formatDate(d.due_date));
  if (d.rectifica) meta("Rectifica a", `${d.rectifica.number} (${formatDate(d.rectifica.issue_date)})`);

  // Emisor.
  const leftW = metaR - metaW - 24 - M;
  let ly = top;
  if (logo) {
    const scale = Math.min(150 / logo.width, 46 / logo.height, 1);
    const w = logo.width * scale;
    const h = logo.height * scale;
    page.drawImage(logo, { x: M, y: ly - h, width: w, height: h });
    ly -= h + 16;
  } else {
    page.drawRectangle({ x: M, y: ly - 36, width: 36, height: 36, color: accent });
    const ini = sb(initials(display));
    page.drawText(ini, { x: M + 18 - B.widthOfTextAtSize(ini, 13) / 2, y: ly - 22.5, size: 13, font: B, color: on });
    ly -= 36 + 16;
  }
  for (const l of lines(display, B, 12, leftW)) {
    text(l, M, ly, 12, B, INK);
    ly -= 14;
  }
  const issuerRows = [
    issuer.trade_name && issuer.name && issuer.trade_name !== issuer.name ? issuer.name : "",
    issuer.tax_id ? `NIF: ${issuer.tax_id}` : "",
    ...(issuer.address ? issuer.address.split(/\r?\n/) : []),
    [issuer.email, issuer.phone].filter(Boolean).join("  ·  "),
    issuer.website,
  ].filter(Boolean) as string[];
  for (const r of issuerRows) {
    for (const l of lines(r, R, 8.5, leftW)) {
      text(l, M, ly, 8.5, R, BODY);
      ly -= 11.5;
    }
  }
  y = Math.min(ly, my, qrBottom) - 14;
  page.drawLine({ start: { x: M, y }, end: { x: A4.w - M, y }, thickness: 0.6, color: RULE });
  y -= 24;

  /* ── Cliente e importe ─────────────────────────────────────────────── */
  const cliW = width * 0.56;
  const sumX = M + cliW + 20;
  const sumW = A4.w - M - sumX;
  let cy = y;
  text((isInvoice ? "Facturar a" : "Presupuesto para").toUpperCase(), M, cy, 7.5, B, ink);
  cy -= 16;
  for (const l of lines(d.client.name || "—", B, 10.5, cliW)) {
    text(l, M, cy, 10.5, B, INK);
    cy -= 13;
  }
  const clientRows = [d.client.tax_id ? `NIF: ${d.client.tax_id}` : "", ...(d.client.address ? d.client.address.split(/\r?\n/) : []), d.client.email].filter(Boolean);
  for (const r of clientRows) {
    for (const l of lines(r, R, 9, cliW)) {
      text(l, M, cy, 9, R, BODY);
      cy -= 12;
    }
  }
  const boxH = 62;
  page.drawRectangle({ x: sumX, y: y + 10 - boxH, width: sumW, height: boxH, color: tint(issuer.color, 0.07) });
  page.drawRectangle({ x: sumX, y: y + 10 - boxH, width: 3, height: boxH, color: accent });
  text((isInvoice ? "Total a pagar" : "Importe total").toUpperCase(), sumX + 14, y - 4, 7.5, B, ink);
  text(formatCents(d.total_cents), sumX + 14, y - 26, 18, B, INK);
  if (d.due_date) text(`${isInvoice ? "Vence el" : "Válido hasta el"} ${formatDate(d.due_date)}`, sumX + 14, y - 41, 8, R, MUTED);
  y = Math.min(cy, y + 10 - boxH) - 26;

  /* ── Conceptos ─────────────────────────────────────────────────────── */
  const cQty = A4.w - M - 210;
  const cPrice = A4.w - M - 100;
  const cAmount = A4.w - M - 8;
  const descMax = cQty - 40 - (M + 8);
  const tableHead = () => {
    page.drawLine({ start: { x: M, y: y + 12 }, end: { x: A4.w - M, y: y + 12 }, thickness: 1.2, color: accent });
    text("DESCRIPCIÓN", M + 8, y, 7.5, B, MUTED);
    right("CANTIDAD", cQty, y, 7.5, B, MUTED);
    right("PRECIO UNIT.", cPrice, y, 7.5, B, MUTED);
    right("IMPORTE", cAmount, y, 7.5, B, MUTED);
    page.drawLine({ start: { x: M, y: y - 8 }, end: { x: A4.w - M, y: y - 8 }, thickness: 0.6, color: RULE });
    y -= 26;
  };
  tableHead();
  for (const l of d.lines as InvoiceLine[]) {
    const desc = lines(l.description || "Sin descripción", R, 9.5, descMax);
    const h = (desc.length - 1) * 12.5 + 22;
    if (y - h < M + 36) {
      ensure(h + 40);
      tableHead();
    }
    desc.forEach((t, i) => text(t, M + 8, y - i * 12.5, 9.5, R, INK));
    right(qty(l.quantity), cQty, y, 9.5);
    right(formatCents(l.unit_price_cents), cPrice, y, 9.5);
    right(formatCents(lineTotalCents(l)), cAmount, y, 9.5, B, INK);
    const bottom = y - (desc.length - 1) * 12.5 - 7;
    page.drawLine({ start: { x: M, y: bottom }, end: { x: A4.w - M, y: bottom }, thickness: 0.5, color: RULE });
    y = bottom - 15;
  }

  /* ── Totales ───────────────────────────────────────────────────────── */
  ensure(100);
  y -= 10;
  const tX = A4.w - M - 220;
  const totRow = (k: string, v: string) => {
    text(k, tX, y, 9.5, R, MUTED);
    right(v, A4.w - M - 8, y, 9.5, R, INK);
    y -= 15;
  };
  totRow("Base imponible", formatCents(d.subtotal_cents));
  totRow(`${tax} (${d.vat_rate} %)`, formatCents(d.vat_cents));
  if (d.irpf_rate > 0) {
    totRow("Total factura", formatCents(d.subtotal_cents + d.vat_cents));
    totRow(`Retención IRPF (${d.irpf_rate} %)`, formatCents(-d.irpf_cents));
  }
  y -= 4;
  page.drawLine({ start: { x: tX, y: y + 6 }, end: { x: A4.w - M, y: y + 6 }, thickness: 1, color: accent });
  y -= 12;
  text((isInvoice ? "Total a pagar" : "Total").toUpperCase(), tX, y, 9, B, INK);
  right(formatCents(d.total_cents), A4.w - M - 8, y - 1, 15, B, INK);
  y -= 46;

  /* ── Forma de pago y notas ─────────────────────────────────────────── */
  const block = (label: string, body: string[]) => {
    if (!body.length) return;
    ensure(30 + body.length * 12);
    text(label.toUpperCase(), M, y, 7.5, B, ink);
    y -= 15;
    for (const para of body) {
      for (const l of lines(para, R, 9, width)) {
        ensure(12);
        text(l, M, y, 9, R, BODY);
        y -= 12;
      }
    }
    y -= 12;
  };
  const pay = isInvoice ? payLink(issuer.pay_url, d.total_cents) : null;
  if (isInvoice && (issuer.iban || d.due_date || pay)) {
    block("Forma de pago", [
      ...(issuer.iban ? [`Transferencia bancaria: ${formatIban(issuer.iban)}`] : pay ? [] : ["Según lo acordado"]),
      ...(pay ? [`Pago online: ${pay}`] : []),
      ...(d.due_date ? [`Vencimiento: ${formatDate(d.due_date)}`] : []),
    ]);
  }
  const notes = [
    ...(d.notes ? d.notes.split(/\r?\n/) : []),
    ...(d.vat_rate === 0 ? [`Operación sin ${tax}.`] : []),
  ];
  block("Notas", notes);

  /* ── Pie: datos legales del emisor y numeración ───────────────────── */
  const pages = pdf.getPages();
  const legal = [issuer.name || display, issuer.tax_id ? `NIF ${issuer.tax_id}` : "", issuer.address.split(/\r?\n/).filter(Boolean).join(", ")].filter(Boolean).join(" · ");
  pages.forEach((p, i) => {
    if (opts.watermark) {
      const w = sb(opts.watermark.toUpperCase());
      const size = 26;
      const tw = B.widthOfTextAtSize(w, size);
      const a = (24 * Math.PI) / 180;
      // Centrada en la página y girada 24°: se corrige el origen para que el centro del texto quede en el centro.
      p.drawText(w, {
        x: A4.w / 2 - (Math.cos(a) * tw) / 2 + (Math.sin(a) * size) / 2,
        y: A4.h / 2 - (Math.sin(a) * tw) / 2 - (Math.cos(a) * size) / 2,
        size,
        font: B,
        color: INK,
        opacity: 0.05,
        rotate: degrees(24),
      });
    }
    if (issuer.footer) {
      const f = wrap(sr(issuer.footer), R, 7.5, width)[0] ?? "";
      p.drawText(f, { x: (A4.w - R.widthOfTextAtSize(f, 7.5)) / 2, y: M - 4, size: 7.5, font: R, color: MUTED });
    }
    p.drawLine({ start: { x: M, y: M - 12 }, end: { x: A4.w - M, y: M - 12 }, thickness: 0.5, color: RULE });
    const n = `Página ${i + 1} de ${pages.length}`;
    const nw = R.widthOfTextAtSize(n, 7);
    const l = wrap(sr(legal), R, 7, width - nw - 20)[0] ?? "";
    p.drawText(l, { x: M, y: M - 24, size: 7, font: R, color: MUTED });
    p.drawText(n, { x: A4.w - M - nw, y: M - 24, size: 7, font: R, color: MUTED });
  });

  return pdf.save();
}

/** Nombre de archivo seguro: «Factura F-2026-0001.pdf». */
export function pdfFileName(d: Pick<InvoiceRow, "kind" | "number">): string {
  const n = d.number.replace(/[^\w.-]+/g, "_").slice(0, 60) || "documento";
  return `${d.kind === "factura" ? "Factura" : "Presupuesto"} ${n}.pdf`;
}
