import type { Metadata } from "next";
import Link from "next/link";
import { Alert, ButtonLink, Card, cx, EmptyState, PageHeader } from "@/components/ui";
import { requireSubscriber } from "@/lib/auth/guards";
import { getRepo } from "@/lib/data/repo";
import { formatCents } from "@/lib/money";
import { addDays, formatDate, todayISO } from "@/lib/time";
import { GestoriaCard } from "@/components/gestoria/gestoria-card";
import { canSendEmail } from "@/lib/emails/transactional";
import type { Transaction } from "@/lib/tools/finance";
import { filingDeadline, previousQuarter, quarterFigures, quarterLabel, quarterOf } from "@/lib/tools/fiscal";
import type { InvoiceRow } from "@/lib/tools/invoice";
import { StatusBadge } from "@/components/invoice-status";
import { RecurringList } from "@/components/invoice/recurring-panel";
import { listRecurring } from "@/lib/recurring/view";
import { OverdueList } from "@/components/invoice/reminder-panel";
import { listReminders } from "@/lib/reminders/view";

export const metadata: Metadata = { title: "Facturas y presupuestos" };

const TABS = [
  { key: "todos", label: "Todos" },
  { key: "factura", label: "Facturas" },
  { key: "presupuesto", label: "Presupuestos" },
] as const;

export default async function InvoicesPage({ searchParams }: PageProps<"/panel/facturas">) {
  const user = await requireSubscriber("/panel/facturas");
  const sp = await searchParams;
  const tab = TABS.some((t) => t.key === sp.tipo) ? (sp.tipo as string) : "todos";
  const repo = await getRepo(user.id);
  const all = await repo.list<InvoiceRow>("invoices", { orderBy: "issue_date", ascending: false });
  const docs = tab === "todos" ? all : all.filter((d) => d.kind === tab);
  const today = todayISO();
  const year = today.slice(0, 4);

  const weekAgo = addDays(today, -7);
  const accepted = all.filter((d) => d.kind === "presupuesto" && d.accepted_at && d.accepted_at.slice(0, 10) >= weekAgo);
  const [txs, recurring, reminders] = await Promise.all([repo.list<Transaction>("transactions"), listRecurring(repo), listReminders(repo)]);
  const quarters = [previousQuarter(quarterOf(today)), quarterOf(today)].map((qt) => {
    const f = quarterFigures(all, txs, qt);
    return {
      value: `${qt.year}-${qt.q}`,
      label: quarterLabel(qt),
      facturas: f.facturas,
      iva: formatCents(f.m303.resultado_cents),
      m130: formatCents(f.m130.resultado_cents),
      deadline: formatDate(filingDeadline(qt)),
    };
  });

  const pending = all.filter((d) => d.kind === "factura" && d.status === "pendiente");
  const pendingTotal = pending.reduce((a, d) => a + d.total_cents, 0);
  const overdueCount = pending.filter((d) => d.due_date && d.due_date < today).length;
  const billedYear = all
    .filter((d) => d.kind === "factura" && d.status !== "anulada" && d.issue_date.startsWith(year))
    .reduce((a, d) => a + d.subtotal_cents, 0);

  return (
    <>
      <PageHeader
        title="Facturas y presupuestos"
        description="Crea, envía e imprime tus documentos con IVA e IRPF calculados."
        actions={
          <>
            <ButtonLink href="/panel/facturas/nueva?tipo=presupuesto" variant="secondary">Nuevo presupuesto</ButtonLink>
            <ButtonLink href="/panel/facturas/nueva">Nueva factura</ButtonLink>
          </>
        }
      />

      {accepted.length > 0 && (
        <div className="mb-6">
          <Alert kind="success" title={accepted.length === 1 ? "🎉 Un cliente ha aceptado tu presupuesto" : `🎉 ${accepted.length} presupuestos aceptados esta semana`}>
            <ul className="mt-1 space-y-0.5">
              {accepted.map((d) => (
                <li key={d.id}>
                  {d.number} · {d.client.name} · {formatCents(d.total_cents)}
                  {d.invoice_id ? (
                    <> → <Link href={`/panel/facturas/${d.invoice_id}`} className="font-semibold underline">ver la factura</Link></>
                  ) : null}
                </li>
              ))}
            </ul>
          </Alert>
        </div>
      )}

      <GestoriaCard quarters={quarters} initial={quarters[today <= filingDeadline(previousQuarter(quarterOf(today))) ? 0 : 1].value} canEmail={canSendEmail()} />

      {reminders && <OverdueList invoices={all} reminders={reminders} today={today} />}

      {recurring && <RecurringList rows={recurring} invoices={all} />}

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-sm text-slate-500">Pendiente de cobro</p>
          <p className="mt-1 text-2xl font-bold tabular-nums">{formatCents(pendingTotal)}</p>
          <p className="text-xs text-slate-500">{pending.length} {pending.length === 1 ? "factura" : "facturas"}</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Facturas vencidas</p>
          <p className={cx("mt-1 text-2xl font-bold tabular-nums", overdueCount > 0 && "text-red-700")}>{overdueCount}</p>
          <p className="text-xs text-slate-500">Pendientes con vencimiento pasado</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Facturado en {year} (base)</p>
          <p className="mt-1 text-2xl font-bold tabular-nums">{formatCents(billedYear)}</p>
          <p className="text-xs text-slate-500">Sin IVA, sin anuladas</p>
        </Card>
      </div>

      <nav aria-label="Filtrar documentos" className="mb-4 flex gap-2 text-sm">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={t.key === "todos" ? "/panel/facturas" : `/panel/facturas?tipo=${t.key}`}
            aria-current={tab === t.key ? "page" : undefined}
            className={cx("rounded-full px-3 py-1", tab === t.key ? "bg-brand-600 text-white" : "bg-white ring-1 ring-slate-200")}
          >
            {t.label}
          </Link>
        ))}
      </nav>

      {docs.length === 0 ? (
        <EmptyState>
          Aún no tienes documentos. <Link href="/panel/facturas/nueva" className="text-brand-700 underline">Crea tu primera factura</Link>.
        </EmptyState>
      ) : (
        <Card className="relative overflow-x-auto p-0">
          <table className="w-full text-sm">
            <caption className="sr-only">Listado de facturas y presupuestos</caption>
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs text-slate-500">
                <th scope="col" className="px-4 py-2 font-medium">Número</th>
                <th scope="col" className="px-4 py-2 font-medium">Cliente</th>
                <th scope="col" className="px-4 py-2 font-medium">Fecha</th>
                <th scope="col" className="px-4 py-2 font-medium">Estado</th>
                <th scope="col" className="px-4 py-2 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody>
              {docs.map((d) => {
                const overdue = d.kind === "factura" && d.status === "pendiente" && !!d.due_date && d.due_date < today;
                return (
                  <tr key={d.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                    <td className="px-4 py-2">
                      <Link href={`/panel/facturas/${d.id}`} className="font-medium text-brand-700 underline">{d.number}</Link>
                      <span className="block text-xs text-slate-500">{d.kind === "factura" ? "Factura" : "Presupuesto"}</span>
                    </td>
                    <td className="px-4 py-2">{d.client.name}</td>
                    <td className="px-4 py-2 whitespace-nowrap">{formatDate(d.issue_date)}</td>
                    <td className="px-4 py-2"><StatusBadge status={d.status} overdue={overdue} /></td>
                    <td className="px-4 py-2 text-right font-medium tabular-nums">{formatCents(d.total_cents)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      )}

      <div className="mt-6">
        <Alert kind="info" title="Antes de usar las facturas con clientes reales">
          Revisa con tu asesoría que los datos y la numeración cumplen la normativa de facturación que
          te aplique, incluidos los requisitos de los sistemas informáticos de facturación (VERI*FACTU).
        </Alert>
      </div>
    </>
  );
}
