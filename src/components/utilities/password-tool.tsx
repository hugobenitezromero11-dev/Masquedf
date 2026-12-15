"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { generatePassword, passphrase, passphraseBits, passwordBits, strengthLabel, type PasswordOptions } from "@/lib/tools/passwords";
import { CopyButton, Panel, PrivacyNote, Range, Segmented } from "./shared";

const COLORS = ["bg-rose-500", "bg-amber-500", "bg-emerald-500", "bg-emerald-600"];

export function PasswordTool() {
  const [mode, setMode] = useState<"clave" | "frase">("clave");
  const [o, setO] = useState<PasswordOptions>({ length: 18, lower: true, upper: true, digits: true, symbols: true, avoidSimilar: true });
  const [words, setWords] = useState(5);
  const [value, setValue] = useState("");
  const [n, setN] = useState(0);

  const regen = useCallback(() => {
    setValue(mode === "clave" ? generatePassword(o) : passphrase(words));
    setN((x) => x + 1);
  }, [mode, o, words]);
  useEffect(() => {
    const id = requestAnimationFrame(regen);
    return () => cancelAnimationFrame(id);
  }, [regen]);

  const bits = mode === "clave" ? passwordBits(o) : passphraseBits(words);
  const s = strengthLabel(bits);
  const toggle = (k: keyof PasswordOptions) => setO({ ...o, [k]: !o[k] });

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_20rem]">
      <Panel>
        <Segmented id="pw" label="Tipo" value={mode} onChange={setMode} options={[{ id: "clave", label: "Contraseña" }, { id: "frase", label: "Frase fácil de recordar" }]} />
        <div className="relative mt-5 overflow-hidden rounded-2xl bg-slate-900 p-5">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.p
              key={n}
              initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -14, filter: "blur(6px)" }}
              transition={{ duration: 0.25 }}
              className="break-all font-mono text-xl text-white sm:text-2xl"
              aria-live="polite"
            >
              {value}
            </motion.p>
          </AnimatePresence>
        </div>
        <div className="mt-3 flex items-center gap-3">
          <div className="flex flex-1 gap-1" aria-hidden="true">
            {[0, 1, 2, 3].map((i) => (
              <motion.span key={i} className={`h-2 flex-1 rounded-full ${i <= s.level ? COLORS[s.level] : "bg-slate-200"}`} animate={{ scaleY: i <= s.level ? 1 : 0.6 }} />
            ))}
          </div>
          <span className="text-sm font-semibold">{s.label}</span>
          <span className="text-xs text-slate-500">≈ {bits} bits</span>
        </div>
        <div className="mt-4 flex gap-2">
          <CopyButton text={value} />
          <button type="button" onClick={regen} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-50">↻ Otra</button>
        </div>
      </Panel>
      <Panel title="Opciones" className="space-y-4 self-start">
        {mode === "clave" ? (
          <>
            <Range id="pw-len" label="Longitud" value={o.length} min={8} max={64} onChange={(v) => setO({ ...o, length: v })} />
            {(
              [
                ["lower", "Minúsculas (abc)"],
                ["upper", "Mayúsculas (ABC)"],
                ["digits", "Números (123)"],
                ["symbols", "Símbolos (!@#)"],
                ["avoidSimilar", "Evitar parecidos (l, 1, O, 0)"],
              ] as const
            ).map(([k, label]) => (
              <label key={k} className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={o[k]} onChange={() => toggle(k)} className="h-4 w-4 accent-brand-600" /> {label}
              </label>
            ))}
          </>
        ) : (
          <>
            <Range id="pw-words" label="Palabras" value={words} min={3} max={8} onChange={setWords} />
            <p className="text-xs text-slate-500">Más fácil de recordar y de escribir en el móvil, igual de segura con 5 o más palabras.</p>
          </>
        )}
        <PrivacyNote>Se generan en tu dispositivo con aleatoriedad criptográfica. No se guardan ni se envían.</PrivacyNote>
      </Panel>
    </div>
  );
}
