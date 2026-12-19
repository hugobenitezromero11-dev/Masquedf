"use client";

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import type { PointerEvent, ReactNode } from "react";

/**
 * Animaciones del bloque «Reclamar impagos»: tarjeta que entra girando en 3D y
 * se inclina con el ratón, campana que suena, y el recorrido de los 3 avisos
 * con sobres que vuelan al enviarse. Respeta «reducir movimiento».
 */

/** Tarjeta con entrada en 3D, inclinación con el ratón y brillo. */
export function Tilt3D({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [4, -4]), { stiffness: 160, damping: 20 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-5, 5]), { stiffness: 160, damping: 20 });
  const glare = useTransform([mx, my], ([x, y]) => `radial-gradient(circle at ${((x as number) + 0.5) * 100}% ${((y as number) + 0.5) * 100}%, rgba(255,255,255,0.6), transparent 50%)`);

  function move(e: PointerEvent<HTMLDivElement>) {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  }
  const leave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <div className="[perspective:1400px]">
      <motion.div
        onPointerMove={move}
        onPointerLeave={leave}
        initial={reduce ? false : { opacity: 0, rotateX: -24, y: 30, scale: 0.97 }}
        animate={{ opacity: 1, rotateX: 0, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 120, damping: 16, delay }}
        style={reduce ? undefined : { rotateX: rx, rotateY: ry, transformPerspective: 1400 }}
        className={`group relative overflow-hidden ${className}`}
      >
        {!reduce && <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={{ background: glare }} />}
        <div className="relative z-10">{children}</div>
      </motion.div>
    </div>
  );
}

/** Campana que suena de vez en cuando (si los avisos están activos). */
export function Bell({ ringing = true }: { ringing?: boolean }) {
  const reduce = useReducedMotion();
  return (
    <motion.span
      aria-hidden="true"
      className="inline-grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-rose-500 to-orange-400 text-lg shadow-lg shadow-rose-500/30"
      style={{ transformOrigin: "50% 15%" }}
      animate={reduce || !ringing ? undefined : { rotate: [0, -18, 16, -12, 8, -4, 0, 0, 0, 0] }}
      transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 1.2, ease: "easeInOut" }}
    >
      🔔
    </motion.span>
  );
}

const STAGES = [
  { label: "Recordatorio amable", emoji: "🙂", tone: "from-sky-400 to-cyan-400" },
  { label: "Segundo aviso", emoji: "😐", tone: "from-amber-400 to-orange-400" },
  { label: "Último aviso", emoji: "⚠️", tone: "from-rose-500 to-red-500" },
];

/** Recorrido de los 3 avisos: línea que avanza y sobres que se dan la vuelta al enviarse. */
export function StageTrack({ sent, active }: { sent: number; active: boolean }) {
  const reduce = useReducedMotion();
  const progress = Math.min(sent, 3) / 3;
  return (
    <div className="relative mt-3 [perspective:900px]">
      <div aria-hidden="true" className="absolute left-[16%] right-[16%] top-6 h-1 rounded-full bg-slate-200" />
      <motion.div
        aria-hidden="true"
        className="absolute left-[16%] top-6 h-1 origin-left rounded-full bg-gradient-to-r from-sky-400 via-amber-400 to-rose-500"
        style={{ width: "68%" }}
        initial={reduce ? false : { scaleX: 0 }}
        animate={{ scaleX: Math.max(0, (Math.min(sent, 3) - 1) / 2) }}
        transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
      />
      <ol className="relative grid grid-cols-3 gap-2" aria-label={`Avisos enviados: ${sent} de 3`}>
        {STAGES.map((s, i) => {
          const done = i < sent;
          const next = i === sent && active;
          return (
            <li key={s.label} className="flex flex-col items-center text-center">
              <motion.div
                className="relative h-12 w-12 [transform-style:preserve-3d]"
                initial={reduce ? false : { rotateY: 0, y: 20, opacity: 0 }}
                animate={{ rotateY: done ? 180 : 0, y: 0, opacity: 1 }}
                transition={{ type: "spring", stiffness: 90, damping: 13, delay: 0.15 + i * 0.18 }}
              >
                {/* Cara de delante: sobre por enviar */}
                <span
                  className={`absolute inset-0 grid place-items-center rounded-2xl bg-white text-xl shadow-md ring-1 [backface-visibility:hidden] ${next ? "ring-2 ring-rose-300" : "ring-slate-200"}`}
                >
                  ✉️
                  {next && !reduce && (
                    <motion.span
                      aria-hidden="true"
                      className="absolute inset-0 rounded-2xl ring-2 ring-rose-400"
                      animate={{ scale: [1, 1.35], opacity: [0.7, 0] }}
                      transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
                    />
                  )}
                </span>
                {/* Cara de detrás: enviado */}
                <span className={`absolute inset-0 grid place-items-center rounded-2xl bg-gradient-to-br ${s.tone} text-xl text-white shadow-lg [backface-visibility:hidden] [transform:rotateY(180deg)]`}>
                  {s.emoji}
                </span>
              </motion.div>
              <span className={`mt-2 text-xs font-semibold ${done ? "text-slate-900" : "text-slate-500"}`}>
                {done ? "✓ " : `${i + 1}. `}
                {s.label}
              </span>
            </li>
          );
        })}
      </ol>
      <span className="sr-only">{progress === 1 ? "Se enviaron los 3 avisos." : ""}</span>
    </div>
  );
}

/** Fila del listado de impagadas: entra en 3D, una detrás de otra. */
export function RowIn({ children, i }: { children: ReactNode; i: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.li
      initial={reduce ? false : { opacity: 0, rotateX: -60, y: 16 }}
      animate={{ opacity: 1, rotateX: 0, y: 0 }}
      transition={{ type: "spring", stiffness: 140, damping: 16, delay: 0.2 + i * 0.08 }}
      style={{ transformPerspective: 800, transformOrigin: "50% 0%" }}
      className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
    >
      {children}
    </motion.li>
  );
}
