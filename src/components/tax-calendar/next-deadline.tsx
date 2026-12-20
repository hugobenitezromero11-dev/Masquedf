"use client";

import { motion, useReducedMotion } from "motion/react";
import { useSyncExternalStore } from "react";

export type NextItem = { title: string; date: string; label: string; models: string; approx?: boolean };

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const noop = () => () => {};
const daysBetween = (a: string, b: string) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 86_400_000);

/** Tarjeta 3D con el próximo plazo y los días que quedan (se calcula en el navegador con la fecha de hoy). */
export function NextDeadline({ items, initial }: { items: NextItem[]; initial: { index: number; days: number } }) {
  const reduce = useReducedMotion();
  // Fecha de hoy en el navegador (en el servidor, la de publicación).
  const t = useSyncExternalStore(noop, today, () => null);
  const found = t ? items.findIndex((i) => i.date >= t) : -1;
  const state = t && found >= 0 ? { index: found, days: daysBetween(t, items[found].date) } : initial;
  const item = items[state.index];
  if (!item) return null;
  const urgent = state.days <= 10;
  return (
    <div className="[perspective:1400px]">
      <motion.div
        initial={reduce ? false : { rotateY: -30, rotateX: 12, scale: 0.9, opacity: 0 }}
        animate={reduce ? { opacity: 1 } : { rotateY: [-10, -4, -10], rotateX: [6, 2, 6], scale: 1, opacity: 1, y: [0, -8, 0] }}
        transition={
          reduce
            ? undefined
            : {
                opacity: { duration: 0.5 },
                scale: { type: "spring", stiffness: 90, damping: 14 },
                rotateY: { duration: 8, repeat: Infinity, ease: "easeInOut" },
                rotateX: { duration: 8, repeat: Infinity, ease: "easeInOut" },
                y: { duration: 8, repeat: Infinity, ease: "easeInOut" },
              }
        }
        style={{ transformStyle: "preserve-3d" }}
        className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-900 via-indigo-950 to-fuchsia-950 p-7 text-white shadow-[0_40px_90px_-30px_rgba(168,85,247,.75)]"
      >
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-fuchsia-500/30 blur-3xl" />
        <p className="relative text-xs font-bold uppercase tracking-[0.2em] text-amber-300">Próximo plazo</p>
        <div className="relative mt-4 flex items-end gap-4" style={{ transform: "translateZ(50px)" }}>
          <motion.span
            key={state.days}
            initial={reduce ? false : { rotateX: -90, opacity: 0 }}
            animate={{ rotateX: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 160, damping: 14 }}
            className={`font-display text-7xl font-black leading-none tabular-nums sm:text-8xl ${urgent ? "text-rose-300" : "text-white"}`}
          >
            {state.days}
          </motion.span>
          <span className="pb-2 text-lg font-semibold text-slate-300">{state.days === 1 ? "día" : "días"}</span>
        </div>
        <p className="relative mt-4 font-display text-xl font-bold" style={{ transform: "translateZ(30px)" }}>
          {item.title}
        </p>
        <p className="relative mt-1 text-slate-300">
          Hasta el {item.label}
          {item.approx ? " (aprox.)" : ""}
        </p>
        <p className="relative mt-3 inline-flex rounded-full bg-white/10 px-3 py-1 text-sm font-semibold ring-1 ring-white/20">Modelos {item.models}</p>
      </motion.div>
    </div>
  );
}
