"use client";

import { useState } from "react";

/** Enlace del presupuesto o de la factura para el cliente: copiar, WhatsApp o email. */
export function ShareLink({ url, number, clientEmail, from, kind = "presupuesto" }: { url: string; number: string; clientEmail: string; from: string; kind?: "presupuesto" | "factura" }) {
  const [copied, setCopied] = useState(false);
  const message =
    kind === "factura"
      ? `Hola, te envío la factura ${number}. Puedes verla, descargarla y pagarla aquí: ${url}`
      : `Hola, te envío el presupuesto ${number}. Puedes verlo, descargarlo y aceptarlo aquí: ${url}`;
  const btn = "inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100";
  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <label htmlFor="quote-link" className="sr-only">{kind === "factura" ? "Enlace de la factura" : "Enlace del presupuesto"}</label>
        <input id="quote-link" readOnly value={url} onFocus={(e) => e.currentTarget.select()} className="block w-full min-w-0 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-700" />
        <button
          type="button"
          className={btn}
          onClick={async () => {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          }}
        >
          {copied ? "✓ Copiado" : "Copiar"}
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        <a className={btn} href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer">💬 WhatsApp</a>
        <a
          className={btn}
          href={`mailto:${clientEmail}?subject=${encodeURIComponent(`${kind === "factura" ? "Factura" : "Presupuesto"} ${number}`)}&body=${encodeURIComponent(`${message}\n\nUn saludo,\n${from}`)}`}
        >
          ✉️ Email
        </a>
      </div>
    </div>
  );
}
