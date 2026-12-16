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
import { todayISO } from "@/lib/time";
import { STATUS_LABEL, STATUSES, taxOf, type InvoiceRow } from "@/lib/tools/invoice";
import { issuerOf } from "@/lib/tools/invoice-defaults";
import { InvoiceDocument } from "@/components/invoice/invoice-document";
import { idSchema } from "@/lib/validation/common";
import { convertQuoteToInvoice, deleteInvoice, setInvoiceStatus } from "../actions";

export const metadata: Metadata = { title: "Documento" };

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
        `Hola,\n\nTe adjunto ${isInvoice ? "la factura" : "el presupuesto"} ${doc.number} por importe de ${formatCents(doc.total_cents)}.\n\nUn saludo,\n${doc.issuer.trade_name || doc.issuer.name}`,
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

      <InvoiceDocument
        className="mx-auto max-w-3xl"
        d={{
          kind: doc.kind,
          number: doc.number,
          issue_date: doc.issue_date,
          due_date: doc.due_date || null,
          issuer: issuerOf(doc.issuer),
          client: doc.client,
          lines: doc.lines,
          tax: taxOf(doc),
          vat_rate: doc.vat_rate,
          irpf_rate: doc.irpf_rate,
          notes: doc.notes,
          totals: doc,
        }}
      />
    </>
  );
}
