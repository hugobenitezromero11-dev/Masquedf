"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useRef, useState, type ReactNode } from "react";
import { TRIAL_DAYS } from "@/lib/billing/trial";

const USES_KEY = "mq-tool-uses";
const DISMISS_KEY = "mq-nudge-hidden-until";
/** Usos de la misma herramienta a partir de los que sale el aviso. */
export const NUDGE_AFTER = 3;
const HIDE_DAYS = 7;

function readUses(): Record<string, number> {
  try {
    const v = JSON.parse(localStorage.getItem(USES_KEY) ?? "{}");
    return v && typeof v === "object" ? v : {};
  } catch {
    return {};
  }
}

/** Suma un uso (una visita en la que se ha tocado la herramienta) y devuelve el total. */
function addUse(slug: string): number {
  const uses = readUses();
  uses[slug] = (uses[slug] ?? 0) + 1;
  try {
    localStorage.setItem(USES_KEY, JSON.stringify(uses));
  } catch {
    /* modo privado: sin contador */
  }
  return uses[slug];
}

function hidden(): boolean {
  try {
    return Number(localStorage.getItem(DISMISS_KEY) ?? 0) > Date.now();
  } catch {
    return false;
  }
}

/**
 * Envuelve una herramienta gratis. No la limita nunca: cuando alguien la ha
 * usado ya {NUDGE_AFTER} veces, aparece debajo una invitación a la prueba
 * gratuita que se puede cerrar (y no vuelve en {HIDE_DAYS} días).
 */
export function UsageNudge({ slug, name, open, children }: { slug: string; name: string; open: boolean; children: ReactNode }) {
  const counted = useRef(false);
  const [uses, setUses] = useState(0);
  const [closed, setClosed] = useState(false);
  const reduce = useReducedMotion();

  function onUse() {
    if (counted.current) return;
    counted.current = true;
    setUses(addUse(slug));
  }

  function close() {
    setClosed(true);
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now() + HIDE_DAYS * 86_400_000));
    } catch {
      /* nada */
    }
  }

  const show = open && !closed && uses >= NUDGE_AFTER && !hidden();

  return (
    <div onInputCapture={onUse} onChangeCapture={onUse} onClickCapture={onUse}>
      {children}
      <AnimatePresence>
        {show && (
          <motion.aside
            key="nudge"
            aria-label="Prueba gratis"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24, rotateX: -18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 170, damping: 20 }}
            style={{ transformPerspective: 900 }}
            className="relative mt-5 overflow-hidden rounded-2xl border border-brand-300/60 bg-gradient-to-br from-brand-50 via-white to-fuchsia-50 p-5 shadow-[0_18px_50px_-20px_rgba(99,102,241,0.55)] sm:p-6"
          >
            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 bg-gradient-to-r from-transparent via-white/70 to-transparent"
              animate={reduce ? undefined : { x: ["0%", "450%"] }}
              transition={{ duration: 2.6, repeat: Infinity, repeatDelay: 3.5, ease: "easeInOut" }}
            />
            <div className="relative flex flex-wrap items-center gap-4">
              <motion.span
                aria-hidden="true"
                className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-fuchsia-500 text-2xl shadow-lg"
                animate={reduce ? undefined : { rotateY: [0, 360] }}
                transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 4, ease: "easeInOut" }}
              >
                ⚡
              </motion.span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg font-bold text-slate-900">Ya has usado «{name}» {uses} veces. ¡Te está sirviendo!</p>
                <p className="mt-1 text-sm text-slate-600">
                  Si la usas a menudo, en Masquedf tienes esta y más de 20 herramientas en un solo sitio, con tus facturas, gastos e impuestos guardados. Pruébalo {TRIAL_DAYS} días gratis; esta herramienta sigue siendo gratis igualmente.
                </p>
              </div>
              <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
                <Link
                  href="/registro"
                  data-track={`Aviso de uso (${name})`}
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 font-semibold text-white shadow-md transition-transform hover:-translate-y-0.5 hover:bg-brand-700"
                >
                  Probar {TRIAL_DAYS} días gratis <span aria-hidden="true">→</span>
                </Link>
                <button type="button" onClick={close} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800">
                  Ahora no
                </button>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}
