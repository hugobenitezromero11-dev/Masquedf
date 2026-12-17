"use client";

import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ComponentType, type PointerEvent, type ReactNode, type SVGProps } from "react";
import { IconBox, IconCalc, IconChart, IconChat, IconCheck, IconConvert, IconInvoice, IconMic, IconNote, IconShield, IconSparkles, IconTable } from "@/components/icons";
import { LIMITE_DIA } from "@/lib/ia/shared";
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

function ConverterDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const step = useLoop(2, 1800, ref);
  const word = step === 1;
  const formats = ["PDF", "DOCX", "XLSX", "ODT", "CSV", "EPUB", "JPG", "PNG", "WEBP", "HEIC", "JSON", "vCard"];
  return (
    <div ref={ref} aria-hidden="true" className="mt-6 grid items-center gap-5 sm:grid-cols-[auto_1fr]">
      <div className="mx-auto [perspective:600px]">
        <motion.div
          animate={{ rotateY: word ? 180 : 0 }}
          transition={{ duration: 0.7, ease: EASE }}
          className="relative h-28 w-24 [transform-style:preserve-3d]"
        >
          {[
            { l: "PDF", c: "bg-rose-500", back: false },
            { l: "WORD", c: "bg-blue-600", back: true },
          ].map((f) => (
            <div
              key={f.l}
              className="absolute inset-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-md [backface-visibility:hidden]"
              style={f.back ? { transform: "rotateY(180deg)" } : undefined}
            >
              <div className="space-y-1.5 p-3">
                <div className="h-1.5 w-12 rounded bg-slate-200" />
                <div className="h-1.5 w-14 rounded bg-slate-200" />
                <div className="h-1.5 w-10 rounded bg-slate-200" />
              </div>
              <div className={`absolute inset-x-0 bottom-0 py-1.5 text-center text-xs font-black text-white ${f.c}`}>{f.l}</div>
            </div>
          ))}
        </motion.div>
      </div>
      <div>
        <div className="flex items-center gap-2 rounded-full border border-brand-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-sm">
          <svg viewBox="0 0 24 24" className="h-4 w-4 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          pdf a word
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {formats.map((f, i) => (
            <motion.span
              key={f}
              initial={{ opacity: 0, scale: 0.6 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 + i * 0.05, type: "spring", stiffness: 400, damping: 18 }}
              className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600"
            >
              {f}
            </motion.span>
          ))}
          <span className="rounded-md bg-brand-50 px-2 py-0.5 text-[11px] font-bold text-brand-700">+14</span>
        </div>
        <p className="mt-3 text-xs font-semibold text-emerald-700">🔒 Se convierte en tu dispositivo</p>
      </div>
    </div>
  );
}

function VoiceDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const step = useLoop(4, 900, ref);
  const parts = ["Hola Lucía,", " te confirmo", " el presupuesto."];
  return (
    <div ref={ref} aria-hidden="true" className="mt-6">
      <div className="flex items-center gap-3">
        <span className="relative grid h-12 w-12 shrink-0 place-items-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white">
          <span className="absolute inset-0 animate-ping rounded-full bg-fuchsia-400/40" />
          <IconMic className="relative h-6 w-6" />
        </span>
        <div className="flex h-10 flex-1 items-center gap-[3px]">
          {Array.from({ length: 22 }).map((_, i) => (
            <motion.span
              key={i}
              className="w-full rounded-full bg-gradient-to-t from-violet-500 to-sky-400"
              animate={{ height: [6, 10 + ((i * 7) % 26), 6] }}
              transition={{ duration: 0.9, repeat: Infinity, delay: (i % 6) * 0.1, ease: "easeInOut" }}
            />
          ))}
        </div>
      </div>
      <p className="mt-4 min-h-12 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700">
        {parts.slice(0, step).join("")}
        <span className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-violet-500 align-middle" />
      </p>
    </div>
  );
}

function CalcDemo() {
  const chips = ["IVA", "IRPF", "Precio/hora", "Margen", "Plazos", "%", "Préstamo", "Ahorro"];
  return (
    <div aria-hidden="true" className="mt-6">
      <div className="flex flex-wrap gap-1.5">
        {chips.map((c, i) => (
          <span key={c} className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${i === 0 ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-600"}`}>
            {c}
          </span>
        ))}
      </div>
      <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm">
        <div className="flex justify-between text-slate-500"><span>Base</span><span>1000,00 €</span></div>
        <div className="flex justify-between text-slate-500"><span>+ IVA 21 %</span><CountUp value={210} delay={0.3} /></div>
        <div className="mt-2 flex items-end justify-between border-t border-slate-200 pt-2">
          <span className="font-semibold text-slate-700">Total</span>
          <CountUp value={1210} delay={0.5} className="font-display text-2xl font-bold text-slate-900" />
        </div>
      </div>
    </div>
  );
}

function UtilitiesDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const step = useLoop(5, 1200, ref);
  const tiles = [
    { e: "▦", t: "Código QR", d: "Wifi, web, contacto" },
    { e: "🖼️", t: "Fotos ligeras", d: "Hasta un 90 % menos" },
    { e: "🎵", t: "Audio y MP3", d: "De tus vídeos" },
    { e: "🔑", t: "Contraseñas", d: "Seguras y fáciles" },
    { e: "👥", t: "Dividir gastos", d: "Cuentas claras" },
  ];
  return (
    <div ref={ref} aria-hidden="true" className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-5">
      {tiles.map((x, i) => (
        <motion.div
          key={x.t}
          animate={{ scale: step === i ? 1.05 : 1, y: step === i ? -3 : 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 18 }}
          className={`rounded-2xl border p-3 transition-colors duration-500 ${step === i ? "border-amber-300 bg-amber-50 shadow-md" : "border-slate-200 bg-slate-50"}`}
        >
          <span className="text-2xl">{x.e}</span>
          <p className="mt-1 text-xs font-bold text-slate-900">{x.t}</p>
          <p className="text-[11px] text-slate-500">{x.d}</p>
        </motion.div>
      ))}
    </div>
  );
}

/* ---------- Asistente IA ---------- */

const AI_CASES = [
  {
    ask: "Escribe un email a un cliente que aún no me ha pagado",
    intro: "Aquí lo tienes, amable pero claro:",
    lines: ["Hola, Marta: te escribo por la factura F-0012 de 450 €, que vencía el día 5.", "¿Podrías confirmarme cuándo podrás hacer el pago? ¡Gracias!"],
    action: "📝 Guardar en notas",
    list: false,
  },
  {
    ask: "Hazme un plan para abrir mi tienda online",
    intro: "¡Vamos! Estos son los pasos:",
    lines: ["Elegir nombre y dominio", "Hacer fotos de los productos", "Configurar los pagos", "Anunciarlo en Instagram"],
    action: "✅ Añadir 4 tareas",
    list: true,
  },
  {
    ask: "Tengo huevos, calabacín y queso. ¿Qué cocino?",
    intro: "Tortilla de calabacín y queso · 15 min",
    lines: ["Sofríe el calabacín en dados", "Bate 4 huevos con el queso", "Cuaja a fuego medio y dale la vuelta"],
    action: "📝 Guardar en notas",
    list: true,
  },
];

function AiDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const step = useLoop(AI_CASES.length * 5, 1300, ref);
  const c = AI_CASES[Math.floor(step / 5)];
  const phase = step % 5;
  return (
    <div ref={ref} aria-hidden="true" className="relative mx-auto w-full max-w-md">
      <div className="absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-br from-brand-400/25 via-fuchsia-400/20 to-amber-300/25 blur-2xl" />
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-brand-900/10">
        <div className="flex items-center gap-2 border-b border-slate-100 px-4 py-3">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-brand-500 to-fuchsia-500 text-white">
            <IconChat className="h-4 w-4" />
          </span>
          <span className="text-sm font-bold text-slate-900">Asistente IA</span>
          <span className="ml-auto rounded-full bg-fuchsia-50 px-2 py-0.5 text-[11px] font-semibold text-fuchsia-700">✨ incluido</span>
        </div>
        <div className="flex h-[17rem] flex-col gap-2.5 overflow-hidden bg-slate-50/60 p-4 text-sm">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={c.ask}
              initial={{ opacity: 0, y: 16, scale: 0.95 }}
              animate={{ opacity: phase >= 1 ? 1 : 0, y: phase >= 1 ? 0 : 16, scale: phase >= 1 ? 1 : 0.95 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4, ease: EASE }}
              className="ml-auto max-w-[85%] origin-bottom-right rounded-2xl rounded-br-md bg-brand-600 px-3.5 py-2.5 font-medium text-white"
            >
              {c.ask}
            </motion.div>
          </AnimatePresence>
          {phase === 2 && (
            <div className="flex w-fit gap-1 rounded-2xl rounded-bl-md bg-white px-3.5 py-3 ring-1 ring-slate-200">
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  className="h-2 w-2 rounded-full bg-slate-400"
                  animate={{ y: [0, -4, 0] }}
                  transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.12 }}
                />
              ))}
            </div>
          )}
          {phase >= 3 && (
            <motion.div
              key={c.intro}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: EASE }}
              className="max-w-[92%] rounded-2xl rounded-bl-md bg-white px-3.5 py-2.5 text-slate-700 ring-1 ring-slate-200"
            >
              <p className="font-semibold text-slate-900">{c.intro}</p>
              {c.list ? (
                <ol className="mt-1.5 space-y-0.5">
                  {c.lines.map((l, i) => (
                    <motion.li key={l} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + i * 0.12 }}>
                      {i + 1}. {l}
                    </motion.li>
                  ))}
                </ol>
              ) : (
                c.lines.map((l, i) => (
                  <motion.p key={l} className="mt-1.5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 + i * 0.2 }}>
                    {l}
                  </motion.p>
                ))
              )}
              <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px] font-semibold">
                <span className="rounded-full bg-slate-100 px-2 py-1 text-slate-600">📋 Copiar</span>
                <motion.span
                  animate={phase === 4 ? { scale: [1, 1.12, 1], backgroundColor: "#d1fae5", color: "#047857" } : { scale: 1, backgroundColor: "#f1f5f9", color: "#475569" }}
                  transition={{ duration: 0.4 }}
                  className="rounded-full px-2 py-1"
                >
                  {phase === 4 ? "✓ Hecho" : c.action}
                </motion.span>
              </div>
            </motion.div>
          )}
        </div>
        <div className="flex items-center gap-2 border-t border-slate-100 px-3 py-2.5">
          <span className="flex-1 truncate rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-400">Pregúntame lo que quieras…</span>
          <span className="grid h-8 w-8 place-items-center rounded-full bg-slate-100 text-slate-500">
            <IconMic className="h-4 w-4" />
          </span>
          <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-600 text-white">➤</span>
        </div>
      </div>
    </div>
  );
}

const AI_USES = [
  "✍️ Corregir textos",
  "✉️ Escribir emails",
  "🌍 Traducir",
  "📝 Resumir",
  "💬 Responder clientes",
  "⭐ Responder reseñas",
  "📱 Ideas para redes",
  "✅ Plan paso a paso",
  "🗓️ Organizar la semana",
  "🍳 Recetas",
  "🧒 Explícamelo fácil",
  "🎁 Ideas de regalo",
];

function AiCard() {
  return (
    <div className="grid gap-8 md:grid-cols-[1.1fr_1fr] md:items-center">
      <div>
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-fuchsia-500 text-white transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110">
            <IconChat className="h-6 w-6" />
          </span>
          <span className="rounded-full bg-gradient-to-r from-brand-600 to-fuchsia-600 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">Nuevo</span>
        </div>
        <h3 className="mt-4 font-display text-2xl font-bold text-slate-900 sm:text-3xl">Asistente con inteligencia artificial</h3>
        <p className="mt-2 leading-relaxed text-slate-600">
          Pídele lo que necesites, escribiendo o con tu voz: te escribe emails, corrige y traduce textos, resume documentos y te organiza la semana.
          Con un toque, su respuesta se convierte en tareas o se guarda en tus notas.
        </p>
        <ul className="mt-5 flex flex-wrap gap-2">
          {AI_USES.map((u, i) => (
            <motion.li
              key={u}
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 + i * 0.04, ease: EASE, duration: 0.4 }}
              className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700"
            >
              {u}
            </motion.li>
          ))}
        </ul>
        <p className="mt-5 text-xs text-slate-500">
          Incluido en tu suscripción, sin coste extra: hasta {LIMITE_DIA} mensajes al día. Tus conversaciones se quedan en tu dispositivo.
        </p>
      </div>
      <AiDemo />
    </div>
  );
}

/* ---------- VERI*FACTU ---------- */

function VerifactuDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const step = useLoop(4, 1300, ref);
  const regs = [
    { n: "F-2026-0041", h: "3C46…2F60" },
    { n: "F-2026-0042", h: "F7B9…2B97" },
    { n: "R-2026-0001", h: "1775…0C68" },
  ];
  // Patrón fijo con aspecto de QR (decorativo).
  const qr = "1110111010100111011101001010110011100111101010010110111011101011001010111001011101011";
  return (
    <div ref={ref} aria-hidden="true" className="mt-6 grid gap-4 sm:grid-cols-[auto_1fr] sm:items-center">
      <div className="mx-auto w-28 rounded-xl border border-slate-200 bg-white p-2.5 text-center shadow-sm">
        <p className="text-left text-[9px] font-semibold text-slate-600">QR tributario:</p>
        <div className="mt-1 grid grid-cols-9 gap-px">
          {qr.slice(0, 81).split("").map((c, i) => (
            <span key={i} className={`aspect-square ${c === "1" ? "bg-slate-900" : "bg-white"}`} />
          ))}
        </div>
        <p className="mt-1 text-[10px] font-bold tracking-wide text-slate-900">VERI*FACTU</p>
      </div>
      <ol className="space-y-2">
        {regs.map((r, i) => {
          const sent = step > i;
          return (
            <li key={r.n} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-xs">
              <span className="min-w-0">
                <span className="block font-semibold text-slate-800">{r.n}</span>
                <span className="block font-mono text-[10px] text-slate-400">huella {r.h}</span>
              </span>
              <motion.span
                initial={false}
                animate={{ backgroundColor: sent ? "#d1fae5" : "#f1f5f9", color: sent ? "#047857" : "#64748b" }}
                className="shrink-0 rounded-full px-2 py-0.5 font-semibold"
              >
                {sent ? "✓ Enviado a la AEAT" : "Registrando…"}
              </motion.span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/* ---------- Gestoría ---------- */

function GestoriaDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const step = useLoop(5, 900, ref);
  const files = ["📄 Facturas emitidas (12 PDF)", "📊 Ingresos y gastos.xlsx", "🧮 Resumen 303 y 130.pdf"];
  return (
    <div ref={ref} aria-hidden="true" className="mt-6 rounded-2xl border border-slate-100 bg-slate-50 p-3 text-xs">
      <p className="font-semibold text-slate-800">📦 4T 2026.zip</p>
      <ul className="mt-2 space-y-1.5">
        {files.map((f, i) => (
          <motion.li key={f} initial={false} animate={{ opacity: step > i ? 1 : 0.25, x: step > i ? 0 : -6 }} className="rounded-lg bg-white px-2 py-1.5 text-slate-700 shadow-sm">
            {f}
          </motion.li>
        ))}
      </ul>
      <motion.p initial={false} animate={{ opacity: step >= 4 ? 1 : 0 }} className="mt-2 font-semibold text-emerald-700">
        ✓ Enviado a tu gestoría
      </motion.p>
    </div>
  );
}

/* ---------- Rejilla ---------- */

export function Features({ verifactuListo = false }: { verifactuListo?: boolean }) {
  const cards = [
    {
      span: "lg:col-span-6",
      icon: IconChat,
      tint: "",
      title: "Asistente con inteligencia artificial",
      text: "",
      demo: <AiCard />,
      custom: true,
    },
    {
      span: "lg:col-span-4",
      icon: IconInvoice,
      tint: "bg-brand-50 text-brand-600",
      title: "Facturas y presupuestos",
      text: "Con tu logo y tus colores, en tres diseños profesionales. IVA e IRPF al céntimo, numeración automática y PDF. Tus presupuestos, tu cliente los acepta con un clic y se convierten solos en factura.",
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
      span: "lg:col-span-4",
      icon: IconConvert,
      tint: "bg-violet-50 text-violet-600",
      title: "Conversor de archivos",
      text: "PDF a Word, Excel a CSV, fotos del iPhone a JPG… 26 formatos y un buscador. Tus archivos no salen de tu dispositivo.",
      demo: <ConverterDemo />,
    },
    {
      span: "lg:col-span-2",
      icon: IconMic,
      tint: "bg-fuchsia-50 text-fuchsia-600",
      title: "Voz a texto",
      text: "Dicta en vez de escribir y guárdalo en tus notas. También te lee los textos en voz alta.",
      demo: <VoiceDemo />,
    },
    {
      span: "lg:col-span-2",
      icon: IconCalc,
      tint: "bg-indigo-50 text-indigo-600",
      title: "Calculadoras",
      text: "IVA, factura con IRPF, precio por hora, margen, plazos, porcentajes, préstamo y ahorro.",
      demo: <CalcDemo />,
    },
    {
      span: "lg:col-span-4",
      icon: IconSparkles,
      tint: "bg-amber-50 text-amber-600",
      title: "Utilidades para el día a día",
      text: "Para tu negocio y para ti: QR de tu wifi, fotos que pesan menos, el MP3 de tus vídeos, contraseñas seguras y gastos compartidos con amigos.",
      demo: <UtilitiesDemo />,
    },
    {
      span: "lg:col-span-4",
      icon: IconShield,
      tint: "bg-slate-900 text-white",
      title: verifactuListo ? "VERI*FACTU incluido" : "Preparado para VERI*FACTU",
      text: `Cada factura con su registro y huella encadenada, el QR tributario y el envío a Hacienda. Sin editar a escondidas: se corrige con una rectificativa en un clic.${verifactuListo ? "" : " Activación muy pronto."}`,
      demo: <VerifactuDemo />,
    },
    {
      span: "lg:col-span-2",
      icon: IconBox,
      tint: "bg-teal-50 text-teal-600",
      title: "Envíalo a la gestoría",
      text: "Facturas en PDF, Excel de ingresos y gastos y resumen del 303 y el 130, en un ZIP o por email.",
      demo: <GestoriaDemo />,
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
          <Spotlight className={c.custom ? "border-brand-200 bg-gradient-to-br from-white via-white to-brand-50/60 ring-1 ring-brand-100" : undefined}>
            {c.custom ? (
              c.demo
            ) : c.wide ? (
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
