import type { Metadata } from "next";
import Link from "next/link";
import { DownloadButton } from "@/components/download-button";
import { CategoryBars, Legend, MonthlyChart, type MonthPoint } from "@/components/finance-charts";
import { ActionForm, TextField } from "@/components/forms";
import { InlineAction } from "@/components/inline-action";
import { SubmitButton } from "@/components/submit-button";
import { TransactionForm } from "@/components/transaction-form";
import { Card, cx, EmptyState, PageHeader } from "@/components/ui";
import { requireSubscriber } from "@/lib/auth/guards";
import { getRepo } from "@/lib/data/repo";
import { centsToInput, formatCents } from "@/lib/money";
import { formatDate, formatDateTime, todayISO } from "@/lib/time";
import { toCsv } from "@/lib/tools/data-cleaner";
import {
  byCategory,
  monthlySeries,
  monthOf,
  portfolioTotals,
  shiftMonth,
  type Investment,
  type Transaction,
} from "@/lib/tools/finance";
import { createInvestment, createTransaction, deleteInvestment, deleteTransaction, updateInvestmentPrice } from "./actions";

export const metadata: Metadata = { title: "Finanzas" };

const monthName = (m: string, style: "long" | "short" = "long") =>
  new Intl.DateTimeFormat("es-ES", { month: style, year: style === "long" ? "numeric" : "2-digit", timeZone: "UTC" }).format(
    new Date(`${m}-01T00:00:00Z`),
  );
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function Kpi({ label, value, hint, tone }: { label: string; value: string; hint?: string; tone?: "pos" | "neg" }) {
  return (
    <Card className="p-4">
      <p className="text-sm text-slate-600">{label}</p>
      <p className={cx("mt-1 text-2xl font-bold tabular-nums", tone === "neg" ? "text-red-700" : "text-slate-900")}>{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </Card>
  );
}

export default async function FinanzasPage({ searchParams }: PageProps<"/panel/finanzas">) {
  const user = await requireSubscriber("/panel/finanzas");
  const sp = await searchParams;
  const current = monthOf(todayISO());
  const mes = typeof sp.mes === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(sp.mes) ? sp.mes : current;
  const vista = sp.vista === "inversiones" ? "inversiones" : "movimientos";
  const repo = await getRepo(user.id);

  const tabs = (
    <nav aria-label="Secciones de finanzas" className="mb-6 flex gap-1 border-b border-slate-200">
      {(["movimientos", "inversiones"] as const).map((v) => (
        <Link
          key={v}
          href={`/panel/finanzas?vista=${v}${v === "movimientos" && mes !== current ? `&mes=${mes}` : ""}`}
          aria-current={vista === v ? "page" : undefined}
          className={cx(
            "-mb-px border-b-2 px-4 py-2 text-sm font-medium",
            vista === v ? "border-brand-600 text-brand-700" : "border-transparent text-slate-600 hover:text-slate-900",
          )}
        >
          {v === "movimientos" ? "Ingresos y gastos" : "Inversiones"}
        </Link>
      ))}
    </nav>
  );

  if (vista === "inversiones") {
    const invs = await repo.list<Investment>("investments", { orderBy: "name" });
    const t = portfolioTotals(invs);
    const pct = (p: number | null) => (p === null ? "—" : `${p >= 0 ? "+" : ""}${p.toFixed(2).replace(".", ",")} %`);
    return (
      <>
        <PageHeader title="Finanzas" description="Controla ingresos, gastos e inversiones. Los precios de las inversiones los actualizas tú." />
        {tabs}
        <div className="grid gap-4 sm:grid-cols-3">
          <Kpi label="Invertido" value={formatCents(t.invested_cents)} />
          <Kpi label="Valor actual" value={formatCents(t.value_cents)} />
          <Kpi label="Ganancia / pérdida" value={`${formatCents(t.gain_cents)}`} hint={pct(t.gain_pct)} tone={t.gain_cents < 0 ? "neg" : "pos"} />
        </div>

        <Card className="mt-6">
          <h2 className="font-semibold">Añadir inversión</h2>
          <ActionForm action={createInvestment} className="mt-3 grid gap-3 sm:grid-cols-6">
            <TextField name="name" label="Nombre" placeholder="Fondo indexado global" className="sm:col-span-3" maxLength={100} required />
            <TextField name="ticker" label="Símbolo (opcional)" placeholder="VWCE" className="sm:col-span-3" maxLength={20} />
            <TextField name="quantity" label="Cantidad" inputMode="decimal" placeholder="10" className="sm:col-span-2" required />
            <TextField name="buy_price" label="Precio de compra (€)" inputMode="decimal" placeholder="100,00" className="sm:col-span-2" required />
            <TextField name="current_price" label="Precio actual (€)" inputMode="decimal" hint="Si lo dejas vacío, el de compra" className="sm:col-span-2" />
            <div className="sm:col-span-6">
              <SubmitButton pendingText="Guardando…">Añadir inversión</SubmitButton>
            </div>
          </ActionForm>
        </Card>

        <Card className="mt-6">
          <h2 className="font-semibold">Cartera</h2>
          {t.perf.length === 0 ? (
            <div className="mt-3"><EmptyState>Aún no has añadido inversiones.</EmptyState></div>
          ) : (
            <div className="relative mt-3 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-slate-600">
                  <tr>
                    <th scope="col" className="py-2 pr-3 font-medium">Inversión</th>
                    <th scope="col" className="px-3 py-2 text-right font-medium">Cantidad</th>
                    <th scope="col" className="px-3 py-2 text-right font-medium">Invertido</th>
                    <th scope="col" className="px-3 py-2 text-right font-medium">Valor</th>
                    <th scope="col" className="px-3 py-2 text-right font-medium">Resultado</th>
                    <th scope="col" className="px-3 py-2 font-medium">Precio actual</th>
                    <th scope="col" className="py-2 pl-3"><span className="sr-only">Acciones</span></th>
                  </tr>
                </thead>
                <tbody>
                  {t.perf.map((p) => (
                    <tr key={p.id} className="border-b border-slate-100 align-top">
                      <td className="py-3 pr-3">
                        <p className="font-medium">{p.name}</p>
                        {p.ticker && <p className="text-xs text-slate-500">{p.ticker}</p>}
                      </td>
                      <td className="px-3 py-3 text-right tabular-nums">{String(p.quantity).replace(".", ",")}</td>
                      <td className="px-3 py-3 text-right tabular-nums">{formatCents(p.invested_cents)}</td>
                      <td className="px-3 py-3 text-right tabular-nums">{formatCents(p.value_cents)}</td>
                      <td className={cx("px-3 py-3 text-right tabular-nums", p.gain_cents < 0 ? "text-red-700" : "text-emerald-700")}>
                        {p.gain_cents >= 0 ? "▲" : "▼"} {formatCents(p.gain_cents)}
                        <span className="block text-xs">{pct(p.gain_pct)}</span>
                      </td>
                      <td className="px-3 py-3">
                        <ActionForm action={updateInvestmentPrice} className="flex items-start gap-1" showSuccess={false}>
                          <input type="hidden" name="id" value={p.id} />
                          <TextField name="current_price" label={`Precio actual de ${p.name}`} srOnlyLabel inputMode="decimal" defaultValue={centsToInput(p.current_price_cents)} className="w-28" />
                          <SubmitButton variant="secondary" pendingText="…" className="px-3">OK</SubmitButton>
                        </ActionForm>
                        {p.price_updated_at && <p className="mt-1 text-xs text-slate-500">Actualizado {formatDateTime(p.price_updated_at)}</p>}
                      </td>
                      <td className="py-3 pl-3 text-right">
                        <InlineAction action={deleteInvestment} fields={{ id: p.id }} label={`Borrar ${p.name}`} confirm={`¿Borrar ${p.name}?`} className="text-xs text-red-700 hover:underline">
                          Borrar
                        </InlineAction>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="mt-4 text-xs text-slate-500">Información orientativa. No es asesoramiento financiero ni fiscal.</p>
        </Card>
      </>
    );
  }

  const txs = await repo.list<Transaction>("transactions", { orderBy: "date", ascending: false });
  const series: MonthPoint[] = monthlySeries(txs, mes, 12).map((m) => ({
    month: m.month,
    label: monthName(m.month, "short"),
    income: m.income,
    expenses: m.expenses,
  }));
  const sel = series[series.length - 1];
  const prev = series[series.length - 2];
  const year = mes.slice(0, 4);
  const ytd = txs.filter((t) => t.date.startsWith(year) && t.date.slice(0, 7) <= mes);
  const ytdIncome = ytd.filter((t) => t.kind === "ingreso").reduce((a, t) => a + t.amount_cents, 0);
  const ytdExpenses = ytd.filter((t) => t.kind === "gasto").reduce((a, t) => a + t.amount_cents, 0);
  const cats = byCategory(txs, mes, "gasto");
  const monthTxs = txs.filter((t) => monthOf(t.date) === mes);
  const diff = (a: number, b: number) => (b === 0 ? undefined : `${a >= b ? "+" : ""}${Math.round(((a - b) / b) * 100)} % vs. ${monthName(prev.month, "short")}`);
  const csv = toCsv({
    headers: ["Fecha", "Tipo", "Categoría", "Descripción", "Importe"],
    rows: txs.map((t) => [t.date, t.kind, t.category, t.description, centsToInput(t.kind === "gasto" ? -t.amount_cents : t.amount_cents)]),
  }, ";");

  return (
    <>
      <PageHeader
        title="Finanzas"
        description="Controla ingresos, gastos e inversiones."
        actions={txs.length > 0 && <DownloadButton filename="movimientos.csv" content={"﻿" + csv} mime="text/csv">Exportar CSV</DownloadButton>}
      />
      {tabs}

      <div className="mb-4 flex items-center gap-2">
        <Link href={`/panel/finanzas?mes=${shiftMonth(mes, -1)}`} className="rounded-lg px-2 py-1 text-slate-600 hover:bg-slate-100" aria-label="Mes anterior">←</Link>
        <h2 className="min-w-40 text-center text-lg font-semibold">{capitalize(monthName(mes))}</h2>
        <Link href={`/panel/finanzas?mes=${shiftMonth(mes, 1)}`} className="rounded-lg px-2 py-1 text-slate-600 hover:bg-slate-100" aria-label="Mes siguiente">→</Link>
        {mes !== current && <Link href="/panel/finanzas" className="ml-2 text-sm text-brand-700 underline">Hoy</Link>}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Kpi label="Ingresos del mes" value={formatCents(sel.income)} hint={diff(sel.income, prev.income)} />
        <Kpi label="Gastos del mes" value={formatCents(sel.expenses)} hint={diff(sel.expenses, prev.expenses)} />
        <Kpi label="Balance del mes" value={formatCents(sel.income - sel.expenses)} tone={sel.income - sel.expenses < 0 ? "neg" : "pos"} hint={`En ${year}: ${formatCents(ytdIncome - ytdExpenses)}`} />
      </div>

      <Card className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold">Últimos 12 meses</h2>
          <Legend />
        </div>
        {/* En móvil el gráfico se desplaza en horizontal para que las etiquetas sigan legibles. */}
        <div className="relative -mx-2 mt-3 overflow-x-auto px-2">
          <div className="min-w-[560px]">
            <MonthlyChart data={series} selected={mes} />
          </div>
        </div>
        <details className="mt-2 text-sm">
          <summary className="cursor-pointer text-brand-700">Ver como tabla</summary>
          <div className="relative mt-2 overflow-x-auto">
            <table className="w-full text-right tabular-nums">
              <thead className="text-slate-600">
                <tr>
                  <th scope="col" className="py-1 text-left font-medium">Mes</th>
                  <th scope="col" className="py-1 font-medium">Ingresos</th>
                  <th scope="col" className="py-1 font-medium">Gastos</th>
                  <th scope="col" className="py-1 font-medium">Balance</th>
                </tr>
              </thead>
              <tbody>
                {series.map((m) => (
                  <tr key={m.month} className="border-t border-slate-100">
                    <th scope="row" className="py-1 text-left font-normal">{capitalize(monthName(m.month))}</th>
                    <td>{formatCents(m.income)}</td>
                    <td>{formatCents(m.expenses)}</td>
                    <td>{formatCents(m.income - m.expenses)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <h2 className="font-semibold">Añadir movimiento</h2>
          <div className="mt-3">
            <TransactionForm action={createTransaction} defaultDate={mes === current ? todayISO() : `${mes}-01`} />
          </div>
        </Card>
        <Card className="lg:col-span-2">
          <h2 className="font-semibold">Gastos por categoría</h2>
          <div className="mt-3">
            {cats.length === 0 ? <EmptyState>Sin gastos este mes.</EmptyState> : <CategoryBars items={cats} total={sel.expenses} />}
          </div>
        </Card>
      </div>

      <Card className="mt-6">
        <h2 className="font-semibold">Movimientos de {monthName(mes)}</h2>
        {monthTxs.length === 0 ? (
          <div className="mt-3"><EmptyState>No hay movimientos este mes.</EmptyState></div>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100">
            {monthTxs.map((t) => (
              <li key={t.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-medium">{t.description || t.category}</p>
                  <p className="text-xs text-slate-500">{formatDate(t.date)} · {t.category}</p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className={cx("tabular-nums font-medium", t.kind === "gasto" ? "text-slate-900" : "text-emerald-700")}>
                    {t.kind === "gasto" ? "−" : "+"}{formatCents(t.amount_cents)}
                  </span>
                  <InlineAction action={deleteTransaction} fields={{ id: t.id }} label={`Borrar ${t.description || t.category}`} confirm="¿Borrar este movimiento?" className="text-xs text-red-700 hover:underline">
                    Borrar
                  </InlineAction>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
