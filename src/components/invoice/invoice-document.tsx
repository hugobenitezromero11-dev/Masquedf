/* eslint-disable @next/next/no-img-element -- el logo es un data URL del propio usuario */
import type { CSSProperties, ReactNode } from "react";
import { formatCents } from "@/lib/money";
import { formatDate } from "@/lib/time";
import { formatIban, inkFor, initials, payLink, textOn } from "@/lib/tools/invoice-brand";
import { lineTotalCents, TAX_LABEL, taxOf, type DocKind, type InvoiceLine, type Issuer, type Party, type TaxKind, type Totals } from "@/lib/tools/invoice";

/**
 * Documento de factura o presupuesto con tres plantillas profesionales.
 * Es un componente puro: lo usan la página del documento (servidor) y la
 * vista previa del formulario (cliente).
 */
export type DocView = {
  kind: DocKind;
  number: string;
  issue_date: string;
  due_date: string | null;
  issuer: Issuer;
  client: Party;
  lines: InvoiceLine[];
  /** IVA si se omite. */
  tax?: TaxKind;
  vat_rate: number;
  irpf_rate: number;
  notes: string;
  totals: Totals;
  /** VERI*FACTU: QR tributario (SVG) y su URL de cotejo. */
  verifactu?: { svg: string; url: string } | null;
  /** Rectificativa: factura que corrige. */
  rectifica?: { number: string; issue_date: string } | null;
};

const qty = (n: number) => String(n).replace(".", ",");
/** Color con transparencia: "#4f46e5" + 0.08 → "#4f46e514". */
const tint = (hex: string, a: number) =>
  hex +
  Math.round(a * 255)
    .toString(16)
    .padStart(2, "0");

function Logo({ issuer, size = "md", onColor }: { issuer: Issuer; size?: "md" | "lg"; onColor?: string }) {
  const display = issuer.trade_name || issuer.name || "Tu negocio";
  const big = size === "lg";
  if (issuer.logo) {
    return <img src={issuer.logo} alt={`Logo de ${display}`} className={big ? "max-h-20 max-w-[240px] object-contain" : "max-h-14 max-w-[200px] object-contain"} />;
  }
  const bg = onColor ? "rgba(255,255,255,0.18)" : issuer.color;
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-xl font-display font-bold tracking-tight ${big ? "h-16 w-16 text-2xl" : "h-12 w-12 text-lg"}`}
      style={{ background: bg, color: onColor ?? textOn(issuer.color) }}
    >
      {initials(display)}
    </span>
  );
}

function Contact({ issuer, className, style }: { issuer: Issuer; className?: string; style?: CSSProperties }) {
  const bits = [issuer.website, issuer.phone, issuer.email].filter(Boolean);
  if (!bits.length) return null;
  return (
    <p className={className} style={style}>
      {bits.join("  ·  ")}
    </p>
  );
}

function PartyBlock({ title, p, ink, showTrade = false }: { title: string; p: Party | Issuer; ink: string; showTrade?: boolean }) {
  const trade = showTrade && "trade_name" in p && p.trade_name && p.trade_name !== p.name ? p.trade_name : "";
  return (
    <div className="min-w-0">
      <p className="text-[10px] font-bold uppercase tracking-[0.18em]" style={{ color: ink }}>
        {title}
      </p>
      <p className="mt-1.5 font-semibold text-slate-900">{p.name || "—"}</p>
      {trade && <p className="text-xs text-slate-500">{trade}</p>}
      {p.tax_id && <p className="text-sm text-slate-700">NIF/CIF: {p.tax_id}</p>}
      {p.address && <p className="whitespace-pre-line text-sm text-slate-700">{p.address}</p>}
      {p.email && !showTrade && <p className="text-sm text-slate-700">{p.email}</p>}
    </div>
  );
}

function LinesTable({ lines, head, headText, zebra }: { lines: InvoiceLine[]; head: string; headText: string; zebra?: string }) {
  return (
    <table className="w-full text-sm">
      <thead>
        <tr style={{ background: head, color: headText }}>
          <th scope="col" className="rounded-l-md py-2.5 pl-3 pr-2 text-left text-xs font-bold uppercase tracking-wider">
            Concepto
          </th>
          <th scope="col" className="px-2 py-2.5 text-right text-xs font-bold uppercase tracking-wider">
            Cant.
          </th>
          <th scope="col" className="px-2 py-2.5 text-right text-xs font-bold uppercase tracking-wider">
            Precio
          </th>
          <th scope="col" className="rounded-r-md py-2.5 pl-2 pr-3 text-right text-xs font-bold uppercase tracking-wider">
            Importe
          </th>
        </tr>
      </thead>
      <tbody>
        {lines.length === 0 && (
          <tr>
            <td colSpan={4} className="py-6 text-center text-slate-400">
              Añade conceptos para verlos aquí
            </td>
          </tr>
        )}
        {lines.map((l, i) => (
          <tr key={i} className="border-b border-slate-100" style={zebra && i % 2 ? { background: zebra } : undefined}>
            <td className="py-2.5 pl-3 pr-2 text-slate-800">{l.description || <span className="text-slate-400">Sin descripción</span>}</td>
            <td className="px-2 py-2.5 text-right tabular-nums text-slate-700">{qty(l.quantity)}</td>
            <td className="px-2 py-2.5 text-right tabular-nums text-slate-700">{formatCents(l.unit_price_cents)}</td>
            <td className="py-2.5 pl-2 pr-3 text-right font-medium tabular-nums text-slate-900">{formatCents(lineTotalCents(l))}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function TotalsBlock({ d, accent, variant }: { d: DocView; accent: string; variant: "band" | "rule" | "box" }) {
  const t = d.totals;
  const row = (label: string, value: ReactNode) => (
    <div className="flex justify-between gap-6 py-1">
      <dt className="text-slate-600">{label}</dt>
      <dd className="tabular-nums text-slate-900">{value}</dd>
    </div>
  );
  const totalLabel = d.kind === "factura" ? "Total a pagar" : "Total";
  return (
    <dl className="ml-auto w-full max-w-xs text-sm">
      {row("Base imponible", formatCents(t.subtotal_cents))}
      {row(`${TAX_LABEL[taxOf(d)]} (${d.vat_rate} %)`, formatCents(t.vat_cents))}
      {d.irpf_rate > 0 && row("Total factura", formatCents(t.subtotal_cents + t.vat_cents))}
      {d.irpf_rate > 0 && row(`Retención IRPF (${d.irpf_rate} %)`, formatCents(-t.irpf_cents))}
      {variant === "band" ? (
        <div className="mt-2 flex items-center justify-between gap-6 rounded-lg px-3 py-2.5 text-base font-bold" style={{ background: accent, color: textOn(accent) }}>
          <dt>{totalLabel}</dt>
          <dd className="tabular-nums">{formatCents(t.total_cents)}</dd>
        </div>
      ) : variant === "box" ? (
        <div className="mt-2 flex items-center justify-between gap-6 border-2 border-slate-900 px-3 py-2 text-base font-bold">
          <dt>{totalLabel}</dt>
          <dd className="tabular-nums">{formatCents(t.total_cents)}</dd>
        </div>
      ) : (
        <div className="mt-3 flex items-baseline justify-between gap-6 border-t pt-3" style={{ borderColor: accent }}>
          <dt className="text-xs font-bold uppercase tracking-[0.18em] text-slate-600">{totalLabel}</dt>
          <dd className="font-display text-2xl font-bold tabular-nums" style={{ color: inkFor(accent) }}>
            {formatCents(t.total_cents)}
          </dd>
        </div>
      )}
    </dl>
  );
}

function PaymentAndNotes({ d, ink, framed }: { d: DocView; ink: string; framed?: string }) {
  const i = d.issuer;
  const pay = d.kind === "factura" ? payLink(i.pay_url, d.totals.total_cents) : null;
  const hasPay = d.kind === "factura" && (i.iban || d.due_date || pay);
  if (!hasPay && !d.notes && d.vat_rate !== 0) return null;
  return (
    <div className="mt-8 grid gap-4 sm:grid-cols-2">
      {hasPay && (
        <section className="rounded-lg p-4 text-sm" style={{ background: framed ?? "#f8fafc" }}>
          <h3 className="text-[10px] font-bold uppercase tracking-[0.18em]" style={{ color: ink }}>
            Forma de pago
          </h3>
          {i.iban ? (
            <>
              <p className="mt-1.5 text-slate-700">Transferencia bancaria</p>
              <p className="font-mono text-[13px] font-semibold tracking-wide text-slate-900">{formatIban(i.iban)}</p>
            </>
          ) : pay ? null : (
            <p className="mt-1.5 text-slate-700">Según lo acordado</p>
          )}
          {pay && (
            <p className="mt-1.5 text-slate-700">
              Pago online:{" "}
              <a href={pay} target="_blank" rel="noopener noreferrer nofollow" className="break-all font-semibold underline" style={{ color: ink }}>
                {pay.replace(/^https:\/\//, "")}
              </a>
            </p>
          )}
          {d.due_date && <p className="mt-1 text-slate-600">Vencimiento: {formatDate(d.due_date)}</p>}
        </section>
      )}
      {(d.notes || d.vat_rate === 0) && (
        <section className="text-sm">
          <h3 className="text-[10px] font-bold uppercase tracking-[0.18em]" style={{ color: ink }}>
            Notas
          </h3>
          {d.notes && <p className="mt-1.5 whitespace-pre-line text-slate-700">{d.notes}</p>}
          {d.vat_rate === 0 && <p className="mt-1.5 text-xs text-slate-500">Operación sin {TAX_LABEL[taxOf(d)]}. Indica en las notas la causa de exención o no sujeción.</p>}
        </section>
      )}
    </div>
  );
}

function Footer({ issuer, ink }: { issuer: Issuer; ink?: string }) {
  if (!issuer.footer) return null;
  return (
    <p className="mt-10 border-t border-slate-200 pt-4 text-center text-xs text-slate-500" style={ink ? { borderColor: tint(ink, 0.3) } : undefined}>
      {issuer.footer}
    </p>
  );
}

function Dates({ d, align = "right" }: { d: DocView; align?: "right" | "left" }) {
  const isInvoice = d.kind === "factura";
  return (
    <dl className={`grid grid-cols-[auto_auto] gap-x-4 gap-y-0.5 text-sm ${align === "right" ? "justify-end text-right" : ""}`}>
      <dt className="text-slate-500">Fecha</dt>
      <dd className="font-medium text-slate-900">{formatDate(d.issue_date) || "—"}</dd>
      {d.due_date && (
        <>
          <dt className="text-slate-500">{isInvoice ? "Vencimiento" : "Válido hasta"}</dt>
          <dd className="font-medium text-slate-900">{formatDate(d.due_date)}</dd>
        </>
      )}
    </dl>
  );
}

/* ── Plantillas ─────────────────────────────────────────────────────────── */

/** Datos del documento en tabla etiqueta-valor, alineados a la derecha. */
function MetaTable({ d }: { d: DocView }) {
  const isInvoice = d.kind === "factura";
  const rows: [string, string, boolean?][] = [
    [isInvoice ? "Nº de factura" : "Nº de presupuesto", d.number || "—", true],
    ["Fecha de emisión", formatDate(d.issue_date) || "—"],
    ...(d.due_date ? [[isInvoice ? "Vencimiento" : "Válido hasta", formatDate(d.due_date)] as [string, string]] : []),
    ...(d.rectifica ? [["Rectifica a", `${d.rectifica.number} (${formatDate(d.rectifica.issue_date)})`] as [string, string]] : []),
  ];
  return (
    <dl className="mt-3 grid grid-cols-[auto_auto] justify-end gap-x-6 gap-y-1 text-sm">
      {rows.map(([k, v, strong]) => (
        <div key={k} className="contents">
          <dt className="text-slate-500">{k}</dt>
          <dd className={`text-right tabular-nums ${strong ? "font-semibold text-slate-900" : "text-slate-800"}`}>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function Moderna({ d }: { d: DocView }) {
  const i = d.issuer;
  const ink = inkFor(i.color);
  const isInvoice = d.kind === "factura";
  const title = !isInvoice ? "Presupuesto" : d.rectifica ? "Factura rectificativa" : "Factura";
  const display = i.trade_name || i.name || "Tu negocio";
  const legalName = i.trade_name && i.name && i.trade_name !== i.name ? i.name : "";
  const contact = [i.email, i.phone].filter(Boolean).join("  ·  ");
  return (
    <>
      <div className="h-1.5" style={{ background: i.color }} aria-hidden="true" />
      <div className="px-8 pb-8 pt-8 sm:px-12">
        <header className="flex flex-wrap items-start justify-between gap-x-8 gap-y-6 border-b border-slate-200 pb-7">
          <div className="min-w-0 max-w-xs">
            {i.logo ? (
              <Logo issuer={i} />
            ) : (
              <span aria-hidden="true" className="grid h-10 w-10 place-items-center rounded-md font-display text-sm font-bold" style={{ background: i.color, color: textOn(i.color) }}>
                {initials(display)}
              </span>
            )}
            <p className="mt-4 font-display text-lg font-bold text-slate-900">{display}</p>
            <div className="mt-0.5 space-y-0.5 text-[13px] leading-snug text-slate-600">
              {legalName && <p>{legalName}</p>}
              {i.tax_id && <p>NIF: {i.tax_id}</p>}
              {i.address && <p className="whitespace-pre-line">{i.address}</p>}
              {contact && <p>{contact}</p>}
              {i.website && <p>{i.website}</p>}
            </div>
          </div>
          <div className="ml-auto flex items-start gap-6">
            <div className="text-right">
              <h2 className="font-display text-3xl font-bold uppercase tracking-wide" style={{ color: ink }}>
                {title}
              </h2>
              <MetaTable d={d} />
            </div>
            {d.verifactu && <HeaderQr v={d.verifactu} />}
          </div>
        </header>

        <div className="grid gap-6 py-7 sm:grid-cols-[1.3fr_1fr] sm:items-start">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em]" style={{ color: ink }}>
              {isInvoice ? "Facturar a" : "Presupuesto para"}
            </p>
            <p className="mt-2 font-semibold text-slate-900">{d.client.name || "—"}</p>
            <div className="space-y-0.5 text-sm text-slate-700">
              {d.client.tax_id && <p>NIF: {d.client.tax_id}</p>}
              {d.client.address && <p className="whitespace-pre-line">{d.client.address}</p>}
              {d.client.email && <p>{d.client.email}</p>}
            </div>
          </div>
          <div className="border-l-[3px] px-5 py-4" style={{ borderColor: i.color, background: tint(i.color, 0.07) }}>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em]" style={{ color: ink }}>
              {isInvoice ? "Total a pagar" : "Importe total"}
            </p>
            <p className="mt-1 font-display text-3xl font-bold tabular-nums text-slate-900">{formatCents(d.totals.total_cents)}</p>
            {d.due_date && (
              <p className="mt-0.5 text-xs text-slate-500">
                {isInvoice ? "Vence el" : "Válido hasta el"} {formatDate(d.due_date)}
              </p>
            )}
          </div>
        </div>

        <ProTable lines={d.lines} accent={i.color} />
        <div className="mt-5">
          <TotalsBlock d={d} accent={i.color} variant="rule" />
        </div>
        <PaymentAndNotes d={d} ink={ink} framed="#f8fafc" />
        <LegalFooter issuer={i} />
      </div>
    </>
  );
}

/** Tabla de conceptos sobria: filete de color arriba, cabecera gris y líneas finas. */
function ProTable({ lines, accent }: { lines: InvoiceLine[]; accent: string }) {
  return (
    <table className="w-full border-t-2 text-sm" style={{ borderColor: accent }}>
      <thead>
        <tr className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
          <th scope="col" className="py-2.5 pl-2 pr-2 text-left">
            Descripción
          </th>
          <th scope="col" className="px-2 py-2.5 text-right">
            Cantidad
          </th>
          <th scope="col" className="px-2 py-2.5 text-right">
            Precio unit.
          </th>
          <th scope="col" className="py-2.5 pl-2 pr-2 text-right">
            Importe
          </th>
        </tr>
      </thead>
      <tbody>
        {lines.length === 0 && (
          <tr>
            <td colSpan={4} className="py-6 text-center text-slate-400">
              Añade conceptos para verlos aquí
            </td>
          </tr>
        )}
        {lines.map((l, n) => (
          <tr key={n} className="border-b border-slate-100 align-top">
            <td className="py-3 pl-2 pr-2 text-slate-800">{l.description || <span className="text-slate-400">Sin descripción</span>}</td>
            <td className="px-2 py-3 text-right tabular-nums text-slate-700">{qty(l.quantity)}</td>
            <td className="px-2 py-3 text-right tabular-nums text-slate-700">{formatCents(l.unit_price_cents)}</td>
            <td className="py-3 pl-2 pr-2 text-right font-semibold tabular-nums text-slate-900">{formatCents(lineTotalCents(l))}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Pie: texto libre del emisor y sus datos legales. */
function LegalFooter({ issuer }: { issuer: Issuer }) {
  const legal = [issuer.name || issuer.trade_name, issuer.tax_id ? `NIF ${issuer.tax_id}` : "", issuer.address.split(/\r?\n/).filter(Boolean).join(", ")].filter(Boolean).join(" · ");
  if (!legal && !issuer.footer) return null;
  return (
    <footer className="mt-12 border-t border-slate-200 pt-3 text-[11px] text-slate-500">
      {issuer.footer && <p className="mb-1 text-center">{issuer.footer}</p>}
      {legal && <p>{legal}</p>}
    </footer>
  );
}

function Clasica({ d }: { d: DocView }) {
  const i = d.issuer;
  const ink = inkFor(i.color);
  const title = d.kind === "factura" ? "Factura" : "Presupuesto";
  const display = i.trade_name || i.name || "Tu negocio";
  return (
    <div className="px-8 py-10 sm:px-12">
      <header className="flex flex-wrap items-start justify-between gap-6">
        <div className="flex min-w-0 items-center gap-4">
          <Logo issuer={i} size="lg" />
          {!i.logo && <p className="font-display text-2xl font-bold text-slate-900">{display}</p>}
        </div>
        <div className="ml-auto flex items-start gap-6">
          <div className="text-right">
            <h2 className="font-display text-4xl font-bold uppercase tracking-wide" style={{ color: ink }}>
              {d.rectifica ? "Factura rectificativa" : title}
            </h2>
            <table className="ml-auto mt-3 border border-slate-300 text-sm">
              <tbody>
                <tr className="border-b border-slate-300">
                  <th scope="row" className="bg-slate-50 px-3 py-1.5 text-left font-semibold text-slate-600">
                    Número
                  </th>
                  <td className="px-3 py-1.5 font-semibold text-slate-900">{d.number || "—"}</td>
                </tr>
                <tr className="border-b border-slate-300">
                  <th scope="row" className="bg-slate-50 px-3 py-1.5 text-left font-semibold text-slate-600">
                    Fecha
                  </th>
                  <td className="px-3 py-1.5 text-slate-900">{formatDate(d.issue_date) || "—"}</td>
                </tr>
                {d.due_date && (
                  <tr>
                    <th scope="row" className="bg-slate-50 px-3 py-1.5 text-left font-semibold text-slate-600">
                      {d.kind === "factura" ? "Vencimiento" : "Válido hasta"}
                    </th>
                    <td className="px-3 py-1.5 text-slate-900">{formatDate(d.due_date)}</td>
                  </tr>
                )}
                {d.rectifica && (
                  <tr className="border-t border-slate-300">
                    <th scope="row" className="bg-slate-50 px-3 py-1.5 text-left font-semibold text-slate-600">
                      Rectifica a
                    </th>
                    <td className="px-3 py-1.5 text-slate-900">
                      {d.rectifica.number} ({formatDate(d.rectifica.issue_date)})
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {d.verifactu && <HeaderQr v={d.verifactu} />}
        </div>
      </header>
      <div
        className="mt-8 h-[3px]"
        style={{
          borderTop: `1px solid ${ink}`,
          borderBottom: `1px solid ${ink}`,
        }}
        aria-hidden="true"
      />
      <div className="grid gap-6 py-7 sm:grid-cols-2">
        <div>
          <PartyBlock title="Emisor" p={i} ink={ink} showTrade />
          <Contact issuer={i} className="mt-1 text-xs text-slate-500" />
        </div>
        <PartyBlock title="Cliente" p={d.client} ink={ink} />
      </div>
      <LinesTable lines={d.lines} head="#f1f5f9" headText="#334155" zebra="#fafafa" />
      <div className="mt-6">
        <TotalsBlock d={d} accent={i.color} variant="box" />
      </div>
      <PaymentAndNotes d={d} ink={ink} />
      <Footer issuer={i} />
    </div>
  );
}

function Elegante({ d }: { d: DocView }) {
  const i = d.issuer;
  const ink = inkFor(i.color);
  const title = d.kind === "factura" ? "Factura" : "Presupuesto";
  const display = i.trade_name || i.name || "Tu negocio";
  return (
    <div className="border-l-[6px] px-8 py-10 sm:px-12" style={{ borderColor: i.color }}>
      <header className="flex flex-wrap items-start justify-between gap-6">
        <div className="min-w-0">
          <Logo issuer={i} />
          <p className="mt-3 font-display text-xl font-semibold text-slate-900">{display}</p>
          <Contact issuer={i} className="text-xs text-slate-500" />
        </div>
        <div className="ml-auto flex items-start gap-6">
          <div className="text-right">
            <p className="text-sm font-light uppercase tracking-[0.5em] text-slate-500">{d.rectifica ? "Factura rectificativa" : title}</p>
            <p className="mt-1 font-display text-3xl font-semibold text-slate-900">{d.number || "—"}</p>
            <div className="mt-3">
              <Dates d={d} />
            </div>
            {d.rectifica && (
              <p className="mt-1 text-sm text-slate-600">
                Rectifica a {d.rectifica.number} ({formatDate(d.rectifica.issue_date)})
              </p>
            )}
          </div>
          {d.verifactu && <HeaderQr v={d.verifactu} />}
        </div>
      </header>
      <div className="grid gap-6 py-9 sm:grid-cols-2">
        <PartyBlock title="Emisor" p={i} ink={ink} showTrade />
        <PartyBlock title="Cliente" p={d.client} ink={ink} />
      </div>
      <LinesTable lines={d.lines} head="transparent" headText={ink} />
      <div className="mt-6">
        <TotalsBlock d={d} accent={i.color} variant="rule" />
      </div>
      <PaymentAndNotes d={d} ink={ink} framed="#f8fafc" />
      <Footer issuer={i} />
    </div>
  );
}

/** QR tributario en la cabecera, al principio de la factura (Orden HAC/1177/2024, art. 21), 30 mm. */
function HeaderQr({ v }: { v: NonNullable<DocView["verifactu"]> }) {
  return (
    <div className="shrink-0 text-center">
      <p className="text-left text-[10px] font-semibold text-slate-700">QR tributario:</p>
      <a href={v.url} target="_blank" rel="noopener noreferrer" aria-label="Verificar la factura en la sede electrónica de la AEAT" title="Factura verificable en la sede electrónica de la AEAT">
        <span className="mt-0.5 block h-[30mm] w-[30mm]" dangerouslySetInnerHTML={{ __html: v.svg }} />
      </a>
      <p className="mt-0.5 text-[11px] font-bold tracking-wide text-slate-900">VERI*FACTU</p>
    </div>
  );
}

/** Marca de agua en diagonal, repetida, por encima del documento (sale también al imprimir). */
function Watermark({ text }: { text: string }) {
  return (
    <div aria-hidden="true" className="watermark pointer-events-none absolute inset-0 z-10 overflow-hidden select-none">
      <div className="absolute left-1/2 top-1/2 flex w-[180%] -translate-x-1/2 -translate-y-1/2 -rotate-[28deg] flex-col items-center gap-24">
        {Array.from({ length: 7 }, (_, i) => (
          <p key={i} className="whitespace-nowrap text-4xl font-black uppercase tracking-[0.2em] text-slate-900/[0.07]">
            {text} · {text}
          </p>
        ))}
      </div>
    </div>
  );
}

export function InvoiceDocument({ d, className = "", watermark }: { d: DocView; className?: string; watermark?: string }) {
  const T = d.issuer.template === "clasica" ? Clasica : d.issuer.template === "elegante" ? Elegante : Moderna;
  return (
    <article
      className={`print-area relative overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-sm ${className}`}
      aria-label={`${d.kind === "factura" ? "Factura" : "Presupuesto"} ${d.number}`}
    >
      <T d={d} />
      {watermark && <Watermark text={watermark} />}
    </article>
  );
}
