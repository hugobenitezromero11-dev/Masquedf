"use client";

import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useEffect, useState, type PointerEvent } from "react";
import { IconChart, IconCheck, IconHome, IconInvoice, IconNote, IconTable } from "@/components/icons";
import { CountUp } from "./count-up";
import { TRIAL_DAYS } from "@/lib/billing/trial";

const EASE = [0.22, 1, 0.36, 1] as const;
const WORDS = ["tareas", "facturas", "finanzas", "notas", "citas", "archivos", "gastos"];
const TITLE = ["Tu", "oficina", "de", "autónomo,", "en", "un", "solo", "sitio."];

function RotatingWord() {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setI((v) => (v + 1) % WORDS.length), 2200);
    return () => clearInterval(t);
  }, [reduce]);
  return (
    <span className="relative inline-grid h-[1.625em] overflow-hidden align-top" aria-hidden="true">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={WORDS[i]}
          initial={{ y: "100%", opacity: 0, filter: "blur(4px)" }}
          animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
          exit={{ y: "-100%", opacity: 0, filter: "blur(4px)" }}
          transition={{ duration: 0.55, ease: EASE }}
          className="col-start-1 row-start-1 leading-[1.625] bg-gradient-to-r from-amber-200 via-fuchsia-300 to-sky-300 bg-clip-text font-semibold text-transparent"
        >
          {WORDS[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function Hero({ open, priceLabel }: { open: boolean; priceLabel: string }) {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 120, damping: 20, mass: 0.6 });
  const sy = useSpring(my, { stiffness: 120, damping: 20, mass: 0.6 });

  function onMove(e: PointerEvent<HTMLElement>) {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  }
  function onLeave() {
    mx.set(0);
    my.set(0);
  }

  return (
    <section className="px-2 pt-2 sm:px-3 sm:pt-3" aria-labelledby="hero-titulo">
      <div
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        className="relative isolate overflow-hidden rounded-[2rem] bg-brand-950 text-white"
      >
        {/* Fondo: auroras de color + rejilla */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="animate-aurora absolute -left-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-brand-500/50 blur-[110px]" />
          <div className="animate-aurora absolute -right-32 top-10 h-[30rem] w-[30rem] rounded-full bg-fuchsia-500/35 blur-[110px] [animation-delay:-6s]" />
          <div className="animate-aurora absolute -bottom-48 left-1/3 h-[30rem] w-[30rem] rounded-full bg-sky-400/30 blur-[120px] [animation-delay:-12s]" />
          <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
        </div>

        <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 pb-20 pt-16 sm:px-8 sm:pt-20 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:pb-28 lg:pt-24">
          <div>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE }}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-brand-100 backdrop-blur"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              <Link href="/novedades" className="hover:text-white">Nuevo: facturas preparadas para VERI*FACTU →</Link>
            </motion.p>

            <h1
              id="hero-titulo"
              className="mt-6 font-display text-[2.6rem] font-bold leading-[1.02] tracking-tight sm:text-6xl lg:text-[4.1rem]"
            >
              {TITLE.map((w, i) => (
                <motion.span
                  key={i}
                  className="inline-block"
                  initial={{ opacity: 0, y: "0.6em", filter: "blur(8px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{ duration: 0.8, ease: EASE, delay: 0.1 + i * 0.06 }}
                >
                  {i >= 4 ? (
                    <span className="bg-gradient-to-br from-white via-brand-100 to-brand-300 bg-clip-text text-transparent">{w}</span>
                  ) : (
                    w
                  )}
                </motion.span>
              )).flatMap((el, i) => (i === 0 ? [el] : [" ", el]))}
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: EASE, delay: 0.65 }}
              className="mt-6 max-w-xl text-lg leading-relaxed text-brand-100/85"
            >
              <span className="sr-only">Organiza tus tareas, facturas, finanzas, notas, citas, archivos y gastos sin saltar de una app a otra. Más de 20 herramientas y un asistente con inteligencia artificial, con una sola suscripción.</span>
              <span aria-hidden="true">
                Organiza tus <RotatingWord /> sin saltar de una app a otra. Más de 20 herramientas y un asistente con IA, con una sola suscripción.
              </span>
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: EASE, delay: 0.8 }}
              className="mt-9 flex flex-wrap items-center gap-3"
            >
              {open ? (
                <Link
                  href="/registro"
                  data-track="Empezar (portada)"
                  className="group relative inline-flex items-center gap-2 overflow-hidden rounded-xl bg-white px-6 py-3.5 text-base font-semibold text-brand-950 shadow-[0_10px_40px_-10px_rgba(167,139,250,0.8)] transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline-white"
                >
                  <span className="animate-shimmer absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-brand-200/70 to-transparent" aria-hidden="true" />
                  <span className="relative">Prueba {TRIAL_DAYS} días gratis</span>
                  <span className="relative transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true">→</span>
                </Link>
              ) : (
                <span className="inline-flex items-center rounded-xl bg-white/10 px-6 py-3.5 text-base font-semibold ring-1 ring-white/20">
                  Muy pronto disponible
                </span>
              )}
              <a
                href="#herramientas"
                data-track="Ver las herramientas"
                className="inline-flex items-center gap-2 rounded-xl px-5 py-3.5 text-base font-semibold text-white ring-1 ring-white/20 transition-colors hover:bg-white/10 focus-visible:outline-white"
              >
                Ver las herramientas
              </a>
              <Link
                href="/herramientas-gratis/generador-facturas"
                data-track="Factura gratis (portada)"
                className="basis-full text-sm font-medium text-brand-100/85 underline decoration-brand-300/50 underline-offset-4 hover:text-white"
              >
                ¿Solo necesitas una factura? Hazla gratis sin registrarte →
              </Link>
            </motion.div>

            <motion.ul
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 1.05 }}
              className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm text-brand-100/75"
            >
              {[`${TRIAL_DAYS} días gratis`, priceLabel + " · IVA incluido", "IA incluida", "Sin permanencia", "Pago seguro con Stripe"].map((t) => (
                <li key={t} className="flex items-center gap-1.5">
                  <IconCheck className="h-4 w-4 text-emerald-300" />
                  {t}
                </li>
              ))}
            </motion.ul>
          </div>

          <HeroDashboard sx={sx} sy={sy} />
        </div>
      </div>
    </section>
  );
}

/* ---------- Panel de muestra (decorativo) ---------- */

const BARS = [
  [52, 38],
  [64, 45],
  [58, 52],
  [76, 49],
  [70, 58],
  [92, 61],
];
const MONTHS = ["Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

function HeroDashboard({ sx, sy }: { sx: MotionValue<number>; sy: MotionValue<number> }) {
  const rotateY = useTransform(sx, (v) => v * 12);
  const rotateX = useTransform(sy, (v) => v * -10);
  const farX = useTransform(sx, (v) => v * 36);
  const farY = useTransform(sy, (v) => v * 30);
  const nearX = useTransform(sx, (v) => v * -26);
  const nearY = useTransform(sy, (v) => v * -22);

  return (
    <div aria-hidden="true" className="relative mx-auto w-full max-w-[34rem] [perspective:1400px]">
      <motion.div
        style={{ rotateX, rotateY }}
        initial={{ opacity: 0, y: 60, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 1.2, ease: EASE, delay: 0.35 }}
        className="relative [transform-style:preserve-3d]"
      >
        {/* Ventana principal */}
        <div className="overflow-hidden rounded-2xl border border-white/15 bg-white/[0.07] shadow-[0_40px_120px_-30px_rgba(0,0,0,0.7)] backdrop-blur-xl">
          <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-3">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-300/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
            <span className="ml-3 rounded-md bg-white/10 px-2.5 py-0.5 text-[11px] text-white/60">masquedf · panel</span>
          </div>
          <div className="flex">
            <div className="flex flex-col gap-3 border-r border-white/10 p-3">
              {[IconHome, IconCheck, IconInvoice, IconTable, IconChart, IconNote].map((I, i) => (
                <motion.span
                  key={i}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.9 + i * 0.07 }}
                  className={`grid h-8 w-8 place-items-center rounded-lg ${i === 4 ? "bg-white/15 text-white" : "text-white/45"}`}
                >
                  <I className="h-[18px] w-[18px]" />
                </motion.span>
              ))}
            </div>
            <div className="flex-1 p-4 sm:p-5">
              <p className="text-xs text-white/55">Resumen de diciembre</p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {[
                  { l: "Ingresos", v: 3480, c: "text-sky-300" },
                  { l: "Gastos", v: 2239.5, c: "text-orange-300" },
                  { l: "Balance", v: 1240.5, c: "text-emerald-300", s: true },
                ].map((k, i) => (
                  <div key={k.l} className="rounded-xl bg-white/[0.06] p-2.5 ring-1 ring-white/10">
                    <p className="text-[10px] text-white/55">{k.l}</p>
                    <CountUp value={k.v} signed={k.s} delay={1 + i * 0.15} className={`mt-0.5 block text-[13px] font-bold sm:text-sm ${k.c}`} />
                  </div>
                ))}
              </div>

              <div className="mt-4 flex h-28 items-end gap-2.5 rounded-xl bg-white/[0.04] px-3 pb-2 pt-3 ring-1 ring-white/10">
                {BARS.map(([a, b], i) => (
                  <div key={i} className="flex flex-1 flex-col items-center gap-1">
                    <div className="flex h-20 w-full items-end justify-center gap-[3px]">
                      <motion.span
                        className="w-1/2 max-w-3 origin-bottom rounded-t-[3px] bg-[#257de0]"
                        style={{ height: `${a}%` }}
                        initial={{ scaleY: 0 }}
                        animate={{ scaleY: 1 }}
                        transition={{ duration: 0.9, ease: EASE, delay: 1.1 + i * 0.08 }}
                      />
                      <motion.span
                        className="w-1/2 max-w-3 origin-bottom rounded-t-[3px] bg-[#f47230]"
                        style={{ height: `${b}%` }}
                        initial={{ scaleY: 0 }}
                        animate={{ scaleY: 1 }}
                        transition={{ duration: 0.9, ease: EASE, delay: 1.16 + i * 0.08 }}
                      />
                    </div>
                    <span className="text-[9px] text-white/45">{MONTHS[i]}</span>
                  </div>
                ))}
              </div>

              <ul className="mt-4 space-y-2">
                {["Enviar presupuesto a Lucía", "Pagar cuota de autónomos", "Revisar gastos del mes"].map((t, i) => (
                  <li key={t} className="flex items-center gap-2.5 rounded-lg bg-white/[0.05] px-3 py-2 text-xs text-white/80 ring-1 ring-white/10">
                    <CheckDot delay={1.8 + i * 0.45} />
                    <motion.span
                      initial={{ opacity: 1 }}
                      animate={{ opacity: i < 2 ? 0.45 : 1 }}
                      transition={{ delay: 1.9 + i * 0.45 }}
                    >
                      {t}
                    </motion.span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Tarjeta flotante: factura */}
        <motion.div
          style={{ x: farX, y: farY }}
          className="absolute -right-2 -top-10 sm:-right-10"
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: [0, -8, 0], scale: 1 }}
            transition={{ opacity: { delay: 1.3 }, scale: { delay: 1.3, duration: 0.6 }, y: { delay: 1.3, duration: 5, repeat: Infinity, ease: "easeInOut" } }}
            className="w-56 rounded-2xl border border-white/60 bg-white p-3.5 text-slate-900 shadow-2xl shadow-brand-950/40"
          >
            <div className="flex items-center justify-between">
              <span className="whitespace-nowrap text-[11px] font-semibold text-slate-500">Factura F-2026-0002</span>
              <StatusPill />
            </div>
            <p className="mt-1.5 font-display text-2xl font-bold">
              <CountUp value={690.05} delay={1.5} duration={1.4} />
            </p>
            <p className="text-[10px] text-slate-500">IVA 21 % · IRPF 15 % incluidos</p>
          </motion.div>
        </motion.div>

        {/* Tarjeta flotante: racha de hábito */}
        <motion.div style={{ x: nearX, y: nearY }} className="absolute -bottom-10 -left-2 sm:-left-10 lg:left-6">
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: [0, 7, 0], scale: 1 }}
            transition={{ opacity: { delay: 1.6 }, scale: { delay: 1.6, duration: 0.6 }, y: { delay: 1.6, duration: 6, repeat: Infinity, ease: "easeInOut" } }}
            className="flex items-center gap-3 rounded-2xl border border-white/60 bg-white p-3 pr-4 text-slate-900 shadow-2xl shadow-brand-950/40"
          >
            <Ring />
            <div>
              <p className="text-[11px] font-semibold text-slate-500">Hábito · Leer 20 min</p>
              <p className="font-display text-lg font-bold">Racha de 12 días</p>
            </div>
          </motion.div>
        </motion.div>

        {/* Aviso: recordatorio */}
        <motion.div style={{ x: nearX }} className="absolute -right-2 bottom-16 hidden sm:block sm:-right-8">
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 2.6, duration: 0.7, ease: EASE }}
            className="flex items-center gap-2 rounded-xl border border-white/20 bg-brand-900/80 px-3 py-2 text-[11px] text-white shadow-xl backdrop-blur"
          >
            <span className="grid h-6 w-6 place-items-center rounded-lg bg-amber-300 text-brand-950">
              <IconNote className="h-3.5 w-3.5" />
            </span>
            <span>
              <b className="block font-semibold">Cita en 30 min</b>
              Reunión con cliente · 10:30
            </span>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}

function CheckDot({ delay }: { delay: number }) {
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0">
      <motion.circle
        cx="10"
        cy="10"
        r="8.5"
        fill="none"
        strokeWidth="1.5"
        initial={{ stroke: "rgba(255,255,255,0.35)", fill: "rgba(52,211,153,0)" }}
        animate={{ stroke: "rgba(52,211,153,1)", fill: "rgba(52,211,153,1)" }}
        transition={{ delay, duration: 0.3 }}
      />
      <motion.path
        d="M6 10.5l2.6 2.5L14 7.5"
        fill="none"
        stroke="#1e1b4b"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ delay: delay + 0.15, duration: 0.35 }}
      />
    </svg>
  );
}

function StatusPill() {
  const [paid, setPaid] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setPaid(true), 3200);
    return () => clearTimeout(t);
  }, []);
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.span
        key={paid ? "p" : "n"}
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.7 }}
        transition={{ type: "spring", stiffness: 400, damping: 22 }}
        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${paid ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}
      >
        {paid ? "Pagada" : "Enviada"}
      </motion.span>
    </AnimatePresence>
  );
}

function Ring() {
  const C = 2 * Math.PI * 16;
  return (
    <svg viewBox="0 0 40 40" className="h-11 w-11 -rotate-90">
      <circle cx="20" cy="20" r="16" fill="none" stroke="#e0e7ff" strokeWidth="5" />
      <motion.circle
        cx="20"
        cy="20"
        r="16"
        fill="none"
        stroke="url(#ring-g)"
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray={C}
        initial={{ strokeDashoffset: C }}
        animate={{ strokeDashoffset: C * 0.2 }}
        transition={{ delay: 1.8, duration: 1.6, ease: EASE }}
      />
      <defs>
        <linearGradient id="ring-g" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#6366f1" />
          <stop offset="1" stopColor="#ec4899" />
        </linearGradient>
      </defs>
    </svg>
  );
}
