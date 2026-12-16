/* eslint-disable @next/next/no-img-element -- el logo es un data URL del propio usuario */
import type { CSSProperties, ReactNode } from "react";
import { formatCents } from "@/lib/money";
import { formatDate } from "@/lib/time";
import { formatIban, inkFor, initials, textOn } from "@/lib/tools/invoice-brand";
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
};

const qty = (n: number) => String(n).replace(".", ",");
/** Color con transparencia: "#4f46e5" + 0.08 → "#4f46e514". */
const tint = (hex: string, a: number) => hex + Math.round(a * 255).toString(16).padStart(2, "0");

function Logo({ issuer, size = "md", onColor }: { issuer: Issuer; size?: "md" | "lg"; onColor?: string }) {
  const display = issuer.trade_name || issuer.name || "Tu negocio";
  const big = size === "lg";
  if (issuer.logo) {
    return (
      <img
        src={issuer.logo}
        alt={`Logo de ${display}`}
        className={big ? "max-h-20 max-w-[240px] object-contain" : "max-h-14 max-w-[200px] object-contain"}
      />
    );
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
          <th scope="col" className="rounded-l-md py-2.5 pl-3 pr-2 text-left text-xs font-bold uppercase tracking-wider">Concepto</th>
          <th scope="col" className="px-2 py-2.5 text-right text-xs font-bold uppercase tracking-wider">Cant.</th>
          <th scope="col" className="px-2 py-2.5 text-right text-xs font-bold uppercase tracking-wider">Precio</th>
          <th scope="col" className="rounded-r-md py-2.5 pl-2 pr-3 text-right text-xs font-bold uppercase tracking-wider">Importe</th>
        </tr>
      </thead>
      <tbody>
        {lines.length === 0 && (
          <tr>
            <td colSpan={4} className="py-6 text-center text-slate-400">Añade conceptos para verlos aquí</td>
          </tr>
        )}
        {lines.map((l, i) => (
          <tr key={i} className="border-b border-slate-100" style={zebra && i % 2 ? { background: zebra } : undefined}>
            <td className="py-2.5 pl-3 pr-2 text-slate-800">{l.description || <span className="text-slate-400">Sin descripción</span>}</td>
            <td className="px-2 py-2.5 text-right tabular-nums text-slate-700">{qty(l.quantity)}</td>
            <td className="px-2 py-2.5 text-right tabular-nums text-slate-700">{formatCents(l.unit_price_cents)}</td>
            <td className="py-2.5 pl-2 pr-3 text-right font-medium tabular-nums text-slate-900">
              {formatCents(lineTotalCents(l))}
            </td>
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
      {d.irpf_rate > 0 && row(`Retención IRPF (${d.irpf_rate} %)`, `−${formatCents(t.irpf_cents)}`)}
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
  const hasPay = d.kind === "factura" && (i.iban || d.due_date);
  if (!hasPay && !d.notes && d.vat_rate !== 0) return null;
  return (
    <div className="mt-8 grid gap-4 sm:grid-cols-2">
      {hasPay && (
        <section className="rounded-lg p-4 text-sm" style={{ background: framed ?? "#f8fafc" }}>
          <h3 className="text-[10px] font-bold uppercase tracking-[0.18em]" style={{ color: ink }}>Forma de pago</h3>
          {i.iban ? (
            <>
              <p className="mt-1.5 text-slate-700">Transferencia bancaria</p>
              <p className="font-mono text-[13px] font-semibold tracking-wide text-slate-900">{formatIban(i.iban)}</p>
            </>
          ) : (
            <p className="mt-1.5 text-slate-700">Según lo acordado</p>
          )}
          {d.due_date && <p className="mt-1 text-slate-600">Vencimiento: {formatDate(d.due_date)}</p>}
        </section>
      )}
      {(d.notes || d.vat_rate === 0) && (
        <section className="text-sm">
          <h3 className="text-[10px] font-bold uppercase tracking-[0.18em]" style={{ color: ink }}>Notas</h3>
          {d.notes && <p className="mt-1.5 whitespace-pre-line text-slate-700">{d.notes}</p>}
          {d.vat_rate === 0 && (
            <p className="mt-1.5 text-xs text-slate-500">Operación sin {TAX_LABEL[taxOf(d)]}. Indica en las notas la causa de exención o no sujeción.</p>
          )}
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

function Moderna({ d }: { d: DocView }) {
  const i = d.issuer;
  const on = textOn(i.color);
  const ink = inkFor(i.color);
  const title = d.kind === "factura" ? "Factura" : "Presupuesto";
  const display = i.trade_name || i.name || "Tu negocio";
  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-6 px-8 py-7 sm:px-10" style={{ background: i.color, color: on }}>
        <div className="flex min-w-0 items-center gap-4">
          {i.logo ? (
            <span className="rounded-xl bg-white p-2.5 shadow-sm">
              <Logo issuer={i} />
            </span>
          ) : (
            <Logo issuer={i} onColor={on} />
          )}
          <div className="min-w-0">
            <p className="truncate font-display text-2xl font-bold leading-tight">{display}</p>
            <Contact issuer={i} className="mt-0.5 text-xs" style={{ opacity: 0.85 }} />
          </div>
        </div>
        <div className="text-right">
          <p className="text-[11px] font-bold uppercase tracking-[0.3em]" style={{ opacity: 0.8 }}>{title}</p>
          <p className="font-display text-3xl font-bold leading-tight">{d.number || "—"}</p>
        </div>
      </header>
      <div className="px-8 pb-10 sm:px-10">
        <div className="grid gap-6 border-b border-slate-200 py-7 sm:grid-cols-[1fr_1fr_auto]">
          <PartyBlock title="De" p={i} ink={ink} showTrade />
          <PartyBlock title={d.kind === "factura" ? "Facturar a" : "Para"} p={d.client} ink={ink} />
          <div className="rounded-xl p-4 sm:min-w-52" style={{ background: tint(i.color, 0.08) }}>
            <Dates d={d} />
            <p className="mt-3 text-right text-[10px] font-bold uppercase tracking-[0.18em]" style={{ color: ink }}>
              {d.kind === "factura" ? "Total a pagar" : "Total"}
            </p>
            <p className="text-right font-display text-2xl font-bold tabular-nums text-slate-900">{formatCents(d.totals.total_cents)}</p>
          </div>
        </div>
        <div className="mt-7">
          <LinesTable lines={d.lines} head={tint(i.color, 0.1)} headText={ink} />
        </div>
        <div className="mt-6">
          <TotalsBlock d={d} accent={i.color} variant="band" />
        </div>
        <PaymentAndNotes d={d} ink={ink} framed={tint(i.color, 0.06)} />
        <Footer issuer={i} ink={i.color} />
      </div>
    </>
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
        <div className="text-right">
          <h2 className="font-display text-4xl font-bold uppercase tracking-wide" style={{ color: ink }}>{title}</h2>
          <table className="ml-auto mt-3 border border-slate-300 text-sm">
            <tbody>
              <tr className="border-b border-slate-300">
                <th scope="row" className="bg-slate-50 px-3 py-1.5 text-left font-semibold text-slate-600">Número</th>
                <td className="px-3 py-1.5 font-semibold text-slate-900">{d.number || "—"}</td>
              </tr>
              <tr className="border-b border-slate-300">
                <th scope="row" className="bg-slate-50 px-3 py-1.5 text-left font-semibold text-slate-600">Fecha</th>
                <td className="px-3 py-1.5 text-slate-900">{formatDate(d.issue_date) || "—"}</td>
              </tr>
              {d.due_date && (
                <tr>
                  <th scope="row" className="bg-slate-50 px-3 py-1.5 text-left font-semibold text-slate-600">{d.kind === "factura" ? "Vencimiento" : "Válido hasta"}</th>
                  <td className="px-3 py-1.5 text-slate-900">{formatDate(d.due_date)}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </header>
      <div className="mt-8 h-[3px]" style={{ borderTop: `1px solid ${ink}`, borderBottom: `1px solid ${ink}` }} aria-hidden="true" />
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
        <div className="text-right">
          <p className="text-sm font-light uppercase tracking-[0.5em] text-slate-500">{title}</p>
          <p className="mt-1 font-display text-3xl font-semibold text-slate-900">{d.number || "—"}</p>
          <div className="mt-3">
            <Dates d={d} />
          </div>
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

export function InvoiceDocument({ d, className = "" }: { d: DocView; className?: string }) {
  const T = d.issuer.template === "clasica" ? Clasica : d.issuer.template === "elegante" ? Elegante : Moderna;
  return (
    <article className={`print-area overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-sm ${className}`} aria-label={`${d.kind === "factura" ? "Factura" : "Presupuesto"} ${d.number}`}>
      <T d={d} />
    </article>
  );
}
