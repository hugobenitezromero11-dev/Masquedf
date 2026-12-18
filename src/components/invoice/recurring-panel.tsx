import Link from "next/link";
import { InlineAction } from "@/components/inline-action";
import { updateRecurring } from "@/app/(private)/panel/facturas/actions";
import { formatCents } from "@/lib/money";
import { frequencyLabel, type RecurringInvoice } from "@/lib/recurring/core";
import { formatDate, formatDateTime } from "@/lib/time";
import type { InvoiceRow } from "@/lib/tools/invoice";

const pill = "rounded-full bg-white px-3 py-1 text-xs font-semibold ring-1 ring-slate-200 hover:bg-slate-50";

/** Estado y botones (pausar, reanudar, email al cliente, dejar de repetir) de una factura recurrente. */
export function RecurringControls({ r, back, clientEmail }: { r: RecurringInvoice; back: string; clientEmail: string }) {
  return (
    <div className="space-y-2 text-sm">
      <p className="text-slate-800">
        {r.active ? (
          <>
            <strong>{frequencyLabel(r.frequency)}</strong> · próxima el <strong>{formatDate(r.next_date)}</strong>
          </>
        ) : (
          <>
            <strong>En pausa</strong> · {frequencyLabel(r.frequency).toLowerCase()}
          </>
        )}
        {r.runs > 0 && <span className="text-slate-500"> · {r.runs} {r.runs === 1 ? "emitida" : "emitidas"}</span>}
      </p>
      {r.send_email && clientEmail && <p className="text-xs text-slate-600">Se envía sola por email a {clientEmail} con el enlace para pagar.</p>}
      {r.last_error && (
        <p className="text-xs text-amber-800">
          ⚠️ {r.last_error}
          {r.last_run_at ? ` (${formatDateTime(r.last_run_at)})` : ""}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <InlineAction action={updateRecurring} fields={{ id: r.id, op: r.active ? "pausar" : "reanudar", back }} label={r.active ? "Pausar" : "Reanudar"} className={pill}>
          {r.active ? "⏸ Pausar" : "▶️ Reanudar"}
        </InlineAction>
        {clientEmail && (
          <InlineAction action={updateRecurring} fields={{ id: r.id, op: r.send_email ? "email_off" : "email_on", back }} label={r.send_email ? "No enviar al cliente" : "Enviar al cliente"} className={pill}>
            {r.send_email ? "✉️ No enviársela" : "✉️ Enviársela por email"}
          </InlineAction>
        )}
        <InlineAction action={updateRecurring} fields={{ id: r.id, op: "borrar", back }} label="Dejar de repetir" confirm="Dejará de emitirse. Las facturas ya emitidas no se tocan. ¿Seguro?" className={`${pill} text-red-700`}>
          Dejar de repetir
        </InlineAction>
      </div>
    </div>
  );
}

/** Listado de facturas recurrentes en /panel/facturas. */
export function RecurringList({ rows, invoices }: { rows: RecurringInvoice[]; invoices: InvoiceRow[] }) {
  if (!rows.length) return null;
  const byId = new Map(invoices.map((i) => [i.id, i]));
  return (
    <section id="recurrentes" className="mb-6 scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="font-semibold text-slate-900">🔁 Facturas recurrentes</h2>
      <p className="text-sm text-slate-600">Se emiten solas en su fecha. Te avisamos por email cada vez.</p>
      <ul className="mt-4 divide-y divide-slate-100">
        {rows.map((r) => {
          const src = byId.get(r.source_invoice_id);
          return (
            <li key={r.id} className="flex flex-wrap items-start justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="font-medium text-slate-900">
                  {src?.client.name ?? "Cliente"} · <span className="tabular-nums">{src ? formatCents(src.total_cents) : ""}</span>
                </p>
                {src && (
                  <p className="text-xs text-slate-500">
                    Copia de <Link href={`/panel/facturas/${src.id}`} className="underline">{src.number}</Link>
                  </p>
                )}
              </div>
              <RecurringControls r={r} back="/panel/facturas" clientEmail={src?.client.email ?? ""} />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
