import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { InvoiceDocument } from "@/components/invoice/invoice-document";
import { CopyButton } from "@/components/quotes/copy-button";
import { Alert } from "@/components/ui";
import { formatCents } from "@/lib/money";
import { findSharedInvoice } from "@/lib/quotes/shared";
import { formatDate, todayISO } from "@/lib/time";
import { taxOf } from "@/lib/tools/invoice";
import { formatIban, inkFor, payLink, textOn } from "@/lib/tools/invoice-brand";
import { issuerOf } from "@/lib/tools/invoice-defaults";
import { verifactuDeFactura } from "@/lib/verifactu/view";

export async function generateMetadata({ params }: PageProps<"/factura/[token]">): Promise<Metadata> {
  const invoice = await findSharedInvoice((await params).token);
  const who = invoice ? issuerOf(invoice.issuer).trade_name || invoice.issuer.name : "";
  return {
    title: invoice ? `Factura ${invoice.number}${who ? ` · ${who}` : ""}` : "Factura",
    robots: { index: false, follow: false },
    referrer: "no-referrer",
  };
}

export default async function SharedInvoicePage({ params }: PageProps<"/factura/[token]">) {
  const { token } = await params;
  const invoice = await findSharedInvoice(token);
  if (!invoice) notFound();
  const issuer = issuerOf(invoice.issuer);
  const who = issuer.trade_name || issuer.name || "quien te la envió";
  const total = formatCents(invoice.total_cents);
  const color = inkFor(issuer.color);
  const paid = invoice.status === "pagada";
  const overdue = !paid && !!invoice.due_date && invoice.due_date < todayISO();
  const pay = payLink(issuer.pay_url, invoice.total_cents);
  const { qr } = await verifactuDeFactura(invoice.user_id, invoice.id);
  const question = issuer.email
    ? `mailto:${issuer.email}?subject=${encodeURIComponent(`Factura ${invoice.number}`)}`
    : null;

  return (
    <main id="contenido" className="flex-1 bg-slate-50 px-4 py-8 sm:py-12">
      <div className="mx-auto max-w-3xl space-y-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <p className="text-sm text-slate-500">Factura de <strong className="text-slate-800">{who}</strong></p>
          <div className="mt-1 flex flex-wrap items-end justify-between gap-3">
            <h1 className="font-display text-2xl font-bold text-slate-900">
              {invoice.number} · {total}
            </h1>
            <a href={`/factura/${token}/pdf`} download className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100">
              ⬇ Descargar PDF
            </a>
          </div>

          <div className="mt-5 space-y-4">
            {paid ? (
              <Alert kind="success" title="Factura pagada">Gracias. {who} ya tiene registrado el pago.</Alert>
            ) : (
              <>
                {invoice.due_date && (
                  <p className={`text-sm ${overdue ? "font-semibold text-red-700" : "text-slate-600"}`}>
                    {overdue ? "Venció" : "Vence"} el {formatDate(invoice.due_date)}.
                  </p>
                )}
                {pay && (
                  <a
                    href={pay}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-base font-bold shadow-sm transition hover:brightness-110 sm:w-auto sm:inline-flex"
                    style={{ background: issuer.color, color: textOn(issuer.color) }}
                  >
                    💳 Pagar {total} ahora
                  </a>
                )}
                {issuer.iban && (
                  <div className="rounded-xl bg-slate-50 p-4 text-sm">
                    <p className="font-semibold text-slate-900">{pay ? "O por transferencia" : "Paga por transferencia"}</p>
                    <dl className="mt-2 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <dt className="text-slate-600">IBAN</dt>
                        <dd className="flex items-center gap-2">
                          <span className="font-mono font-semibold tracking-wide text-slate-900">{formatIban(issuer.iban)}</span>
                          <CopyButton value={issuer.iban.replace(/\s/g, "")} label="IBAN" />
                        </dd>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <dt className="text-slate-600">Beneficiario</dt>
                        <dd className="font-semibold text-slate-900">{issuer.name}</dd>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <dt className="text-slate-600">Concepto</dt>
                        <dd className="flex items-center gap-2">
                          <span className="font-semibold text-slate-900">Factura {invoice.number}</span>
                          <CopyButton value={`Factura ${invoice.number}`} label="concepto" />
                        </dd>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <dt className="text-slate-600">Importe</dt>
                        <dd className="font-semibold tabular-nums text-slate-900">{total}</dd>
                      </div>
                    </dl>
                  </div>
                )}
                {!pay && !issuer.iban && <p className="text-sm text-slate-600">Págala según lo acordado con {who}.</p>}
                {question && (
                  <p className="text-sm text-slate-600">
                    ¿Tienes dudas? <a href={question} className="font-semibold underline" style={{ color }}>Escribe a {who}</a>.
                  </p>
                )}
              </>
            )}
          </div>
        </section>

        <InvoiceDocument
          d={{
            kind: invoice.kind,
            number: invoice.number,
            issue_date: invoice.issue_date,
            due_date: invoice.due_date || null,
            issuer,
            client: invoice.client,
            lines: invoice.lines,
            tax: taxOf(invoice),
            vat_rate: invoice.vat_rate,
            irpf_rate: invoice.irpf_rate,
            notes: invoice.notes,
            totals: invoice,
            verifactu: qr,
            rectifica: invoice.rectifica ?? null,
          }}
        />

        <p className="text-center text-xs text-slate-500">
          Factura enviada con <Link href="/" className="font-semibold text-brand-700 underline">Masquedf</Link>, facturas y presupuestos para autónomos.
        </p>
      </div>
    </main>
  );
}
