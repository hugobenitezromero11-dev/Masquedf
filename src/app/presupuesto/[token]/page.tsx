import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { InvoiceDocument } from "@/components/invoice/invoice-document";
import { AcceptQuoteForm } from "@/components/quotes/accept-form";
import { Alert } from "@/components/ui";
import { formatCents } from "@/lib/money";
import { findSharedQuote, quoteState } from "@/lib/quotes/shared";
import { formatDate, formatDateTime } from "@/lib/time";
import { taxOf } from "@/lib/tools/invoice";
import { inkFor } from "@/lib/tools/invoice-brand";
import { issuerOf } from "@/lib/tools/invoice-defaults";

export async function generateMetadata({ params }: PageProps<"/presupuesto/[token]">): Promise<Metadata> {
  const quote = await findSharedQuote((await params).token);
  const who = quote ? issuerOf(quote.issuer).trade_name || quote.issuer.name : "";
  return {
    title: quote ? `Presupuesto ${quote.number}${who ? ` · ${who}` : ""}` : "Presupuesto",
    robots: { index: false, follow: false },
    referrer: "no-referrer",
  };
}

export default async function SharedQuotePage({ params }: PageProps<"/presupuesto/[token]">) {
  const { token } = await params;
  const quote = await findSharedQuote(token);
  if (!quote) notFound();
  const issuer = issuerOf(quote.issuer);
  const who = issuer.trade_name || issuer.name || "quien te lo envió";
  const state = quoteState(quote);
  const total = formatCents(quote.total_cents);
  const color = inkFor(issuer.color);
  const question = issuer.email
    ? `mailto:${issuer.email}?subject=${encodeURIComponent(`Duda sobre el presupuesto ${quote.number}`)}`
    : null;

  return (
    <main id="contenido" className="flex-1 bg-slate-50 px-4 py-8 sm:py-12">
      <div className="mx-auto max-w-3xl space-y-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <p className="text-sm text-slate-500">Presupuesto de <strong className="text-slate-800">{who}</strong></p>
          <div className="mt-1 flex flex-wrap items-end justify-between gap-3">
            <h1 className="font-display text-2xl font-bold text-slate-900">
              {quote.number} · {total}
            </h1>
            <a href={`/presupuesto/${token}/pdf`} download className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100">
              ⬇ Descargar PDF
            </a>
          </div>
          <div className="mt-5">
            {state === "pendiente" && (
              <>
                {quote.due_date && <p className="mb-3 text-sm text-slate-600">Válido hasta el {formatDate(quote.due_date)}.</p>}
                <AcceptQuoteForm token={token} color={color} total={total} />
                {question && (
                  <p className="mt-3 text-sm text-slate-600">
                    ¿Tienes dudas? <a href={question} className="font-semibold underline" style={{ color }}>Escribe a {who}</a>.
                  </p>
                )}
              </>
            )}
            {state === "aceptado" && (
              <Alert kind="success" title="Presupuesto aceptado">
                {quote.accepted_name ? `Aceptado por ${quote.accepted_name}` : "Aceptado"}
                {quote.accepted_at ? ` el ${formatDateTime(quote.accepted_at)}` : ""}. {who} ya está avisado.
              </Alert>
            )}
            {state === "caducado" && (
              <Alert kind="warning" title="Presupuesto caducado">
                Era válido hasta el {formatDate(quote.due_date)}. Pide a {who} uno actualizado.
              </Alert>
            )}
            {state === "rechazado" && (
              <Alert kind="info" title="Presupuesto no vigente">Este presupuesto ya no está vigente. Pide a {who} uno nuevo.</Alert>
            )}
          </div>
        </section>

        <InvoiceDocument
          d={{
            kind: quote.kind,
            number: quote.number,
            issue_date: quote.issue_date,
            due_date: quote.due_date || null,
            issuer,
            client: quote.client,
            lines: quote.lines,
            tax: taxOf(quote),
            vat_rate: quote.vat_rate,
            irpf_rate: quote.irpf_rate,
            notes: quote.notes,
            totals: quote,
          }}
        />

        <p className="text-center text-xs text-slate-500">
          Presupuesto enviado con <Link href="/" className="font-semibold text-brand-700 underline">Masquedf</Link>, facturas y presupuestos para autónomos.
        </p>
      </div>
    </main>
  );
}
