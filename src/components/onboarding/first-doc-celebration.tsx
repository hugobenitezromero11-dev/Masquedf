"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const EASE = [0.22, 1, 0.36, 1] as const;
const COLORS = ["#6366f1", "#d946ef", "#0ea5e9", "#10b981", "#f59e0b", "#f43f5e"];

/** Pequeña lluvia de confeti (determinista para no romper la hidratación). */
function Confetti() {
  const pieces = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => {
        const a = (i / 36) * Math.PI * 2;
        const dist = 120 + ((i * 37) % 90);
        return {
          x: Math.cos(a) * dist,
          y: Math.sin(a) * dist * 0.6 - 40,
          r: ((i * 53) % 360) - 180,
          c: COLORS[i % COLORS.length],
          w: 6 + (i % 3) * 2,
          round: i % 4 === 0,
          d: 0.9 + (i % 5) * 0.12,
        };
      }),
    [],
  );
  return (
    <div className="pointer-events-none absolute left-1/2 top-10" aria-hidden>
      {pieces.map((p, i) => (
        <motion.span
          key={i}
          className="absolute block"
          style={{ width: p.w, height: p.round ? p.w : p.w * 1.8, background: p.c, borderRadius: p.round ? 999 : 2 }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 0.4 }}
          animate={{ x: p.x, y: [0, p.y, p.y + 160], opacity: [1, 1, 0], rotate: p.r * 3, scale: 1 }}
          transition={{ duration: p.d + 0.8, ease: "easeOut", times: [0, 0.4, 1] }}
        />
      ))}
    </div>
  );
}

export function FirstDocCelebration({ kind, pdfHref, mailto }: { kind: "factura" | "presupuesto"; pdfHref: string; mailto: string | null }) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(true);
  const steps = [
    { emoji: "⬇️", t: "Descárgala en PDF", d: "Lista para adjuntar o imprimir.", href: pdfHref, download: true },
    mailto
      ? { emoji: "✉️", t: "Envíasela a tu cliente", d: "Con el email ya redactado.", href: mailto }
      : { emoji: "✉️", t: "Compártela", d: "Descárgala y envíala por email o WhatsApp.", href: pdfHref, download: true },
    { emoji: "📷", t: "Apunta tu primer gasto", d: "Hazle una foto al tique y se rellena solo.", href: "/panel/finanzas" },
  ];
  return (
    <AnimatePresence>
      {open && (
        <motion.section
          role="status"
          initial={{ opacity: 0, y: -12, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, transition: { duration: 0.25 } }}
          transition={{ duration: 0.6, ease: EASE }}
          className="no-print relative mb-6 overflow-hidden rounded-3xl bg-slate-950 p-6 text-white shadow-2xl sm:p-8"
        >
          {!reduce && <Confetti />}
          <div className="pointer-events-none absolute -left-20 -top-24 size-72 rounded-full bg-fuchsia-500/30 blur-3xl" aria-hidden />
          <div className="pointer-events-none absolute -bottom-24 right-0 size-72 rounded-full bg-sky-500/30 blur-3xl" aria-hidden />
          <div className="relative">
            <motion.p
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 14, delay: 0.15 }}
              className="text-4xl"
              aria-hidden
            >
              🎉
            </motion.p>
            <motion.h2 initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, ease: EASE }} className="mt-2 font-display text-2xl font-bold sm:text-3xl">
              ¡Tu primer{kind === "factura" ? "a factura" : " presupuesto"} está list{kind === "factura" ? "a" : "o"}!
            </motion.h2>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }} className="mt-1 text-white/75">
              Tus datos y tu marca quedan guardados para las siguientes. Esto es lo que puedes hacer ahora:
            </motion.p>
            <ul className="mt-5 grid gap-3 sm:grid-cols-3">
              {steps.map((s, i) => (
                <motion.li key={s.t} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 + i * 0.1, duration: 0.5, ease: EASE }}>
                  {s.href.startsWith("/panel") ? (
                    <Link href={s.href} className="group flex h-full gap-3 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10 transition hover:bg-white/10">
                      <Item {...s} />
                    </Link>
                  ) : (
                    <a href={s.href} download={s.download || undefined} className="group flex h-full gap-3 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10 transition hover:bg-white/10">
                      <Item {...s} />
                    </a>
                  )}
                </motion.li>
              ))}
            </ul>
          </div>
          <button type="button" onClick={() => setOpen(false)} className="absolute right-3 top-3 rounded-lg px-2 py-1 text-xs font-medium text-white/60 hover:bg-white/10 hover:text-white">
            Cerrar
          </button>
        </motion.section>
      )}
    </AnimatePresence>
  );
}

function Item({ emoji, t, d }: { emoji: string; t: string; d: string }) {
  return (
    <>
      <span className="text-2xl transition-transform group-hover:scale-110" aria-hidden>
        {emoji}
      </span>
      <span>
        <span className="block font-semibold">{t}</span>
        <span className="block text-sm text-white/65">{d}</span>
      </span>
    </>
  );
}
