"use client";

import Link from "next/link";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { useEffect, useRef, type PointerEvent } from "react";

/**
 * Aviso al pasar el límite de facturas gratis: tarjeta que entra girando en 3D,
 * las 3 facturas usadas en abanico, regalo flotando, chispas y botón con brillo.
 */
export function LimitDialog({ open, limit, onClose }: { open: boolean; limit: number; onClose: () => void }) {
  const reduce = useReducedMotion();
  const cta = useRef<HTMLAnchorElement>(null);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [9, -9]), { stiffness: 160, damping: 18 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-11, 11]), { stiffness: 160, damping: 18 });
  const glareX = useTransform(mx, [-0.5, 0.5], ["0%", "100%"]);
  const glareY = useTransform(my, [-0.5, 0.5], ["0%", "100%"]);
  const glare = useTransform([glareX, glareY], ([x, y]) => `radial-gradient(circle at ${x} ${y}, rgba(255,255,255,0.7), transparent 55%)`);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const t = setTimeout(() => cta.current?.focus({ preventScroll: true }), 350);
    return () => {
      window.removeEventListener("keydown", onKey);
      clearTimeout(t);
    };
  }, [open, onClose]);

  function move(e: PointerEvent<HTMLDivElement>) {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  }
  function leave() {
    mx.set(0);
    my.set(0);
  }

  const sparks = Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2;
    const d = 120 + (i % 3) * 40;
    return { x: Math.cos(a) * d, y: Math.sin(a) * d * 0.8, c: ["#a78bfa", "#f472b6", "#fbbf24", "#34d399"][i % 4], s: 6 + (i % 3) * 3 };
  });

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="limite"
          role="dialog"
          aria-modal="true"
          aria-labelledby="limite-titulo"
          className="no-print fixed inset-0 z-50 grid place-items-center bg-slate-950/70 p-4 backdrop-blur-md [perspective:1200px]"
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.25 } }}
        >
          {/* Halos de color detrás */}
          {!reduce && (
            <>
              <motion.div aria-hidden="true" className="pointer-events-none absolute h-80 w-80 rounded-full bg-brand-500/40 blur-3xl"
                animate={{ x: [-120, 60, -120], y: [-80, 40, -80] }} transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }} />
              <motion.div aria-hidden="true" className="pointer-events-none absolute h-72 w-72 rounded-full bg-fuchsia-500/30 blur-3xl"
                animate={{ x: [120, -40, 120], y: [80, -40, 80] }} transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }} />
            </>
          )}

          <motion.div
            onClick={(e) => e.stopPropagation()}
            onPointerMove={move}
            onPointerLeave={leave}
            style={reduce ? undefined : { rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
            initial={reduce ? { opacity: 0 } : { opacity: 0, rotateX: 60, y: 120, scale: 0.8 }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, rotateX: 0, y: 0, scale: 1, transition: { type: "spring", stiffness: 140, damping: 16 } }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, rotateX: -40, y: 80, scale: 0.9, transition: { duration: 0.25 } }}
            className="relative w-full max-w-md"
          >
            {/* Chispas que salen al abrir */}
            {!reduce &&
              sparks.map((p, i) => (
                <motion.span key={i} aria-hidden="true" className="pointer-events-none absolute left-1/2 top-24 rounded-full"
                  style={{ width: p.s, height: p.s, background: p.c }}
                  initial={{ x: 0, y: 0, opacity: 0, scale: 0 }}
                  animate={{ x: p.x, y: p.y, opacity: [0, 1, 0], scale: [0, 1.2, 0.4] }}
                  transition={{ duration: 1.1, delay: 0.25 + (i % 4) * 0.04, ease: "easeOut" }} />
              ))}

            <div className="relative overflow-hidden rounded-[2rem] bg-white text-center shadow-[0_40px_120px_-20px_rgba(76,29,149,0.65)] ring-1 ring-white/40">
              {/* Brillo que sigue al ratón */}
              {!reduce && (
                <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 mix-blend-soft-light"
                  style={{ background: glare }} />
              )}

              {/* Cabecera con las 3 facturas en abanico y el regalo */}
              <div className="relative h-44 overflow-hidden bg-gradient-to-br from-brand-600 via-violet-600 to-fuchsia-500">
                <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.25),transparent_40%)]" />
                <div aria-hidden="true" className="absolute inset-x-0 bottom-[-18px] flex justify-center">
                  {[0, 1, 2].map((i) => (
                    <motion.div key={i}
                      className="relative -mx-1 h-28 w-20 rounded-xl bg-white p-2 text-left shadow-xl"
                      initial={reduce ? false : { y: 90, rotate: 0, opacity: 0 }}
                      animate={{ y: [0, -6, 0].map((v) => v + (i === 1 ? -10 : 0)), rotate: (i - 1) * 14, opacity: 1 }}
                      transition={reduce ? { duration: 0 } : {
                        opacity: { delay: 0.3 + i * 0.12 },
                        rotate: { type: "spring", stiffness: 120, damping: 12, delay: 0.3 + i * 0.12 },
                        y: { duration: 3, repeat: Infinity, ease: "easeInOut", delay: 0.3 + i * 0.4 },
                      }}
                      style={{ zIndex: i === 1 ? 2 : 1 }}
                    >
                      <div className="h-1.5 w-8 rounded bg-brand-500" />
                      <div className="mt-2 space-y-1">
                        <div className="h-1 w-12 rounded bg-slate-200" />
                        <div className="h-1 w-10 rounded bg-slate-200" />
                        <div className="h-1 w-14 rounded bg-slate-200" />
                      </div>
                      <motion.span className="absolute bottom-2 right-2 grid h-6 w-6 place-items-center rounded-full bg-emerald-500 text-xs font-bold text-white"
                        initial={reduce ? false : { scale: 0, rotate: -90 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: "spring", stiffness: 300, damping: 14, delay: 0.7 + i * 0.15 }}>✓</motion.span>
                    </motion.div>
                  ))}
                </div>
                <motion.div aria-hidden="true" className="absolute right-6 top-5 text-5xl drop-shadow-lg"
                  initial={reduce ? false : { scale: 0, rotate: -30 }}
                  animate={reduce ? undefined : { scale: 1, rotate: [0, -8, 8, 0], y: [0, -8, 0] }}
                  transition={{ scale: { type: "spring", stiffness: 220, damping: 10, delay: 0.5 }, rotate: { duration: 2.4, repeat: Infinity, delay: 1 }, y: { duration: 2.4, repeat: Infinity, delay: 1 } }}>
                  🎁
                </motion.div>
                <motion.span className="absolute left-5 top-5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white ring-1 ring-white/30"
                  initial={reduce ? false : { opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}>
                  {limit} de {limit} usadas
                </motion.span>
              </div>

              <div className="relative p-6">
                <motion.h2 id="limite-titulo" className="text-xl font-bold text-slate-900"
                  initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
                  Ya has hecho tus {limit} facturas gratis
                </motion.h2>
                <motion.p className="mt-2 text-sm text-slate-600"
                  initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}>
                  Sigue facturando con Masquedf: facturas sin marca de agua y con tu logo, numeración automática, historial de cobros, IVA del trimestre y mucho más.
                </motion.p>

                <motion.div initial={reduce ? false : { opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.65, type: "spring", stiffness: 200, damping: 15 }}>
                  <Link ref={cta} href="/registro" data-track="Límite factura gratis → registro"
                    className="group relative mt-5 block overflow-hidden rounded-xl bg-gradient-to-r from-brand-600 to-fuchsia-600 px-5 py-3.5 font-semibold text-white shadow-lg shadow-brand-500/40 transition-transform hover:-translate-y-0.5">
                    {!reduce && <span aria-hidden="true" className="animate-shimmer absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/40 to-transparent" />}
                    <span className="relative">Prueba 3 días gratis <span className="inline-block transition-transform group-hover:translate-x-1">→</span></span>
                  </Link>
                </motion.div>
                <p className="mt-2 text-xs text-slate-500">Hoy no pagas nada · cancela cuando quieras</p>
                <p className="mt-3 text-xs text-slate-500">Puedes volver a descargar las que ya hiciste (mismo número y cliente).</p>
                <button type="button" onClick={onClose} className="mt-4 text-sm font-medium text-slate-500 underline hover:text-slate-700">Ahora no</button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
