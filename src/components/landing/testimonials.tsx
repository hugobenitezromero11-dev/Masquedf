"use client";

import { Title3D } from "@/components/motion/title-3d";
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

/** Tarjeta 3D que invita a dejar una opinión en Google (el enlace es el mismo para todos: sin filtrar ni premiar). */
function ReviewInvite({ reduce }: { reduce: boolean }) {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [8, -8]), { stiffness: 140, damping: 16 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-10, 10]), { stiffness: 140, damping: 16 });
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const leave = () => {
    mx.set(0);
    my.set(0);
  };
  return (
    <motion.div
      id="deja-tu-opinion"
      className="mx-auto mt-16 max-w-4xl scroll-mt-24 [perspective:1400px]"
      initial={reduce ? false : { opacity: 0, y: 70, rotateX: -30 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ type: "spring", stiffness: 70, damping: 14 }}
      onPointerMove={move}
      onPointerLeave={leave}
    >
      <motion.div
        style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
        className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-900 via-indigo-950 to-fuchsia-950 p-7 text-white shadow-[0_40px_90px_-30px_rgba(168,85,247,.7)] sm:p-10"
      >
        {/* Estrellas que flotan al fondo */}
        {[
          ["8%", "18%", 0, "text-3xl"],
          ["88%", "14%", 1.2, "text-4xl"],
          ["78%", "78%", 0.6, "text-2xl"],
          ["14%", "82%", 1.8, "text-xl"],
          ["52%", "8%", 2.4, "text-lg"],
        ].map(([left, top, d, size]) => (
          <motion.span
            key={`${left}${top}`}
            aria-hidden="true"
            className={`pointer-events-none absolute ${size} text-amber-300/70 drop-shadow-[0_0_12px_rgba(251,191,36,.8)]`}
            style={{ left, top, transform: "translateZ(10px)" }}
            animate={reduce ? undefined : { y: [0, -14, 0], rotate: [0, 25, 0], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: Number(d) }}
          >
            ★
          </motion.span>
        ))}
        <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-fuchsia-500/30 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-sky-500/25 blur-3xl" />

        <div className="relative grid items-center gap-8 sm:grid-cols-[auto_1fr]" style={{ transform: "translateZ(40px)" }}>
          {/* Estrella 3D que gira */}
          <div className="mx-auto [perspective:700px]">
            <motion.div
              aria-hidden="true"
              className="grid h-28 w-28 place-items-center rounded-[1.75rem] bg-gradient-to-br from-amber-300 via-amber-400 to-orange-500 text-6xl shadow-[0_25px_50px_-12px_rgba(251,146,60,.8),inset_0_-8px_18px_rgba(0,0,0,.18),inset_0_6px_12px_rgba(255,255,255,.5)]"
              style={{ transformStyle: "preserve-3d" }}
              animate={reduce ? undefined : { rotateY: [0, 360], y: [0, -10, 0] }}
              transition={{ rotateY: { duration: 5, repeat: Infinity, ease: "easeInOut", repeatDelay: 1.5 }, y: { duration: 3, repeat: Infinity, ease: "easeInOut" } }}
            >
              <span className="drop-shadow-[0_4px_6px_rgba(0,0,0,.25)]">⭐</span>
            </motion.div>
          </div>

          <div className="text-center sm:text-left">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">Tu opinión cuenta</p>
            <h3 className="mt-2 font-display text-2xl font-bold sm:text-3xl">¿Masquedf te hace la vida más fácil?</h3>
            <p className="mt-3 text-slate-300">
              Cuéntalo en Google: tardas menos de un minuto y ayudas a otros autónomos a decidir. Y si algo no te convence, dínoslo también: cada opinión
              nos ayuda a mejorar.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
              <motion.a
                href={GOOGLE_REVIEWS.write}
                target="_blank"
                rel="noopener noreferrer"
                data-track="Escribir reseña en Google"
                className="relative inline-flex items-center gap-2 overflow-hidden rounded-2xl bg-white px-6 py-3.5 font-bold text-slate-900 shadow-xl shadow-amber-500/30"
                whileHover={reduce ? undefined : { y: -3, scale: 1.03 }}
                whileTap={reduce ? undefined : { scale: 0.97 }}
              >
                <motion.span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 skew-x-[-20deg] bg-gradient-to-r from-transparent via-amber-200/70 to-transparent"
                  animate={reduce ? undefined : { x: ["0%", "450%"] }}
                  transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 1.6, ease: "easeInOut" }}
                />
                <GoogleG className="relative h-5 w-5" />
                <span className="relative">Dejar mi opinión en Google</span>
                <span aria-hidden="true" className="relative">→</span>
              </motion.a>
              <a
                href={GOOGLE_REVIEWS.profile}
                target="_blank"
                rel="noopener noreferrer"
                data-track="Ver reseñas en Google"
                className="rounded-2xl px-4 py-3 text-sm font-semibold text-slate-200 ring-1 ring-white/25 transition-colors hover:bg-white/10"
              >
                Ver todas las reseñas ↗
              </a>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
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
        <Title3D id="opiniones" className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Lo que dicen otros autónomos
        </Title3D>
        <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200">
          <span className="text-amber-400" aria-hidden="true">★</span>
          {avg.toLocaleString("es-ES", { maximumFractionDigits: 1 })} de media · {TESTIMONIALS.length} opiniones reales en Google
        </p>
      </motion.div>

      <ul className="mt-12 grid gap-7 md:grid-cols-2 lg:grid-cols-6 lg:[&>li:nth-child(-n+2)]:col-span-3 lg:[&>li]:col-span-2">
        {TESTIMONIALS.map((t, i) => (
          <ReviewCard key={t.name} t={t} i={i} reduce={reduce} />
        ))}
      </ul>

      <ReviewInvite reduce={reduce} />
    </section>
  );
}
