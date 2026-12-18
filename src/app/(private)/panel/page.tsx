import type { Metadata } from "next";
import Link from "next/link";
import { Dashboard, type DashboardData } from "@/components/panel/dashboard";
import { TaxPiggyCard } from "@/components/panel/tax-piggy";
import { EnergyPartnerCard } from "@/components/panel/energy-partner";
import { OnboardingChecklist } from "@/components/onboarding/onboarding-checklist";
import { onboardingProgress } from "@/lib/onboarding";
import { REFERRAL_PERCENT_OFF, REFERRALS_NEEDED } from "@/lib/referrals/rules";
import { requireSubscriber } from "@/lib/auth/guards";
import { getRepo } from "@/lib/data/repo";
import { APP_TIMEZONE, formatDate, todayISO } from "@/lib/time";
import { monthlySeries, monthOf, shiftMonth } from "@/lib/tools/finance";
import type { Transaction } from "@/lib/tools/finance";
import { filingDeadline, previousQuarter, quarterOf, taxPiggy } from "@/lib/tools/fiscal";
import type { InvoiceRow } from "@/lib/tools/invoice";
import type { Appointment } from "@/lib/tools/notes";

export const metadata: Metadata = { title: "Resumen" };

type Task = { id: string; title: string; due_date: string | null; priority: "baja" | "media" | "alta"; done: boolean; created_at: string };

const PRIORITY = { alta: 0, media: 1, baja: 2 } as const;

function greeting(now: Date) {
  const h = Number(new Intl.DateTimeFormat("es-ES", { hour: "numeric", hourCycle: "h23", timeZone: APP_TIMEZONE }).format(now));
  return h < 6 ? "Buenas noches" : h < 14 ? "Buenos días" : h < 21 ? "Buenas tardes" : "Buenas noches";
}

const monthLabel = (m: string, style: "long" | "short") =>
  new Intl.DateTimeFormat("es-ES", { month: style, timeZone: "UTC" }).format(new Date(`${m}-01T00:00:00Z`)).replace(".", "");

export default async function PanelPage({ searchParams }: PageProps<"/panel">) {
  const user = await requireSubscriber("/panel");
  const sp = await searchParams;
  const repo = await getRepo(user.id);
  const now = new Date();
  const today = todayISO(now);
  const month = monthOf(today);
  const quarter = quarterOf(today);
  const prevQuarter = previousQuarter(quarter);
  // Para el gráfico (6 meses) y para el 130, que acumula desde el 1 de enero del año del trimestre anterior.
  const sixMonths = `${shiftMonth(month, -5)}-01`;
  const yearStart = `${prevQuarter.year}-01-01`;
  const txFrom = yearStart < sixMonths ? yearStart : sixMonths;

  const [tasks, appts, docs, txs, anyTx] = await Promise.all([
    repo.list<Task>("tasks", { filters: [{ column: "done", op: "eq", value: false }] }),
    repo.list<Appointment>("appointments", {
      filters: [{ column: "starts_at", op: "gte", value: now.toISOString() }],
      orderBy: "starts_at",
    }),
    repo.list<InvoiceRow>("invoices"),
    repo.list<Transaction>("transactions", { filters: [{ column: "date", op: "gte", value: txFrom }] }),
    repo.list<Pick<Transaction, "id">>("transactions", { limit: 1 }),
  ]);
  const invoices = docs.filter((d) => d.kind === "factura");
  const progress = onboardingProgress(docs, anyTx.length);

  const nextTasks = [...tasks]
    .sort((a, b) => (a.due_date ?? "9999").localeCompare(b.due_date ?? "9999") || PRIORITY[a.priority] - PRIORITY[b.priority])
    .slice(0, 4);
  const pending = invoices.filter((i) => i.status === "pendiente");
  const series = monthlySeries(txs, month, 6);
  const piggy = taxPiggy(docs, txs, quarter);
  const prevPiggy = today <= filingDeadline(prevQuarter) ? taxPiggy(docs, txs, prevQuarter) : null;
  const cur = series[series.length - 1];
  const whenFmt = new Intl.DateTimeFormat("es-ES", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: APP_TIMEZONE });

  const data: DashboardData = {
    greeting: `${greeting(now)} 👋`,
    name: "",
    welcome: sp.bienvenida === "1",
    onboardingHref: progress.complete ? null : "/panel/primeros-pasos",
    tasks: {
      pending: tasks.length,
      overdue: tasks.filter((t) => t.due_date && t.due_date < today).length,
      next: nextTasks.map((t) => ({
        id: t.id,
        title: t.title,
        due: t.due_date ? formatDate(t.due_date) : null,
        overdue: Boolean(t.due_date && t.due_date < today),
        priority: t.priority,
      })),
    },
    appointments: {
      upcoming: appts.length,
      next: appts.slice(0, 2).map((a) => ({ id: a.id, title: a.title, when: whenFmt.format(new Date(a.starts_at)), location: a.location })),
    },
    invoices: {
      pendingCount: pending.length,
      pendingCents: pending.reduce((s, i) => s + i.total_cents, 0),
      overdueCount: pending.filter((i) => i.due_date && i.due_date < today).length,
    },
    month: {
      label: monthLabel(month, "long"),
      income: cur.income,
      expenses: cur.expenses,
      balance: cur.balance,
      series: series.map((s) => ({ label: monthLabel(s.month, "short"), income: s.income, expenses: s.expenses })),
    },
  };

  return (
    <>
      <OnboardingChecklist progress={progress} />
      <EnergyPartnerCard />
      <Dashboard d={data} />
      <TaxPiggyCard current={piggy} previous={prevPiggy} />
      <section aria-labelledby="novedades-panel" className="mx-auto mt-6 max-w-6xl rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="novedades-panel" className="font-display text-lg font-bold text-slate-900">🆕 Novedades</h2>
          <Link href="/novedades" className="text-sm font-semibold text-brand-700 hover:underline">Ver todas →</Link>
        </div>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { href: "/cuenta#verifactu", emoji: "🛡️", t: "VERI*FACTU", d: "Registro, QR tributario y envío a Hacienda." },
            { href: "/panel/facturas", emoji: "✍️", t: "Presupuestos con un clic", d: "Comparte el enlace y tu cliente lo acepta." },
            { href: "/panel/facturas#gestoria", emoji: "📦", t: "Envíalo a la gestoría", d: "ZIP con facturas, Excel y 303/130." },
            { href: "/panel/asistente", emoji: "📊", t: "Asistente con tus datos", d: "Pregunta por tu IVA o tus cobros." },
          ].map((n) => (
            <li key={n.t}>
              <Link href={n.href} className="flex h-full gap-3 rounded-xl bg-slate-50 p-3 transition hover:bg-brand-50">
                <span aria-hidden="true" className="text-xl">{n.emoji}</span>
                <span>
                  <span className="block text-sm font-semibold text-slate-900">{n.t}</span>
                  <span className="block text-xs text-slate-600">{n.d}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <Link
        href="/cuenta#invita"
        data-track="Panel → invitar"
        className="mx-auto mt-6 flex max-w-6xl items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-4 text-white shadow-md transition hover:brightness-110"
      >
        <span className="font-semibold">
          🎁 Invita a {REFERRALS_NEEDED} amigos y llévate un {REFERRAL_PERCENT_OFF} % de descuento en tu suscripción
        </span>
        <span aria-hidden="true" className="shrink-0 rounded-full bg-white/20 px-3 py-1 text-sm font-bold">Invitar →</span>
      </Link>
    </>
  );
}
