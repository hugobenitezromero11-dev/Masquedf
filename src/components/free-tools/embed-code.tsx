"use client";

import { useState } from "react";

/** «Ponla en tu web»: código del iframe para copiar. */
export function EmbedCode({ src, title, height, compact = false }: { src: string; title: string; height: number; compact?: boolean }) {
  const [copied, setCopied] = useState(false);
  const code = `<iframe src="${src}" title="${title}" width="100%" height="${height}" style="border:0;max-width:720px;border-radius:16px" loading="lazy"></iframe>`;
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* sin permiso de portapapeles */
    }
  }
  return (
    <details className="group rounded-2xl border border-slate-200 bg-white p-5">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4">
        {compact ? (
          <span className="font-semibold text-slate-800">🧩 Ver el código para copiar</span>
        ) : (
          <span>
            <span className="block font-semibold text-slate-900">🧩 Ponla gratis en tu web</span>
            <span className="block text-sm text-slate-600">¿Tienes una gestoría, un blog o una web? Inserta esta calculadora con un código.</span>
          </span>
        )}
        <span aria-hidden="true" className="text-xl text-slate-400 transition-transform group-open:rotate-45">+</span>
      </summary>
      <p className="mt-4 text-sm text-slate-600">Copia este código y pégalo en tu web (WordPress: bloque «HTML personalizado»).</p>
      <textarea readOnly value={code} rows={3} onFocus={(e) => e.currentTarget.select()} aria-label="Código para insertar"
        className="mt-2 block w-full rounded-xl border border-slate-300 bg-slate-50 p-3 font-mono text-xs text-slate-800" />
      <button type="button" onClick={copy} data-track="Insertar (copiar código)" className="mt-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700">
        {copied ? "✓ Código copiado" : "Copiar código"}
      </button>
    </details>
  );
}
