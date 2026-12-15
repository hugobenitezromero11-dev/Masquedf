"use client";

import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ComponentType, type PointerEvent, type ReactNode, type SVGProps } from "react";
import { IconChart, IconCheck, IconInvoice, IconNote, IconTable } from "@/components/icons";
import { CountUp } from "./count-up";
import { staggerChild, staggerParent } from "./reveal";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Repite un contador de pasos mientras la tarjeta está a la vista. */
function useLoop(steps: number, ms: number, ref: React.RefObject<Element | null>) {
  const inView = useInView(ref, { margin: "-60px" });
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!inView || reduce) return;
    const t = setInterval(() => setStep((s) => (s + 1) % steps), ms);
    return () => clearInterval(t);
  }, [inView, reduce, steps, ms]);
  return reduce ? steps - 1 : step;
}

function Spotlight({ children, className }: { children: ReactNode; className?: string }) {
  function onMove(e: PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
  }
  return (
    <div
      onPointerMove={onMove}
      className={`group relative h-full overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm transition-[transform,box-shadow] duration-500 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-500/10 sm:p-7 ${className ?? ""}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{ background: "radial-gradient(420px circle at var(--x, 50%) var(--y, 50%), rgba(99,102,241,0.10), transparent 60%)" }}
      />
      <div className="relative flex h-full flex-col">{children}</div>
    </div>
  );
}

function Head({ icon: Icon, tint, title, text }: { icon: ComponentType<SVGProps<SVGSVGElement>>; tint: string; title: string; text: string }) {
  return (
    <>
      <span className={`grid h-11 w-11 place-items-center rounded-2xl ${tint} transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110`}>
        <Icon className="h-6 w-6" />
      </span>
      <h3 className="mt-4 font-display text-xl font-bold text-slate-900">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">{text}</p>
    </>
  );
}

/* ---------- Ilustraciones animadas ---------- */

function TasksDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const step = useLoop(5, 1100, ref);
  const tasks = ["Llamar a la gestoría", "Enviar factura de noviembre", "Preparar presupuesto"];
  return (
    <div ref={ref} aria-hidden="true" className="mt-6 space-y-2">
      {tasks.map((t, i) => {
        const done = step > i;
        return (
          <div key={t} className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5 text-sm">
            <motion.span
              animate={{ backgroundColor: done ? "#10b981" : "#ffffff", borderColor: done ? "#10b981" : "#cbd5e1", scale: done ? [1, 1.25, 1] : 1 }}
              transition={{ duration: 0.35 }}
              className="grid h-5 w-5 place-items-center rounded-md border-2"
            >
              <motion.svg viewBox="0 0 16 16" className="h-3 w-3" initial={false} animate={{ opacity: done ? 1 : 0 }}>
                <path d="M3 8.5l3 3 7-7" fill="none" stroke="white" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </motion.svg>
            </motion.span>
            <span className={`transition-all duration-500 ${done ? "text-slate-400 line-through" : "text-slate-700"}`}>{t}</span>
          </div>
        );
      })}
      <div className="flex items-center gap-1.5 pt-2">
        {Array.from({ length: 7 }).map((_, i) => (
          <motion.span
            key={i}
            className="h-6 flex-1 rounded-md"
            initial={{ backgroundColor: "#e2e8f0" }}
            whileInView={{ backgroundColor: i < 6 ? "#6366f1" : "#e2e8f0" }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 + i * 0.1 }}
          />
        ))}
        <span className="ml-2 text-xs font-semibold text-brand-700">6/7 días</span>
      </div>
    </div>
  );
}

function InvoiceDemo() {
  const rows = [
    { c: "Diseño de logotipo", v: "450,00 €" },
    { c: "Web de una página", v: "200,99 €" },
  ];
  return (
    <div aria-hidden="true" className="mt-6 rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-4 sm:p-5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-bold text-slate-900">FACTURA F-2026-0002</span>
        <motion.span
          initial={{ opacity: 0, scale: 0.6, rotate: -12 }}
          whileInView={{ opacity: 1, scale: 1, rotate: -6 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 300, damping: 14, delay: 1.6 }}
          className="rounded-md border-2 border-emerald-500 px-2 py-0.5 text-[11px] font-black uppercase tracking-wider text-emerald-600"
        >
          Pagada
        </motion.span>
      </div>
      <div className="mt-3 space-y-1.5 text-sm">
        {rows.map((r, i) => (
          <motion.div
            key={r.c}
            initial={{ opacity: 0, x: -12 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 + i * 0.15, ease: EASE, duration: 0.6 }}
            className="flex justify-between text-slate-600"
          >
            <span>{r.c}</span>
            <span className="tabular-nums">{r.v}</span>
          </motion.div>
        ))}
      </div>
      <div className="mt-3 space-y-1 border-t border-dashed border-slate-200 pt-3 text-xs text-slate-500">
        <div className="flex justify-between"><span>Base imponible</span><CountUp value={650.99} delay={0.4} /></div>
        <div className="flex justify-between"><span>IVA 21 %</span><CountUp value={136.71} delay={0.6} /></div>
        <div className="flex justify-between"><span>Retención IRPF 15 %</span><span>−<CountUp value={97.65} delay={0.8} /></span></div>
      </div>
      <div className="mt-3 flex items-end justify-between border-t border-slate-200 pt-3">
        <span className="text-sm font-semibold text-slate-700">Total</span>
        <CountUp value={690.05} delay={1} className="font-display text-3xl font-bold text-slate-900" />
      </div>
    </div>
  );
}

function DataDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const step = useLoop(3, 1800, ref);
  const all = [
    { id: 1, t: "ana@correo.es", p: "+34 600 111 222" },
    { id: 2, t: "ANA@correo.es ", p: "600111222", dup: true },
    { id: 3, t: "luis@empresa.com", p: "+34 655 333 444" },
    { id: 4, t: "luis@empresa.com", p: "655 33 34 44", dup: true },
  ];
  const clean = step >= 1;
  const rows = clean ? all.filter((r) => !r.dup) : all;
  return (
    <div ref={ref} aria-hidden="true" className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 font-mono text-[11.5px]">
      <div className="flex items-center justify-between border-b border-slate-200 bg-white px-3 py-2 font-sans text-xs">
        <span className="font-semibold text-slate-700">contactos.csv</span>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={clean ? "c" : "d"}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${clean ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}
          >
            {clean ? "✓ 2 duplicados quitados" : "4 filas · 2 duplicadas"}
          </motion.span>
        </AnimatePresence>
      </div>
      <ul className="divide-y divide-slate-200">
        <AnimatePresence initial={false}>
          {rows.map((r) => (
            <motion.li
              key={r.id}
              layout
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0, x: 30, backgroundColor: "#ffe4e6" }}
              transition={{ duration: 0.5, ease: EASE }}
              className={`flex justify-between gap-2 overflow-hidden px-3 py-2 ${r.dup ? "text-rose-600" : "text-slate-700"}`}
            >
              <span className="truncate">{r.t}</span>
              <span className="shrink-0">{r.p}</span>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}

function FinanceDemo() {
  const data = [
    [40, 28], [55, 36], [48, 44], [66, 40], [60, 50], [82, 47], [74, 52], [90, 58],
  ];
  return (
    <div aria-hidden="true" className="mt-6">
      <div className="flex flex-wrap items-end gap-6">
        <div>
          <p className="text-xs text-slate-500">Balance del mes</p>
          <CountUp value={1240.5} signed className="font-display text-3xl font-bold text-emerald-600" />
        </div>
        <div className="flex gap-4 pb-1.5 text-xs text-slate-500">
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-[#257de0]" />Ingresos</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-[#f47230]" />Gastos</span>
        </div>
        <motion.span
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 1.2 }}
          className="mb-1 ml-auto rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200"
        >
          Inversiones +12,40 %
        </motion.span>
      </div>
      <div className="mt-4 flex h-36 items-end gap-3 border-b border-slate-200">
        {data.map(([a, b], i) => (
          <div key={i} className="flex h-full flex-1 items-end justify-center gap-1">
            <motion.span
              className="w-full max-w-4 origin-bottom rounded-t bg-[#257de0]"
              style={{ height: `${a}%` }}
              initial={{ scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, ease: EASE, delay: 0.1 + i * 0.07 }}
            />
            <motion.span
              className="w-full max-w-4 origin-bottom rounded-t bg-[#f47230]"
              style={{ height: `${b}%` }}
              initial={{ scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, ease: EASE, delay: 0.15 + i * 0.07 }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

function NotesDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const step = useLoop(4, 1300, ref);
  const tags = ["#clientes", "#ideas", "#urgente"];
  return (
    <div ref={ref} aria-hidden="true" className="mt-6 space-y-3">
      <div className="rotate-[-1.5deg] rounded-2xl border border-amber-200 bg-amber-50 p-4 shadow-sm transition-transform duration-500 group-hover:rotate-0">
        <p className="text-sm font-semibold text-amber-900">Ideas para la web nueva</p>
        <p className="mt-1 text-xs leading-relaxed text-amber-800/80">Portfolio con casos reales, precios claros y formulario de contacto…</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {tags.map((t, i) => (
            <motion.span
              key={t}
              initial={false}
              animate={{ opacity: step > i ? 1 : 0, scale: step > i ? 1 : 0.6 }}
              transition={{ type: "spring", stiffness: 420, damping: 18 }}
              className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-amber-700 ring-1 ring-amber-200"
            >
              {t}
            </motion.span>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3">
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-600 text-white">
          <span className="text-[10px] font-semibold uppercase leading-none">Jue</span>
          <span className="font-display text-lg font-bold leading-none">18</span>
        </div>
        <div className="min-w-0 text-sm">
          <p className="font-semibold text-slate-900">Reunión con cliente</p>
          <p className="text-xs text-slate-500">10:30 · aviso 30 min antes · .ics</p>
        </div>
      </div>
    </div>
  );
}

/* ---------- Rejilla ---------- */

export function Features() {
  const cards = [
    {
      span: "lg:col-span-4",
      icon: IconInvoice,
      tint: "bg-brand-50 text-brand-600",
      title: "Facturas y presupuestos",
      text: "IVA y retención de IRPF calculados al céntimo, numeración automática y versión lista para imprimir o guardar en PDF.",
      demo: <InvoiceDemo />,
    },
    {
      span: "lg:col-span-2",
      icon: IconCheck,
      tint: "bg-emerald-50 text-emerald-600",
      title: "Tareas y hábitos",
      text: "Prioridades, fechas límite, rachas y recordatorios.",
      demo: <TasksDemo />,
    },
    {
      span: "lg:col-span-2",
      icon: IconTable,
      tint: "bg-rose-50 text-rose-600",
      title: "Limpieza de datos",
      text: "Sube un CSV o un PDF y quita duplicados, normaliza emails y teléfonos.",
      demo: <DataDemo />,
    },
    {
      span: "lg:col-span-4",
      icon: IconChart,
      tint: "bg-sky-50 text-sky-600",
      title: "Gastos, ingresos e inversiones",
      text: "Registra movimientos por categoría, mira tu balance mes a mes y sigue la rentabilidad de tus inversiones.",
      demo: <FinanceDemo />,
    },
    {
      span: "lg:col-span-6 xl:col-span-6",
      icon: IconNote,
      tint: "bg-amber-50 text-amber-600",
      title: "Notas y citas",
      text: "Notas con etiquetas y búsqueda, citas con aviso y exportación a Markdown o a tu calendario.",
      demo: <NotesDemo />,
      wide: true,
    },
  ];

  return (
    <motion.ul
      variants={staggerParent}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-100px" }}
      className="mt-12 grid gap-5 lg:grid-cols-6"
    >
      {cards.map((c) => (
        <motion.li key={c.title} variants={staggerChild} className={c.span}>
          <Spotlight>
            {c.wide ? (
              <div className="grid gap-6 md:grid-cols-2 md:items-center">
                <div>
                  <Head icon={c.icon} tint={c.tint} title={c.title} text={c.text} />
                </div>
                <div className="md:-mt-6">{c.demo}</div>
              </div>
            ) : (
              <>
                <Head icon={c.icon} tint={c.tint} title={c.title} text={c.text} />
                <div className="mt-auto">{c.demo}</div>
              </>
            )}
          </Spotlight>
        </motion.li>
      ))}
    </motion.ul>
  );
}
