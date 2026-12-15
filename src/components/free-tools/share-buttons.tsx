"use client";

import { useState } from "react";

/** Compartir la herramienta: menú nativo del móvil, WhatsApp o copiar enlace. */
export function ShareButtons({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const text = `${title} (gratis, sin registro): ${url}`;
  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ title, text: `${title} (gratis, sin registro)`, url });
        return;
      } catch {
        /* cancelado: no hacemos nada */
        return;
      }
    }
    copy();
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* sin permiso de portapapeles */
    }
  }
  const btn = "inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors";
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-1 text-sm text-slate-500">¿Te ha servido? Compártela:</span>
      <a
        href={`https://wa.me/?text=${encodeURIComponent(text)}`}
        target="_blank"
        rel="noopener noreferrer"
        data-track="Compartir (WhatsApp)"
        className={`${btn} bg-emerald-500 text-white hover:bg-emerald-600`}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
          <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 2s.8 2.3 1 2.5c.1.2 1.6 2.5 4 3.5 1.5.6 2 .7 2.8.6.4-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.4-.2Z" />
        </svg>
        WhatsApp
      </a>
      <button type="button" onClick={share} data-track="Compartir (enlace)" className={`${btn} bg-slate-100 text-slate-800 hover:bg-slate-200`}>
        {copied ? "✓ Enlace copiado" : "🔗 Compartir enlace"}
      </button>
    </div>
  );
}
