"use client";

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import type { PointerEvent } from "react";
import { GOOGLE_REVIEWS, TESTIMONIALS, type Testimonial } from "@/lib/testimonials";

const TONES = [
  { from: "#6366f1", to: "#d946ef", glow: "rgba(168,85,247,.35)" },
  { from: "#0ea5e9", to: "#10b981", glow: "rgba(14,165,233,.35)" },
  { from: "#f59e0b", to: "#f43f5e", glow: "rgba(244,63,94,.3)" },
];

const GoogleG = ({ className }: { className: string }) => (
  <svg viewBox="0 0 48 48" aria-hidden="true" className={className}>
    <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
    <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
    <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
  </svg>
);

/** «G» de Google en un azulejo 3D. */
function GoogleBadge({ reduce }: { reduce: boolean }) {
  return (
    <motion.span
      aria-hidden="true"
      className="inline-grid h-14 w-14 place-items-center rounded-2xl bg-white shadow-[0_18px_40px_-12px_rgba(66,133,244,.55),inset_0_-4px_10px_rgba(0,0,0,.06)] ring-1 ring-slate-200"
      animate={reduce ? undefined : { rotateY: [0, 360], y: [0, -6, 0] }}
      transition={{ rotateY: { duration: 6, repeat: Infinity, ease: "easeInOut", repeatDelay: 2 }, y: { duration: 3, repeat: Infinity, ease: "easeInOut" } }}
    >
      <GoogleG className="h-8 w-8" />
    </motion.span>
  );
}

function Stars({ n, delay, reduce }: { n: number; delay: number; reduce: boolean }) {
  return (
    <p className="flex gap-1 text-2xl leading-none" aria-label={`${n} de 5 estrellas`}>
      {Array.from({ length: 5 }, (_, i) => (
        <motion.span
          key={i}
          aria-hidden="true"
          className={i < n ? "text-amber-400 drop-shadow-[0_2px_6px_rgba(251,191,36,.6)]" : "text-slate-300"}
          initial={reduce ? false : { opacity: 0, scale: 0, rotate: -90 }}
          whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 420, damping: 12, delay: delay + 0.35 + i * 0.09 }}
        >
          ★
        </motion.span>
      ))}
    </p>
  );
}

function ReviewCard({ t, i, reduce }: { t: Testimonial; i: number; reduce: boolean }) {
  const tone = TONES[i % TONES.length];
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [10, -10]), { stiffness: 160, damping: 16 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-12, 12]), { stiffness: 160, damping: 16 });
  const glareX = useTransform(mx, [-0.5, 0.5], ["0%", "100%"]);
  const glareY = useTransform(my, [-0.5, 0.5], ["0%", "100%"]);
  const glare = useTransform([glareX, glareY], ([x, y]) => `radial-gradient(380px circle at ${x} ${y}, rgba(255,255,255,.55), transparent 55%)`);
  const move = (e: PointerEvent<HTMLLIElement>) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const leave = () => {
    mx.set(0);
    my.set(0);
  };
  const delay = i * 0.15;
  return (
    <motion.li
      onPointerMove={move}
      onPointerLeave={leave}
      className="[perspective:1100px]"
      initial={reduce ? false : { opacity: 0, y: 60, rotateX: -35 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ type: "spring", stiffness: 80, damping: 14, delay }}
    >
      <motion.div
        style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
        animate={reduce ? undefined : { y: [0, -8, 0] }}
        transition={{ y: { duration: 5 + i * 0.7, repeat: Infinity, ease: "easeInOut", delay: i * 0.6 } }}
        className="relative h-full"
      >
        {/* Borde con degradado que brilla */}
        <div
          aria-hidden="true"
          className="absolute -inset-px rounded-[1.75rem] opacity-80 blur-[1px]"
          style={{ background: `linear-gradient(135deg, ${tone.from}, ${tone.to})` }}
        />
        <div
          className="relative flex h-full flex-col overflow-hidden rounded-[1.7rem] bg-white p-6 sm:p-7"
          style={{ boxShadow: `0 30px 60px -25px ${tone.glow}, 0 10px 25px -15px rgba(15,23,42,.25)` }}
        >
          <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: glare, opacity: reduce ? 0 : 0.6 }} />
          {/* Comillas gigantes en 3D */}
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute -right-2 -top-6 select-none font-display text-[9rem] font-black leading-none"
            style={{ transform: "translateZ(40px)", backgroundImage: `linear-gradient(135deg, ${tone.from}, ${tone.to})`, WebkitBackgroundClip: "text", color: "transparent", opacity: 0.18 }}
            animate={reduce ? undefined : { rotate: [0, -6, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          >
            ”
          </motion.span>
          <div style={{ transform: "translateZ(30px)" }}>{t.stars && <Stars n={t.stars} delay={delay} reduce={reduce} />}</div>
          <blockquote className="relative mt-4 flex-1 text-[15px] leading-relaxed text-slate-700" style={{ transform: "translateZ(20px)" }}>
            «{t.quote}»
          </blockquote>
          <div className="relative mt-6 flex items-center gap-3" style={{ transform: "translateZ(35px)" }}>
            <span
              aria-hidden="true"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full font-bold text-white shadow-lg"
              style={{ background: `linear-gradient(135deg, ${tone.from}, ${tone.to})` }}
            >
              {t.name.charAt(0).toUpperCase()}
            </span>
            <p className="font-semibold text-slate-900">
              {t.name}
              <span className="flex items-center gap-1 text-sm font-normal text-slate-500">
                <GoogleG className="h-3.5 w-3.5" />
                {t.role}
              </span>
            </p>
          </div>
        </div>
      </motion.div>
    </motion.li>
  );
}

/** Opiniones de usuarios (solo se muestra si hay alguna en src/lib/testimonials.ts). */
export function Testimonials() {
  const reduce = useReducedMotion() ?? false;
  if (TESTIMONIALS.length === 0) return null;
  const avg = TESTIMONIALS.reduce((a, t) => a + (t.stars ?? 5), 0) / TESTIMONIALS.length;
  return (
    <section aria-labelledby="opiniones" className="relative mx-auto max-w-6xl overflow-hidden px-4 pb-24 pt-4">
      {/* Halos de fondo que se mueven */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-10 -z-10 h-72 w-72 rounded-full bg-fuchsia-300/30 blur-3xl"
        animate={reduce ? undefined : { x: [0, 60, 0], y: [0, 30, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-10 -z-10 h-72 w-72 rounded-full bg-sky-300/30 blur-3xl"
        animate={reduce ? undefined : { x: [0, -60, 0], y: [0, -30, 0] }}
        transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
      />

      <motion.div
        className="flex flex-col items-center text-center"
        initial={reduce ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="[perspective:600px]">
          <GoogleBadge reduce={reduce} />
        </div>
        <h2 id="opiniones" className="mt-4 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Lo que dicen otros autónomos
        </h2>
        <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200">
          <span className="text-amber-400" aria-hidden="true">★</span>
          {avg.toLocaleString("es-ES", { maximumFractionDigits: 1 })} de media · {TESTIMONIALS.length} opiniones reales en Google
        </p>
      </motion.div>

      <ul className="mt-12 grid gap-7 md:grid-cols-3">
        {TESTIMONIALS.map((t, i) => (
          <ReviewCard key={t.name} t={t} i={i} reduce={reduce} />
        ))}
      </ul>

      <motion.div
        className="mt-10 flex flex-wrap items-center justify-center gap-3 text-sm"
        initial={reduce ? false : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.5 }}
      >
        <a
          href={GOOGLE_REVIEWS.profile}
          target="_blank"
          rel="noopener noreferrer"
          data-track="Ver reseñas en Google"
          className="rounded-xl border border-slate-200 bg-white px-5 py-3 font-semibold text-slate-800 shadow-sm transition-transform hover:-translate-y-0.5 hover:shadow-md"
        >
          Ver las reseñas en Google ↗
        </a>
        <a
          href={GOOGLE_REVIEWS.write}
          target="_blank"
          rel="noopener noreferrer"
          data-track="Escribir reseña en Google"
          className="rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-5 py-3 font-semibold text-white shadow-lg shadow-orange-500/25 transition-transform hover:-translate-y-0.5"
        >
          ¿Ya usas Masquedf? Deja tu opinión ⭐
        </a>
      </motion.div>
    </section>
  );
}
