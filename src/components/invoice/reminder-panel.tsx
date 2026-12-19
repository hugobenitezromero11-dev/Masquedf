import Link from "next/link";
import { InlineAction } from "@/components/inline-action";
import { updateReminders } from "@/app/(private)/panel/facturas/actions";
import { formatCents } from "@/lib/money";
import { daysOverdue, MAX_REMINDERS, REMINDER_DAYS, type InvoiceReminder } from "@/lib/reminders/core";
import { formatDate, formatDateTime } from "@/lib/time";
import type { InvoiceRow } from "@/lib/tools/invoice";
import { CountUp } from "@/components/landing/count-up";
import { Bell, RowIn, StageTrack, Tilt3D } from "./reminder-motion";

const pill = "rounded-full bg-white px-3 py-1 text-xs font-semibold ring-1 ring-slate-200 hover:bg-slate-50";

/** «Reclamar si no paga»: avisos automáticos al cliente y carta de reclamación, en el detalle de la factura. */
export function ReminderPanel({ doc, row, today }: { doc: InvoiceRow; row: InvoiceReminder | null; today: string }) {
  const overdue = !!doc.due_date && doc.due_date < today;
  const late = doc.due_date ? daysOverdue(doc.due_date, today) : 0;
  const email = doc.client.email;
  const done = row ? row.sent >= MAX_REMINDERS : false;

  return (
    <Tilt3D className="rounded-2xl border border-rose-200 bg-gradient-to-br from-rose-50 via-white to-orange-50 p-5 shadow-[0_20px_50px_-25px_rgba(225,29,72,0.45)]">
      <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-gradient-to-br from-rose-400/25 to-orange-300/20 blur-2xl" />
      <h2 className="flex items-center gap-3 font-semibold text-slate-900">
        <Bell ringing={!row || row.active} />
        <span>{overdue ? `Reclamar el pago · vencida hace ${late} ${late === 1 ? "día" : "días"}` : "Reclamar si no te paga"}</span>
      </h2>

      {!doc.due_date ? (
        <p className="mt-1 text-sm text-slate-600">Pon una fecha de vencimiento en la factura (Editar) para poder avisar a tu cliente si no paga a tiempo.</p>
      ) : !email ? (
        <p className="mt-1 text-sm text-slate-600">Añade el email de tu cliente en la factura (Editar) y le enviaremos recordatorios de pago automáticos.</p>
      ) : !row ? (
        <div className="mt-1 space-y-3">
          <p className="text-sm text-slate-600">
            Si no paga, le enviamos a <strong>{email}</strong> hasta {MAX_REMINDERS} recordatorios con el enlace para pagar: a los {REMINDER_DAYS.join(", ").replace(/, (\d+)$/, " y $1")} días del vencimiento, de amable a firme. Se paran solos cuando la marcas como pagada.
          </p>
          <div className="flex flex-wrap gap-2">
            <InlineAction action={updateReminders} fields={{ id: doc.id, op: "activar" }} label="Activar avisos automáticos" variant="primary">
              🔔 Activar avisos automáticos
            </InlineAction>
            {overdue && (
              <InlineAction action={updateReminders} fields={{ id: doc.id, op: "ahora" }} label="Reclamar ahora" confirm={`Se enviará ya un recordatorio de pago a ${email}. ¿Seguro?`} variant="secondary">
                ✉️ Reclamar ahora
              </InlineAction>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-2 space-y-2 text-sm">
          <StageTrack sent={row.sent} active={row.active} />
          <p className="text-slate-800">
            {done ? (
              <>Ya se enviaron los {MAX_REMINDERS} avisos{row.last_sent_at ? ` (el último, ${formatDateTime(row.last_sent_at)})` : ""}. Si no paga, envíale la carta de reclamación.</>
            ) : row.active ? (
              <>
                Próximo aviso: <strong>{formatDate(row.next_date)}</strong> a {email}.
              </>
            ) : (
              <strong>Avisos en pausa.</strong>
            )}
          </p>
          {row.last_error && <p className="text-xs text-amber-800">⚠️ {row.last_error}</p>}
          <div className="flex flex-wrap gap-2">
            {!done && overdue && (
              <InlineAction action={updateReminders} fields={{ id: doc.id, op: "ahora" }} label="Enviar el siguiente aviso ya" confirm={`Se enviará ya el aviso ${row.sent + 1} a ${email}. ¿Seguro?`} className={pill}>
                ✉️ Enviar el siguiente aviso ya
              </InlineAction>
            )}
            {!done && (
              <InlineAction action={updateReminders} fields={{ id: doc.id, op: row.active ? "pausar" : "reanudar" }} label={row.active ? "Pausar avisos" : "Reanudar avisos"} className={pill}>
                {row.active ? "⏸ Pausar" : "▶️ Reanudar"}
              </InlineAction>
            )}
            <InlineAction action={updateReminders} fields={{ id: doc.id, op: "quitar" }} label="Quitar avisos" confirm="No se enviarán más avisos de esta factura. ¿Seguro?" className={`${pill} text-red-700`}>
              Quitar avisos
            </InlineAction>
          </div>
        </div>
      )}

      {overdue && (
        <div className="mt-4 rounded-xl bg-white p-3 ring-1 ring-rose-100">
          <p className="text-sm font-semibold text-slate-900">📄 Carta de reclamación</p>
          <p className="mt-0.5 text-xs text-slate-600">
            Requerimiento formal de pago de {formatCents(doc.total_cents)} con 10 días de plazo, listo para firmar y enviar (por burofax si quieres que quede constancia).
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <a href={`/api/facturas/${doc.id}/reclamacion?empresa=1`} download className={pill}>
              ⬇ Cliente empresa o autónomo
            </a>
            <a href={`/api/facturas/${doc.id}/reclamacion`} download className={pill}>
              ⬇ Cliente particular
            </a>
          </div>
          <p className="mt-2 text-[11px] text-slate-500">
            A empresas y autónomos se les pueden reclamar intereses de demora y 40 € por costes de cobro (Ley 3/2004). Es un modelo orientativo: si la deuda es grande, consúltalo con tu gestoría o un abogado.{" "}
            <Link href="/funciones/reclamar-impagos" className="underline">Más información</Link>
          </p>
        </div>
      )}
    </Tilt3D>
  );
}

/** Listado de facturas vencidas sin cobrar en /panel/facturas, con el estado de sus avisos. */
export function OverdueList({ invoices, reminders, today }: { invoices: InvoiceRow[]; reminders: InvoiceReminder[]; today: string }) {
  const overdue = invoices
    .filter((d) => d.kind === "factura" && d.status === "pendiente" && d.due_date && d.due_date < today)
    .sort((a, b) => a.due_date.localeCompare(b.due_date));
  if (!overdue.length) return null;
  const byInvoice = new Map(reminders.map((r) => [r.invoice_id, r]));
  const total = overdue.reduce((a, d) => a + d.total_cents, 0);
  const sinAvisos = overdue.filter((d) => d.client.email && !byInvoice.has(d.id));
  return (
    <section id="impagadas" className="mb-6 scroll-mt-24">
      <Tilt3D className="rounded-2xl border border-rose-200 bg-gradient-to-br from-white via-white to-rose-50 p-5 shadow-[0_20px_50px_-25px_rgba(225,29,72,0.4)]">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-3 text-lg font-semibold text-slate-900">
            <Bell />
            <span>
              Te deben <CountUp value={total / 100} className="tabular-nums text-rose-700" />
            </span>
          </h2>
          <p className="text-sm text-slate-600">
            {overdue.length} {overdue.length === 1 ? "factura vencida" : "facturas vencidas"} sin cobrar.
            {sinAvisos.length > 0 && ` Activa los avisos y se los reclamamos por email.`}
          </p>
        </div>
      </div>
      <ul className="mt-4 divide-y divide-slate-100">
        {overdue.map((d) => {
          const r = byInvoice.get(d.id);
          const late = daysOverdue(d.due_date, today);
          return (
            <RowIn key={d.id} i={overdue.indexOf(d)}>
              <div className="min-w-0">
                <Link href={`/panel/facturas/${d.id}`} className="font-semibold text-slate-900 hover:underline">
                  {d.number} · {d.client.name || "Sin cliente"}
                </Link>
                <p className="text-xs text-slate-500">
                  {formatCents(d.total_cents)} · vencida hace {late} {late === 1 ? "día" : "días"}
                  {r ? ` · ${r.sent} de ${MAX_REMINDERS} avisos${r.active && r.sent < MAX_REMINDERS ? `, próximo el ${formatDate(r.next_date)}` : r.sent >= MAX_REMINDERS ? "" : " (en pausa)"}` : ""}
                </p>
              </div>
              {!d.client.email ? (
                <Link href={`/panel/facturas/${d.id}/editar`} className={pill}>Añadir email del cliente</Link>
              ) : !r ? (
                <InlineAction action={updateReminders} fields={{ id: d.id, op: "activar" }} label={`Activar avisos de ${d.number}`} className={pill}>
                  🔔 Activar avisos
                </InlineAction>
              ) : r.sent >= MAX_REMINDERS ? (
                <a href={`/api/facturas/${d.id}/reclamacion?empresa=1`} download className={pill}>📄 Carta de reclamación</a>
              ) : (
                <Link href={`/panel/facturas/${d.id}`} className={pill}>Ver avisos</Link>
              )}
            </RowIn>
          );
        })}
      </ul>
      </Tilt3D>
    </section>
  );
}
