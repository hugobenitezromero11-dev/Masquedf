import { NextResponse } from "next/server";
import { cleanPath, deviceOf, isBot } from "@/lib/analytics/events";
import { recordEvent, visitorId } from "@/lib/analytics/store";
import { ACCENTS } from "@/lib/tools/invoice-brand";
import { computeTotals, IRPF_RATES, TAX_RATES, type DocKind, type InvoiceLine, type TaxKind } from "@/lib/tools/invoice";
import { invoicePdf, pdfFileName } from "@/lib/tools/invoice-pdf";

/**
 * PDF del generador de facturas gratis. El navegador envía un formulario normal
 * (POST) y recibe el PDF como descarga: funciona en el móvil y en los navegadores
 * de Instagram/WhatsApp, donde «Imprimir» o las descargas por JavaScript fallan.
 * No se guarda nada: se genera y se devuelve.
 */

const WATERMARK = "Hecha gratis con masquedf.es";
const MAX_BODY = 60_000;

const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0);
const date = (v: unknown) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : "");
const obj = (v: unknown): Record<string, unknown> => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});

export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  const raw = form?.get("doc");
  if (typeof raw !== "string" || raw.length > MAX_BODY) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  let d: Record<string, unknown>;
  try {
    d = obj(JSON.parse(raw));
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  const kind: DocKind = d.kind === "presupuesto" ? "presupuesto" : "factura";
  const tax: TaxKind = d.tax === "igic" ? "igic" : "iva";
  const vat = TAX_RATES[tax].includes(num(d.vat_rate)) ? num(d.vat_rate) : TAX_RATES[tax][0];
  const irpf = (IRPF_RATES as readonly number[]).includes(num(d.irpf_rate)) ? num(d.irpf_rate) : 0;
  const lines: InvoiceLine[] = (Array.isArray(d.lines) ? d.lines : []).slice(0, 30).map((l) => {
    const o = obj(l);
    return {
      description: str(o.description, 300) || "—",
      quantity: Math.min(Math.max(num(o.quantity), 0), 1e6),
      unit_price_cents: Math.round(Math.min(Math.max(num(o.unit_price_cents), -1e11), 1e11)),
    };
  });
  const i = obj(d.issuer);
  const c = obj(d.client);
  const color = ACCENTS.some((a) => a.hex === i.color) ? (i.color as string) : ACCENTS[0].hex;
  const issue = date(d.issue_date) || new Date().toISOString().slice(0, 10);

  const doc = {
    kind,
    number: str(d.number, 40) || (kind === "factura" ? "F-0001" : "P-0001"),
    issue_date: issue,
    due_date: date(d.due_date),
    issuer: {
      name: str(i.name, 120),
      tax_id: str(i.tax_id, 30),
      address: str(i.address, 300),
      email: str(i.email, 120),
      phone: str(i.phone, 40),
      iban: str(i.iban, 40),
      color,
      footer: "Documento creado gratis con Masquedf · masquedf.es",
    },
    client: { name: str(c.name, 120), tax_id: str(c.tax_id, 30), address: str(c.address, 300), email: str(c.email, 120) },
    lines,
    tax,
    vat_rate: vat,
    irpf_rate: irpf,
    notes: str(d.notes, 1000),
    ...computeTotals(lines, vat, irpf),
  };

  const pdf = await invoicePdf(doc, { watermark: WATERMARK });
  await countDownload(req).catch(() => {});
  const name = pdfFileName(doc);
  return new NextResponse(pdf as unknown as BodyInit, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${name.replace(/"/g, "")}"; filename*=UTF-8''${encodeURIComponent(name)}`,
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}

/** Cuenta la descarga para el panel de estadísticas («Hacen una factura gratis»). Sin datos personales. */
async function countDownload(req: Request) {
  const ua = req.headers.get("user-agent") ?? "";
  if (isBot(ua)) return;
  let path = "/herramientas-gratis/generador-facturas";
  try {
    const from = new URL(req.headers.get("referer") ?? "");
    if (from.host === new URL(req.url).host) path = cleanPath(from.pathname) ?? path;
  } catch {
    /* sin referer: ruta por defecto */
  }
  const ip = req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "0.0.0.0";
  await recordEvent({ kind: "click", path, name: "Factura gratis (PDF)", ref: "directo", device: deviceOf(ua) }, visitorId(ip, ua));
}
