"use client";

import Link from "next/link";
import { motion, useReducedMotion, type Variants } from "motion/react";
import type { ReactNode } from "react";
import { CountUp } from "@/components/landing/count-up";
import { IconCalc, IconChart, IconChat, IconCheck, IconConvert, IconInvoice, IconMic, IconNote, IconSparkles } from "@/components/icons";

const EASE = [0.22, 1, 0.36, 1] as const;

export type DashboardData = {
  greeting: string;
  name: string;
  welcome: boolean;
  /** Si quedan primeros pasos por hacer, enlace al asistente. */
  onboardingHref: string | null;
  tasks: { pending: number; overdue: number; next: { id: string; title: string; due: string | null; overdue: boolean; priority: string }[] };
  appointments: { upcoming: number; next: { id: string; title: string; when: string; location: string }[] };
  invoices: { pendingCount: number; pendingCents: number; overdueCount: number };
  month: { label: string; income: number; expenses: number; balance: number; series: { label: string; income: number; expenses: number }[] };
};

const parent: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };
const child: Variants = {
  hidden: { opacity: 0, y: 18, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.55, ease: EASE } },
};

function Kpi({ href, label, icon: Icon, color, children, hint, hintTone }: { href: string; label: string; icon: (p: { className?: string }) => ReactNode; color: string; children: ReactNode; hint?: string; hintTone?: "bad" | "good" }) {
  return (
    <motion.li variants={child}>
      <Link href={href} className="group relative block h-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-200">
        <span aria-hidden="true" className={`absolute -right-8 -top-8 h-24 w-24 rounded-full bg-gradient-to-br opacity-15 blur-xl transition-opacity group-hover:opacity-30 ${color}`} />
        <span className={`relative grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br text-white ${color}`} aria-hidden="true">
          <Icon className="h-5 w-5" />
        </span>
        <p className="relative mt-3 text-sm text-slate-600">{label}</p>
        <p className="relative font-display text-2xl font-bold text-slate-900 sm:text-3xl">{children}</p>
        {hint && <p className={`relative mt-0.5 text-xs ${hintTone === "bad" ? "font-semibold text-rose-600" : hintTone === "good" ? "text-emerald-700" : "text-slate-500"}`}>{hint}</p>}
      </Link>
    </motion.li>
  );
}

function MonthChart({ series }: { series: DashboardData["month"]["series"] }) {
  const reduce = useReducedMotion();
  const max = Math.max(1, ...series.flatMap((s) => [s.income, s.expenses]));
  return (
    <div>
      <div className="flex h-36 items-end gap-3" role="img" aria-label={`Ingresos y gastos de los últimos ${series.length} meses`}>
        {series.map((s, i) => (
          <div key={s.label} className="flex h-full flex-1 flex-col justify-end">
            <div className="flex h-full items-end justify-center gap-1">
              {[
                { v: s.income, c: "bg-emerald-400" },
                { v: s.expenses, c: "bg-rose-400" },
              ].map((b, j) => (
                <motion.span
                  key={j}
                  className={`w-1/3 max-w-4 rounded-t-md ${b.c}`}
                  initial={reduce ? false : { height: 0 }}
                  animate={{ height: `${Math.max(2, (b.v / max) * 100)}%` }}
                  transition={{ duration: 0.8, delay: 0.3 + i * 0.06 + j * 0.03, ease: EASE }}
                />
              ))}
            </div>
            <span className="mt-1.5 text-center text-[11px] capitalize text-slate-500">{s.label}</span>
          </div>
        ))}
      </div>
      <p className="mt-3 flex gap-4 text-xs text-slate-500">
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-emerald-400" />Ingresos</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-rose-400" />Gastos</span>
      </p>
    </div>
  );
}

const TOOLS = [
  { href: "/panel/asistente", label: "Asistente IA", text: "Emails, resúmenes, ideas…", icon: IconChat, color: "from-violet-500 to-fuchsia-500" },
  { href: "/panel/convertir", label: "Convertir archivos", text: "PDF, Word, Excel, imágenes…", icon: IconConvert, color: "from-brand-500 to-fuchsia-500" },
  { href: "/panel/voz", label: "Voz a texto", text: "Dicta y guarda en notas", icon: IconMic, color: "from-fuchsia-500 to-sky-400" },
  { href: "/panel/calculadoras", label: "Calculadoras", text: "IVA, IRPF, tarifa por hora", icon: IconCalc, color: "from-amber-500 to-emerald-400" },
  { href: "/panel/facturas/nueva", label: "Nueva factura", text: "Con tu logo, en un minuto", icon: IconInvoice, color: "from-sky-500 to-brand-500" },
  { href: "/panel/utilidades", label: "Utilidades", text: "QR, fotos, MP3, contraseñas…", icon: IconSparkles, color: "from-rose-500 to-amber-400" },
];

export function Dashboard({ d }: { d: DashboardData }) {
  const eur = (c: number) => (c / 100).toLocaleString("es-ES", { style: "currency", currency: "EUR" });
  return (
    <div className="space-y-6">
      {d.welcome && (
        <motion.div
          initial={{ opacity: 0, y: -10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6, ease: EASE }}
          role="status"
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-fuchsia-600 to-sky-500 p-6 text-white shadow-xl"
        >
          <p className="font-display text-2xl font-bold">¡Bienvenida/o a Masquedf! 🎉</p>
          <p className="mt-1 max-w-xl text-white/90">Tu suscripción está activa. Deja lista tu primera factura en 2 minutos: tus datos, tu logo, tu cliente y listo.</p>
          {d.onboardingHref && (
            <Link
              href={d.onboardingHref}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 shadow-lg transition hover:scale-[1.03]"
            >
              Empezar primeros pasos <span aria-hidden>→</span>
            </Link>
          )}
        </motion.div>
      )}

      <div>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm font-medium text-brand-700">
          {d.greeting}
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 12, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.6, ease: EASE }}
          className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
        >
          Tu resumen{d.name ? `, ${d.name}` : ""}
        </motion.h1>
      </div>

      <motion.ul variants={parent} initial="hidden" animate="show" className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Indicadores">
        <Kpi href="/panel/tareas" label="Tareas pendientes" icon={IconCheck} color="from-brand-500 to-indigo-400" hint={d.tasks.overdue ? `${d.tasks.overdue} con fecha pasada` : "Todo al día"} hintTone={d.tasks.overdue ? "bad" : "good"}>
          <CountUp value={d.tasks.pending} currency={false} />
        </Kpi>
        <Kpi href="/panel/notas?vista=citas" label="Próximas citas" icon={IconNote} color="from-sky-500 to-cyan-400" hint={d.appointments.next[0] ? `La próxima: ${d.appointments.next[0].when}` : "Sin citas a la vista"}>
          <CountUp value={d.appointments.upcoming} currency={false} />
        </Kpi>
        <Kpi href="/panel/facturas" label="Por cobrar" icon={IconInvoice} color="from-amber-500 to-orange-400" hint={d.invoices.overdueCount ? `${d.invoices.overdueCount} vencida${d.invoices.overdueCount > 1 ? "s" : ""}` : `${d.invoices.pendingCount} factura${d.invoices.pendingCount === 1 ? "" : "s"} pendiente${d.invoices.pendingCount === 1 ? "" : "s"}`} hintTone={d.invoices.overdueCount ? "bad" : undefined}>
          <CountUp value={d.invoices.pendingCents / 100} />
        </Kpi>
        <Kpi href="/panel/finanzas" label={`Balance de ${d.month.label}`} icon={IconChart} color={d.month.balance >= 0 ? "from-emerald-500 to-teal-400" : "from-rose-500 to-red-400"} hint={`${eur(d.month.income)} entran · ${eur(d.month.expenses)} salen`}>
          <CountUp value={d.month.balance / 100} signed />
        </Kpi>
      </motion.ul>

      <motion.div variants={parent} initial="hidden" animate="show" className="grid gap-4 lg:grid-cols-5">
        <motion.section variants={child} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-3" aria-labelledby="h-fin">
          <div className="mb-4 flex items-center justify-between">
            <h2 id="h-fin" className="font-display text-lg font-bold">Ingresos y gastos</h2>
            <Link href="/panel/finanzas" className="text-sm font-medium text-brand-700 hover:underline">Ver finanzas</Link>
          </div>
          <MonthChart series={d.month.series} />
        </motion.section>

        <motion.section variants={child} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2" aria-labelledby="h-next">
          <div className="mb-3 flex items-center justify-between">
            <h2 id="h-next" className="font-display text-lg font-bold">Lo próximo</h2>
            <Link href="/panel/tareas" className="text-sm font-medium text-brand-700 hover:underline">Ver tareas</Link>
          </div>
          {d.tasks.next.length + d.appointments.next.length === 0 ? (
            <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">Nada pendiente. ¡Buen trabajo! ✨</p>
          ) : (
            <motion.ul variants={parent} initial="hidden" animate="show" className="space-y-2">
              {d.appointments.next.map((a) => (
                <motion.li variants={child} key={a.id} className="flex items-start gap-3 rounded-xl bg-sky-50 p-3">
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-sky-500" aria-hidden="true" />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-slate-900">{a.title}</span>
                    <span className="block text-xs text-slate-600">
                      Cita · {a.when}
                      {a.location ? ` · ${a.location}` : ""}
                    </span>
                  </span>
                </motion.li>
              ))}
              {d.tasks.next.map((t) => (
                <motion.li variants={child} key={t.id} className="flex items-start gap-3 rounded-xl bg-slate-50 p-3">
                  <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${t.priority === "alta" ? "bg-rose-500" : t.priority === "media" ? "bg-amber-400" : "bg-slate-400"}`} aria-hidden="true" />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-slate-900">{t.title}</span>
                    <span className={`block text-xs ${t.overdue ? "font-semibold text-rose-600" : "text-slate-600"}`}>
                      Tarea{t.due ? ` · ${t.overdue ? "venció el" : "para el"} ${t.due}` : " · sin fecha"}
                    </span>
                  </span>
                </motion.li>
              ))}
            </motion.ul>
          )}
        </motion.section>
      </motion.div>

      <section aria-labelledby="h-tools">
        <h2 id="h-tools" className="mb-3 font-display text-lg font-bold">Atajos</h2>
        <motion.ul variants={parent} initial="hidden" animate="show" className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TOOLS.map(({ href, label, text, icon: Icon, color }) => (
            <motion.li key={href} variants={child} whileHover={{ y: -3 }} whileTap={{ scale: 0.98 }}>
              <Link href={href} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-200">
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-white ${color}`} aria-hidden="true">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-bold text-slate-900">{label}</span>
                  <span className="block truncate text-xs text-slate-500">{text}</span>
                </span>
              </Link>
            </motion.li>
          ))}
        </motion.ul>
      </section>
    </div>
  );
}
