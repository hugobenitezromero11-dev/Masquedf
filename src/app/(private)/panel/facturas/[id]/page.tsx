import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { InlineAction } from "@/components/inline-action";
import { StatusBadge } from "@/components/invoice-status";
import { PrintButton } from "@/components/print-button";
import { ButtonLink } from "@/components/ui";
import { requireSubscriber } from "@/lib/auth/guards";
import { getRepo } from "@/lib/data/repo";
import { formatCents } from "@/lib/money";
import { formatDate, todayISO } from "@/lib/time";
import { lineTotalCents, STATUS_LABEL, STATUSES, type InvoiceRow, type Party } from "@/lib/tools/invoice";
import { idSchema } from "@/lib/validation/common";
import { convertQuoteToInvoice, deleteInvoice, setInvoiceStatus } from "../actions";

export const metadata: Metadata = { title: "Documento" };

function PartyBlock({ title, p }: { title: string; p: Party }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{title}</p>
      <p className="mt-1 font-semibold">{p.name}</p>
      {p.tax_id && <p className="text-sm">NIF/CIF: {p.tax_id}</p>}
      {p.address && <p className="whitespace-pre-line text-sm">{p.address}</p>}
      {p.email && <p className="text-sm">{p.email}</p>}
    </div>
  );
}

export default async function InvoicePage({ params }: PageProps<"/panel/facturas/[id]">) {
  const { id } = await params;
  const user = await requireSubscriber(`/panel/facturas/${id}`);
  const parsed = idSchema.safeParse(id);
  if (!parsed.success) notFound();
  const doc = await (await getRepo(user.id)).get<InvoiceRow>("invoices", parsed.data);
  if (!doc) notFound();

  const isInvoice = doc.kind === "factura";
  const title = isInvoice ? "Factura" : "Presupuesto";
  const overdue = isInvoice && doc.status === "pendiente" && !!doc.due_date && doc.due_date < todayISO();
  const mailto = doc.client.email
    ? `mailto:${doc.client.email}?subject=${encodeURIComponent(`${title} ${doc.number}`)}&body=${encodeURIComponent(
        `Hola,\n\nTe adjunto ${isInvoice ? "la factura" : "el presupuesto"} ${doc.number} por importe de ${formatCents(doc.total_cents)}.\n\nUn saludo,\n${doc.issuer.name}`,
      )}`
    : null;

  return (
    <>
      <div className="no-print mb-6 space-y-4">
        <p className="text-sm">
          <Link href="/panel/facturas" className="text-brand-700 underline">← Facturas y presupuestos</Link>
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <PrintButton />
          <ButtonLink href={`/panel/facturas/${doc.id}/editar`} variant="secondary">Editar</ButtonLink>
          <ButtonLink href={`/panel/facturas/nueva?duplicar=${doc.id}`} variant="secondary">Duplicar</ButtonLink>
          {mailto && (
            <a href={mailto} className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100">
              Enviar por email
            </a>
          )}
          {!isInvoice && (
            <InlineAction action={convertQuoteToInvoice} fields={{ id: doc.id }} label="Convertir en factura" variant="secondary">
              Convertir en factura
            </InlineAction>
          )}
          <InlineAction action={deleteInvoice} fields={{ id: doc.id }} label={`Borrar ${doc.number}`} confirm={`¿Borrar ${doc.number}? No se puede deshacer.`} variant="ghost" className="text-red-700">
            Borrar
          </InlineAction>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-slate-600">Estado:</span>
          <StatusBadge status={doc.status} overdue={overdue} />
          <span className="text-slate-400" aria-hidden="true">·</span>
          <span className="text-slate-600">Marcar como:</span>
          {STATUSES[doc.kind]
            .filter((s) => s !== doc.status)
            .map((s) => (
              <InlineAction key={s} action={setInvoiceStatus} fields={{ id: doc.id, status: s }} label={`Marcar como ${STATUS_LABEL[s]}`} className="rounded-full bg-white px-3 py-1 ring-1 ring-slate-200 hover:bg-slate-50">
                {STATUS_LABEL[s]}
              </InlineAction>
            ))}
        </div>
        {mailto && (
          <p className="text-xs text-slate-500">
            Para enviarlo, pulsa “Imprimir / Guardar PDF”, guárdalo como PDF y adjúntalo al email.
          </p>
        )}
      </div>

      <article className="print-area mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
        <header className="flex flex-wrap items-start justify-between gap-6 border-b border-slate-200 pb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
            <p className="mt-1 text-lg font-medium text-slate-700">{doc.number}</p>
          </div>
          <dl className="text-sm">
            <div className="flex gap-2"><dt className="text-slate-500">Fecha:</dt><dd>{formatDate(doc.issue_date)}</dd></div>
            {doc.due_date && (
              <div className="flex gap-2"><dt className="text-slate-500">{isInvoice ? "Vencimiento:" : "Válido hasta:"}</dt><dd>{formatDate(doc.due_date)}</dd></div>
            )}
          </dl>
        </header>

        <div className="grid gap-6 py-6 sm:grid-cols-2">
          <PartyBlock title="Emisor" p={doc.issuer} />
          <PartyBlock title="Cliente" p={doc.client} />
        </div>

        <table className="w-full text-sm">
          <thead>
            <tr className="border-b-2 border-slate-300 text-left">
              <th scope="col" className="py-2 pr-2 font-semibold">Concepto</th>
              <th scope="col" className="px-2 py-2 text-right font-semibold">Cantidad</th>
              <th scope="col" className="px-2 py-2 text-right font-semibold">Precio</th>
              <th scope="col" className="py-2 pl-2 text-right font-semibold">Importe</th>
            </tr>
          </thead>
          <tbody>
            {doc.lines.map((l, i) => (
              <tr key={i} className="border-b border-slate-100">
                <td className="py-2 pr-2">{l.description}</td>
                <td className="px-2 py-2 text-right tabular-nums">{String(l.quantity).replace(".", ",")}</td>
                <td className="px-2 py-2 text-right tabular-nums">{formatCents(l.unit_price_cents)}</td>
                <td className="py-2 pl-2 text-right tabular-nums">{formatCents(lineTotalCents(l))}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <dl className="ml-auto mt-6 w-full max-w-xs space-y-1 text-sm tabular-nums">
          <div className="flex justify-between"><dt>Base imponible</dt><dd>{formatCents(doc.subtotal_cents)}</dd></div>
          <div className="flex justify-between"><dt>IVA ({doc.vat_rate} %)</dt><dd>{formatCents(doc.vat_cents)}</dd></div>
          {doc.irpf_rate > 0 && (
            <div className="flex justify-between"><dt>Retención IRPF ({doc.irpf_rate} %)</dt><dd>−{formatCents(doc.irpf_cents)}</dd></div>
          )}
          <div className="flex justify-between border-t-2 border-slate-300 pt-2 text-base font-bold"><dt>Total</dt><dd>{formatCents(doc.total_cents)}</dd></div>
        </dl>

        {doc.vat_rate === 0 && (
          <p className="mt-6 text-xs text-slate-500">
            Operación sin IVA. Indica en las notas la causa de exención o no sujeción que corresponda.
          </p>
        )}
        {doc.notes && (
          <section className="mt-6 border-t border-slate-200 pt-4">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Notas</h2>
            <p className="mt-1 whitespace-pre-line text-sm">{doc.notes}</p>
          </section>
        )}
      </article>
    </>
  );
}
