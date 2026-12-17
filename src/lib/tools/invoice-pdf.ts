/**
 * Factura o presupuesto → PDF (A4) con pdf-lib, en el servidor. Mismo aspecto
 * que la plantilla «Moderna» de la web: cabecera con el color y el logo del
 * emisor, partes, conceptos, totales, forma de pago y notas. Lo usan la
 * descarga del documento, el enlace público de los presupuestos y el paquete
 * para la gestoría.
 */
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFImage, type PDFPage, type RGB } from "pdf-lib";
import { makeSanitizer, wrap } from "@/lib/convert/pdf-writer";
import { formatCents } from "@/lib/money";
import { formatDate } from "@/lib/time";
import { lineTotalCents, TAX_LABEL, taxOf, type InvoiceLine, type InvoiceRow, type Issuer, type Party } from "./invoice";
import { formatIban, initials, inkFor, textOn } from "./invoice-brand";
import { issuerOf } from "./invoice-defaults";

const A4 = { w: 595.28, h: 841.89 };
const M = 48;
const INK = rgb(0.06, 0.09, 0.16);
const BODY = rgb(0.2, 0.25, 0.33);
const MUTED = rgb(0.39, 0.45, 0.55);
const RULE = rgb(0.89, 0.91, 0.94);

export type PdfDoc = Pick<
  InvoiceRow,
  "kind" | "number" | "issue_date" | "due_date" | "client" | "lines" | "tax" | "vat_rate" | "irpf_rate" | "notes" | "subtotal_cents" | "vat_cents" | "irpf_cents" | "total_cents"
> & { issuer: Partial<Issuer> & Party };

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

export async function invoicePdf(d: PdfDoc): Promise<Uint8Array> {
  const issuer = issuerOf(d.issuer);
  const isInvoice = d.kind === "factura";
  const title = isInvoice ? "Factura" : "Presupuesto";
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
    if (y - h < M + 24) {
      page = pdf.addPage([A4.w, A4.h]);
      y = A4.h - M;
    }
  };

  /* ── Cabecera de color ─────────────────────────────────────────────── */
  const headH = 104;
  page.drawRectangle({ x: 0, y: A4.h - headH, width: A4.w, height: headH, color: accent });
  let nameX = M;
  const midY = A4.h - headH / 2;
  if (logo) {
    const box = 64;
    const scale = Math.min((box - 12) / logo.width, (box - 12) / logo.height);
    const w = logo.width * scale;
    const h = logo.height * scale;
    const boxW = Math.max(box, w + 12);
    page.drawRectangle({ x: M, y: midY - box / 2, width: boxW, height: box, color: rgb(1, 1, 1) });
    page.drawImage(logo, { x: M + (boxW - w) / 2, y: midY - h / 2, width: w, height: h });
    nameX = M + boxW + 14;
  } else {
    const r = 24;
    page.drawCircle({ x: M + r, y: midY, size: r, color: rgb(1, 1, 1), opacity: 0.2 });
    const ini = sb(initials(display));
    page.drawText(ini, { x: M + r - B.widthOfTextAtSize(ini, 16) / 2, y: midY - 6, size: 16, font: B, color: on });
    nameX = M + 2 * r + 14;
  }
  const rightW = 170;
  const nameMax = A4.w - M - rightW - nameX - 10;
  text(lines(display, B, 17, nameMax)[0] ?? "", nameX, midY + 2, 17, B, on);
  const contact = [issuer.website, issuer.phone, issuer.email].filter(Boolean).join("  ·  ");
  if (contact) text(lines(contact, R, 8, nameMax)[0] ?? "", nameX, midY - 13, 8, R, on);
  right(title.toUpperCase().split("").join(" "), A4.w - M, midY + 14, 8, B, on);
  right(d.number || "—", A4.w - M, midY - 8, 20, B, on);
  y = A4.h - headH - 30;

  /* ── Partes y fechas ───────────────────────────────────────────────── */
  const colW = (width - 170 - 24) / 2;
  const party = (label: string, p: Party | Issuer, x: number, withTrade: boolean) => {
    let yy = y;
    text(label.toUpperCase(), x, yy, 7.5, B, ink);
    yy -= 15;
    for (const l of lines(p.name || "—", B, 10.5, colW)) {
      text(l, x, yy, 10.5, B, INK);
      yy -= 13;
    }
    const trade = withTrade && "trade_name" in p && p.trade_name && p.trade_name !== p.name ? p.trade_name : "";
    const rows = [trade, p.tax_id ? `NIF/CIF: ${p.tax_id}` : "", ...(p.address ? p.address.split(/\r?\n/) : []), withTrade ? "" : p.email].filter(Boolean);
    for (const r of rows) {
      for (const l of lines(r, R, 9, colW)) {
        text(l, x, yy, 9, R, BODY);
        yy -= 12;
      }
    }
    return yy;
  };
  const yA = party("De", issuer, M, true);
  const yB = party(isInvoice ? "Facturar a" : "Para", d.client, M + colW + 12, false);
  // Caja con fechas y total.
  const boxX = A4.w - M - 170;
  const boxTop = y + 10;
  const boxH = d.due_date ? 92 : 78;
  page.drawRectangle({ x: boxX, y: boxTop - boxH, width: 170, height: boxH, color: tint(issuer.color, 0.08) });
  let by = boxTop - 18;
  const dateRow = (k: string, v: string) => {
    text(k, boxX + 12, by, 8.5, R, MUTED);
    right(v, boxX + 158, by, 8.5, B, INK);
    by -= 13;
  };
  dateRow("Fecha", formatDate(d.issue_date) || "—");
  if (d.due_date) dateRow(isInvoice ? "Vencimiento" : "Válido hasta", formatDate(d.due_date));
  by -= 4;
  right(isInvoice ? "TOTAL A PAGAR" : "TOTAL", boxX + 158, by, 7.5, B, ink);
  right(formatCents(d.total_cents), boxX + 158, by - 20, 17, B, INK);
  y = Math.min(yA, yB, boxTop - boxH) - 18;
  page.drawLine({ start: { x: M, y }, end: { x: A4.w - M, y }, thickness: 0.6, color: RULE });
  y -= 22;

  /* ── Conceptos ─────────────────────────────────────────────────────── */
  const cQty = A4.w - M - 210;
  const cPrice = A4.w - M - 100;
  const cAmount = A4.w - M - 8;
  const descMax = cQty - 40 - (M + 8);
  const tableHead = () => {
    page.drawRectangle({ x: M, y: y - 8, width, height: 24, color: tint(issuer.color, 0.1) });
    text("CONCEPTO", M + 8, y, 7.5, B, ink);
    right("CANT.", cQty, y, 7.5, B, ink);
    right("PRECIO", cPrice, y, 7.5, B, ink);
    right("IMPORTE", cAmount, y, 7.5, B, ink);
    y -= 28;
  };
  tableHead();
  for (const l of d.lines as InvoiceLine[]) {
    const desc = lines(l.description || "Sin descripción", R, 9.5, descMax);
    const h = (desc.length - 1) * 12.5 + 22;
    if (y - h < M + 24) {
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
  if (d.irpf_rate > 0) totRow(`Retención IRPF (${d.irpf_rate} %)`, `-${formatCents(d.irpf_cents)}`);
  y -= 10;
  page.drawRectangle({ x: tX - 8, y: y - 10, width: A4.w - M - tX + 8, height: 28, color: accent });
  text(isInvoice ? "Total a pagar" : "Total", tX, y, 11, B, on);
  right(formatCents(d.total_cents), A4.w - M - 8, y, 12, B, on);
  y -= 44;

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
  if (isInvoice && (issuer.iban || d.due_date)) {
    block("Forma de pago", [
      issuer.iban ? `Transferencia bancaria: ${formatIban(issuer.iban)}` : "Según lo acordado",
      ...(d.due_date ? [`Vencimiento: ${formatDate(d.due_date)}`] : []),
    ]);
  }
  const notes = [
    ...(d.notes ? d.notes.split(/\r?\n/) : []),
    ...(d.vat_rate === 0 ? [`Operación sin ${tax}.`] : []),
  ];
  block("Notas", notes);

  /* ── Pie y numeración de páginas ───────────────────────────────────── */
  const pages = pdf.getPages();
  pages.forEach((p, i) => {
    if (issuer.footer) {
      const f = wrap(sr(issuer.footer), R, 7.5, width)[0] ?? "";
      p.drawText(f, { x: (A4.w - R.widthOfTextAtSize(f, 7.5)) / 2, y: M - 8, size: 7.5, font: R, color: MUTED });
    }
    if (pages.length > 1) {
      const n = `${i + 1} / ${pages.length}`;
      p.drawText(n, { x: A4.w - M - R.widthOfTextAtSize(n, 7.5), y: M - 22, size: 7.5, font: R, color: MUTED });
    }
  });

  return pdf.save();
}

/** Nombre de archivo seguro: «Factura F-2026-0001.pdf». */
export function pdfFileName(d: Pick<InvoiceRow, "kind" | "number">): string {
  const n = d.number.replace(/[^\w.-]+/g, "_").slice(0, 60) || "documento";
  return `${d.kind === "factura" ? "Factura" : "Presupuesto"} ${n}.pdf`;
}
