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
import { convertQuoteToInvoice, deleteInvoice, setInvoiceStatus, shareQuote } from "../actions";
import { ShareLink } from "@/components/quotes/share-link";
import { appUrl } from "@/lib/env";
import { invoiceUrl, quoteUrl } from "@/lib/quotes/token";
import { formatDateTime } from "@/lib/time";
import { verifactuDeFactura } from "@/lib/verifactu/view";
import { FirstDocCelebration } from "@/components/onboarding/first-doc-celebration";
import { RecurringControls } from "@/components/invoice/recurring-panel";
import { RecurringForm } from "@/components/invoice/recurring-form";
import { addMonths } from "@/lib/recurring/core";
import { listRecurring } from "@/lib/recurring/view";
import { addDays } from "@/lib/time";
import { ReminderPanel } from "@/components/invoice/reminder-panel";
import { listReminders } from "@/lib/reminders/view";

export const metadata: Metadata = { title: "Documento" };

export default async function InvoicePage({ params, searchParams }: PageProps<"/panel/facturas/[id]">) {
  const { id } = await params;
  const primera = (await searchParams).primera === "1";
  const user = await requireSubscriber(`/panel/facturas/${id}`);
  const parsed = idSchema.safeParse(id);
  if (!parsed.success) notFound();
  const repo = await getRepo(user.id);
  const doc = await repo.get<InvoiceRow>("invoices", parsed.data);
  if (!doc) notFound();

  const isInvoice = doc.kind === "factura";
  const title = isInvoice ? "Factura" : "Presupuesto";
  const overdue = isInvoice && doc.status === "pendiente" && !!doc.due_date && doc.due_date < todayISO();
  const vf = isInvoice ? await verifactuDeFactura(user.id, doc.id) : { regs: [], qr: null };
  const registered = vf.regs.length > 0;
  const shared = !isInvoice && doc.public_token ? quoteUrl(appUrl(), doc.public_token) : null;
  const sharedInvoice = isInvoice && doc.public_token && doc.status !== "anulada" ? invoiceUrl(appUrl(), doc.public_token) : null;
  const brand = issuerOf(doc.issuer);
  const canCollect = Boolean(brand.pay_url || brand.iban);
  const recurringRows = isInvoice ? await listRecurring(repo) : null;
  const recurring = recurringRows?.find((r) => r.source_invoice_id === doc.id) ?? null;
  const reminderRows = isInvoice ? await listReminders(repo) : null;
  const reminder = reminderRows?.find((r) => r.invoice_id === doc.id) ?? null;
  const tomorrow = addDays(todayISO(), 1);
  let suggested = addMonths(doc.issue_date, 1);
  while (suggested < tomorrow) suggested = addMonths(suggested, 1, Number(doc.issue_date.slice(8, 10)));
  const from = doc.issuer.trade_name || doc.issuer.name;
  const mailto = doc.client.email
    ? `mailto:${doc.client.email}?subject=${encodeURIComponent(`${title} ${doc.number}`)}&body=${encodeURIComponent(
        sharedInvoice
          ? `Hola,\n\nTe envío la factura ${doc.number} por importe de ${formatCents(doc.total_cents)}. Puedes verla, descargarla y pagarla aquí:\n${sharedInvoice}\n\nUn saludo,\n${from}`
          : shared
          ? `Hola,\n\nTe envío el presupuesto ${doc.number} por importe de ${formatCents(doc.total_cents)}. Puedes verlo, descargarlo y aceptarlo aquí:\n${shared}\n\nUn saludo,\n${from}`
          : `Hola,\n\nTe adjunto ${isInvoice ? "la factura" : "el presupuesto"} ${doc.number} por importe de ${formatCents(doc.total_cents)}.\n\nUn saludo,\n${from}`,
      )}`
    : null;

  return (
    <>
      {primera && <FirstDocCelebration kind={doc.kind} pdfHref={`/api/facturas/${doc.id}/pdf`} mailto={mailto} />}
      <div className="no-print mb-6 space-y-4">
        <p className="text-sm">
          <Link href="/panel/facturas" className="text-brand-700 underline">← Facturas y presupuestos</Link>
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <PrintButton />
          <a href={`/api/facturas/${doc.id}/pdf`} download className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100">
            ⬇ Descargar PDF
          </a>
          {!registered && <ButtonLink href={`/panel/facturas/${doc.id}/editar`} variant="secondary">Editar</ButtonLink>}
          {isInvoice && !doc.rectifica && (
            <ButtonLink href={`/panel/facturas/nueva?rectificar=${doc.id}`} variant="secondary">Rectificar</ButtonLink>
          )}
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
          {!registered && <InlineAction action={deleteInvoice} fields={{ id: doc.id }} label={`Borrar ${doc.number}`} confirm={`¿Borrar ${doc.number}? No se puede deshacer.`} variant="ghost" className="text-red-700">
            Borrar
          </InlineAction>}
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
        {registered && (
          <section className="rounded-2xl border border-slate-200 bg-white p-4 text-sm">
            <h2 className="font-semibold text-slate-900">🛡️ Registro VERI*FACTU</h2>
            <ul className="mt-2 space-y-1.5">
              {vf.regs.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="font-medium">{r.tipo === "alta" ? "Alta" : "Anulación"}</span>
                  <span
                    className={
                      r.estado === "correcto"
                        ? "rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-800"
                        : r.estado === "pendiente"
                          ? "rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800"
                          : "rounded-full bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-800"
                    }
                  >
                    {r.estado === "correcto" ? "Enviado a la AEAT" : r.estado === "pendiente" ? "Pendiente de envío" : r.estado === "aceptado_errores" ? "Aceptado con errores" : "Rechazado por la AEAT"}
                  </span>
                  <span className="text-xs text-slate-500">{formatDateTime(r.created_at)}</span>
                  {r.csv && <span className="font-mono text-xs text-slate-500">CSV {r.csv}</span>}
                  {r.error && <span className="w-full text-xs text-red-700">{r.error}</span>}
                  <span className="w-full break-all font-mono text-[11px] text-slate-400">Huella {r.huella}</span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-slate-500">Las facturas registradas no se pueden editar ni borrar. Para corregirla, usa «Rectificar»; si no debió emitirse, márcala como anulada.</p>
          </section>
        )}
        {!isInvoice && (
          <section className="rounded-2xl border border-brand-200 bg-brand-50/50 p-4">
            {doc.accepted_at ? (
              <p className="text-sm text-slate-800">
                ✅ <strong>Aceptado por el cliente</strong>
                {doc.accepted_name ? ` (${doc.accepted_name})` : ""} el {formatDateTime(doc.accepted_at)}.{" "}
                {doc.invoice_id && (
                  <Link href={`/panel/facturas/${doc.invoice_id}`} className="font-semibold text-brand-700 underline">Ver la factura creada</Link>
                )}
              </p>
            ) : shared ? (
              <>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-semibold text-slate-900">🔗 Enlace para tu cliente</h2>
                  <InlineAction action={shareQuote} fields={{ id: doc.id, on: "0" }} label="Desactivar el enlace" confirm="El enlace dejará de funcionar. ¿Seguro?" className="text-xs text-slate-500 underline">
                    Desactivar enlace
                  </InlineAction>
                </div>
                <ShareLink url={shared} number={doc.number} clientEmail={doc.client.email} from={from} />
                <p className="mt-2 text-xs text-slate-600">
                  Tu cliente lo ve con tu logo, lo descarga en PDF y lo acepta con un clic. Te avisamos por email y la factura se crea sola.
                </p>
              </>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-semibold text-slate-900">🔗 Que tu cliente lo acepte con un clic</h2>
                  <p className="text-sm text-slate-600">Crea un enlace: lo ve con tu logo, lo descarga y pulsa «Aceptar». Te avisamos y se convierte en factura.</p>
                </div>
                <InlineAction action={shareQuote} fields={{ id: doc.id, on: "1" }} label="Crear enlace para el cliente" variant="primary">
                  Crear enlace
                </InlineAction>
              </div>
            )}
          </section>
        )}
        {isInvoice && doc.status !== "anulada" && (doc.status === "pendiente" || sharedInvoice) && (
          <section className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
            {sharedInvoice ? (
              <>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-semibold text-slate-900">💳 Enlace para que te paguen</h2>
                  <InlineAction action={shareQuote} fields={{ id: doc.id, on: "0" }} label="Desactivar el enlace" confirm="El enlace dejará de funcionar. ¿Seguro?" className="text-xs text-slate-500 underline">
                    Desactivar enlace
                  </InlineAction>
                </div>
                <ShareLink url={sharedInvoice} number={doc.number} clientEmail={doc.client.email} from={from} kind="factura" />
                <p className="mt-2 text-xs text-slate-600">
                  {canCollect
                    ? `Tu cliente ve la factura, la descarga y paga ${brand.pay_url ? "con tu enlace de pago" : "por transferencia"}${brand.pay_url && brand.iban ? " o por transferencia" : ""}. El dinero va directo a tu cuenta; cuando lo recibas, márcala como pagada.`
                    : "Añade tu IBAN o tu enlace de pago (Stripe, PayPal.me…) en «Tu marca y diseño» al editar la factura para que aparezca el botón de pagar."}
                </p>
              </>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-semibold text-slate-900">💳 Cobra antes con un enlace de pago</h2>
                  <p className="text-sm text-slate-600">
                    Tu cliente abre la factura en el móvil y paga con un botón{brand.iban ? " o copia tu IBAN" : ""}.
                    {!brand.pay_url && " Añade tu enlace de Stripe o PayPal.me en «Tu marca y diseño» para el botón «Pagar ahora»."}
                  </p>
                </div>
                <InlineAction action={shareQuote} fields={{ id: doc.id, on: "1" }} label="Crear enlace de pago" variant="primary">
                  Crear enlace
                </InlineAction>
              </div>
            )}
          </section>
        )}
        {isInvoice && reminderRows && doc.status === "pendiente" && <ReminderPanel doc={doc} row={reminder} today={todayISO()} />}
        {isInvoice && recurringRows && (recurring || doc.status !== "anulada") && (
          <section className="rounded-2xl border border-violet-200 bg-violet-50/50 p-4">
            <h2 className="font-semibold text-slate-900">🔁 {recurring ? "Factura recurrente" : "Repetir esta factura"}</h2>
            {recurring ? (
              <div className="mt-2">
                <RecurringControls r={recurring} back={`/panel/facturas/${doc.id}`} clientEmail={doc.client.email} />
              </div>
            ) : (
              <>
                <p className="text-sm text-slate-600">
                  ¿Cobras una cuota fija a {doc.client.name || "este cliente"}? Se emitirá sola con un número nuevo, los mismos conceptos e importes, y te avisaremos.
                </p>
                <RecurringForm id={doc.id} suggested={suggested} min={tomorrow} clientEmail={doc.client.email} />
              </>
            )}
          </section>
        )}
        {mailto && !shared && !sharedInvoice && (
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
          verifactu: vf.qr,
          rectifica: doc.rectifica ?? null,
        }}
      />
    </>
  );
}
