"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import type { OnboardingProgress } from "@/lib/onboarding";
import { cx } from "@/components/ui";

const EASE = [0.22, 1, 0.36, 1] as const;
const HIDE_KEY = "masquedf:primeros-pasos-oculto";

/** Anillo de progreso que se rellena al entrar, con el porcentaje contando. */
function Ring({ percent }: { percent: number }) {
  const reduce = useReducedMotion();
  const r = 30;
  const len = 2 * Math.PI * r;
  const value = useMotionValue(0);
  const dash = useTransform(value, (v) => len - (len * v) / 100);
  const [label, setLabel] = useState(reduce ? percent : 0);
  useEffect(() => {
    const ctrl = animate(value, percent, { duration: reduce ? 0 : 1.2, ease: EASE, onUpdate: (v) => setLabel(Math.round(v)) });
    return () => ctrl.stop();
  }, [percent, reduce, value]);
  return (
    <div className="relative size-20 shrink-0" role="img" aria-label={`${percent} % completado`}>
      <svg viewBox="0 0 72 72" className="size-20 -rotate-90">
        <defs>
          <linearGradient id="pp-grad" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#6366f1" />
            <stop offset="55%" stopColor="#d946ef" />
            <stop offset="100%" stopColor="#0ea5e9" />
          </linearGradient>
        </defs>
        <circle cx="36" cy="36" r={r} fill="none" stroke="#e2e8f0" strokeWidth="7" />
        <motion.circle cx="36" cy="36" r={r} fill="none" stroke="url(#pp-grad)" strokeWidth="7" strokeLinecap="round" strokeDasharray={len} style={{ strokeDashoffset: dash }} />
      </svg>
      <span className="absolute inset-0 grid place-items-center font-display text-lg font-bold tabular-nums text-slate-900" aria-hidden>
        {label}%
      </span>
    </div>
  );
}

export function OnboardingChecklist({ progress }: { progress: OnboardingProgress }) {
  const reduce = useReducedMotion();
  const [hidden, setHidden] = useState(true);
  useEffect(() => {
    // Se lee después de montar para no desajustar el HTML del servidor.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHidden(localStorage.getItem(HIDE_KEY) === "1");
  }, []);
  if (progress.complete) return null;
  const next = progress.steps.find((s) => !s.done);

  return (
    <AnimatePresence>
      {!hidden && (
        <motion.section
          aria-labelledby="pp-title"
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, height: 0, marginBottom: 0, transition: { duration: 0.3 } }}
          transition={{ duration: 0.6, ease: EASE }}
          className="relative mx-auto mb-6 max-w-6xl overflow-hidden rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
        >
          <div className="pointer-events-none absolute -right-24 -top-24 size-64 rounded-full bg-gradient-to-br from-fuchsia-200/60 to-sky-200/60 blur-3xl" aria-hidden />
          <div className="relative flex flex-col gap-5">
            <div className="flex items-center gap-4 pr-16">
              <Ring percent={progress.percent} />
              <div>
                <h2 id="pp-title" className="font-display text-lg font-bold text-slate-900">Primeros pasos</h2>
                <p className="text-sm text-slate-600">
                  {progress.done} de {progress.total} completados
                </p>
                {next && (
                  <Link
                    href={next.href}
                    className="group mt-2 inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800"
                  >
                    {progress.done === 0 ? "Empezar (2 min)" : "Continuar"}
                    <span className="transition-transform group-hover:translate-x-0.5" aria-hidden>→</span>
                  </Link>
                )}
              </div>
            </div>
            <motion.ol
              className="grid gap-2 sm:grid-cols-3 xl:grid-cols-5"
              initial="hidden"
              animate="show"
              variants={{ show: { transition: { staggerChildren: 0.07, delayChildren: 0.2 } } }}
            >
              {progress.steps.map((s) => {
                const isNext = s.id === next?.id;
                return (
                  <motion.li key={s.id} variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE } } }}>
                    <Link
                      href={s.href}
                      aria-label={`${s.title}${s.done ? " (hecho)" : ""}`}
                      className={cx(
                        "group flex h-full items-start gap-2.5 rounded-2xl border p-3 transition",
                        s.done ? "border-emerald-100 bg-emerald-50/60" : isNext ? "border-brand-200 bg-brand-50/70 shadow-sm hover:border-brand-300" : "border-slate-100 bg-slate-50 hover:bg-slate-100",
                      )}
                    >
                      <span
                        className={cx(
                          "relative mt-0.5 grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold",
                          s.done ? "bg-emerald-500 text-white" : isNext ? "bg-brand-600 text-white" : "border-2 border-slate-300 bg-white",
                        )}
                        aria-hidden
                      >
                        {s.done ? (
                          <motion.svg viewBox="0 0 24 24" className="size-3.5">
                            <motion.path
                              d="M5 12.5l4.5 4.5L19 7.5"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={3.5}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              initial={{ pathLength: reduce ? 1 : 0 }}
                              animate={{ pathLength: 1 }}
                              transition={{ duration: 0.5, delay: 0.5, ease: EASE }}
                            />
                          </motion.svg>
                        ) : isNext ? (
                          <>
                            <span className="absolute inset-0 animate-ping rounded-full bg-brand-400 opacity-50" />
                            <span className="relative">→</span>
                          </>
                        ) : null}
                      </span>
                      <span>
                        <span className={cx("block text-sm font-semibold", s.done ? "text-emerald-900 line-through decoration-emerald-300" : "text-slate-900")}>{s.title}</span>
                        <span className="block text-xs text-slate-500">{s.hint}</span>
                      </span>
                    </Link>
                  </motion.li>
                );
              })}
            </motion.ol>
          </div>
          <button
            type="button"
            onClick={() => {
              localStorage.setItem(HIDE_KEY, "1");
              setHidden(true);
            }}
            className="absolute right-3 top-3 rounded-lg px-2 py-1 text-xs font-medium text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            Ocultar
          </button>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
