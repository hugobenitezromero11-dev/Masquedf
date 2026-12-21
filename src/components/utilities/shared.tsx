"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";
import { cx } from "../ui";

export function saveBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

export function Panel({ title, children, className }: { title?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cx("rounded-2xl border border-slate-200 bg-white p-5 shadow-sm", className)}>
      {title && <h3 className="mb-4 font-display text-lg font-bold text-slate-900">{title}</h3>}
      {children}
    </section>
  );
}

export function Segmented<T extends string>({ label, options, value, onChange, id }: { label: string; options: readonly { id: T; label: string }[]; value: T; onChange: (v: T) => void; id: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1">
      {options.map((o) => (
        <motion.button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          onClick={() => onChange(o.id)}
          whileTap={{ scale: 0.93, y: 1 }}
          transition={{ type: "spring", stiffness: 600, damping: 28 }}
          className={cx("relative rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors", value === o.id ? "text-slate-900" : "text-slate-600 hover:text-slate-900")}
        >
          {value === o.id && <motion.span layoutId={`seg-${id}`} className="absolute inset-0 rounded-lg bg-white shadow-[0_2px_0_0_#cbd5e1,0_6px_14px_-6px_rgba(15,23,42,0.25)]" transition={{ type: "spring", stiffness: 500, damping: 36 }} />}
          <span className="relative">{o.label}</span>
        </motion.button>
      ))}
    </div>
  );
}

/** Botón de copiar con confirmación animada. */
export function CopyButton({ text, label = "Copiar", className }: { text: string; label?: string; className?: string }) {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setDone(false), 1600);
    return () => clearTimeout(t);
  }, [done]);
  return (
    <button
      type="button"
      disabled={!text}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
        } catch {
          /* sin permiso de portapapeles */
        }
      }}
      className={cx("relative inline-flex min-w-24 items-center justify-center overflow-hidden rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-40", className)}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={done ? "ok" : "copy"} initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }} transition={{ duration: 0.18 }}>
          {done ? "¡Copiado! ✓" : label}
        </motion.span>
      </AnimatePresence>
      <span className="sr-only" aria-live="polite">{done ? "Copiado al portapapeles" : ""}</span>
    </button>
  );
}

export function Range({ label, value, min, max, step = 1, onChange, format = String, id }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; format?: (v: number) => string; id: string }) {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <label htmlFor={id} className="text-sm font-medium text-slate-700">{label}</label>
        <span className="text-sm font-semibold tabular-nums text-slate-900">{format(value)}</span>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="mt-2 w-full accent-brand-600" />
    </div>
  );
}

export const PrivacyNote = ({ children = "Todo se procesa en tu dispositivo: tus archivos no se suben a ningún servidor." }: { children?: ReactNode }) => (
  <p className="flex items-start gap-2 text-xs text-slate-500">
    <span aria-hidden="true">🔒</span>
    <span>{children}</span>
  </p>
);
