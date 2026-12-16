"use client";

import { useState } from "react";

type Props = {
  url: string;
  text: string;
  confirmed: number;
  needed: number;
  status: "pending" | "earned" | "applied";
  percent: number;
};

/** Tarjeta «Invita a 3 amigos y llévate un 50 %»: enlace, compartir y progreso. */
export function InviteCard({ url, text, confirmed, needed, status, percent }: Props) {
  const [copied, setCopied] = useState(false);
  const done = Math.min(confirmed, needed);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* sin permiso de portapapeles */
    }
  }
  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ title: "Masquedf", text, url });
      } catch {
        /* cancelado */
      }
      return;
    }
    copy();
  }

  const btn = "inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors";
  return (
    <div className="overflow-hidden rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50 via-white to-amber-50 p-5 shadow-sm sm:p-6">
      <p className="text-xs font-bold uppercase tracking-wider text-violet-700">🎁 Invita y ahorra</p>
      <h2 className="mt-1 text-xl font-extrabold text-slate-900">
        Invita a {needed} amigos y llévate un {percent} % de descuento en tu suscripción
      </h2>
      <p className="mt-2 text-sm text-slate-600">
        Comparte tu enlace. Cada amigo que se registre con él y confirme su email cuenta. Al llegar a {needed},
        el descuento se aplica solo a tu suscripción, para siempre.
      </p>

      <div className="mt-4" aria-label={`${done} de ${needed} amigos`}>
        <div className="flex gap-2">
          {Array.from({ length: needed }, (_, i) => (
            <div
              key={i}
              className={`flex h-11 flex-1 items-center justify-center rounded-xl text-lg font-bold ring-1 ${
                i < done ? "bg-violet-600 text-white ring-violet-600" : "bg-white text-slate-300 ring-slate-200"
              }`}
            >
              {i < done ? "✓" : i + 1}
            </div>
          ))}
        </div>
        <p className="mt-2 text-sm font-medium text-slate-700">
          {status === "applied"
            ? `✅ ¡Conseguido! Tienes un ${percent} % de descuento aplicado.`
            : status === "earned"
              ? `🎉 ¡Conseguido! El ${percent} % se aplicará en tu próximo pago al suscribirte.`
              : `${done} de ${needed} amigos · te ${needed - done === 1 ? "falta 1" : `faltan ${needed - done}`}`}
        </p>
      </div>

      <div className="mt-4 flex items-stretch gap-2">
        <input
          readOnly
          value={url}
          onFocus={(e) => e.currentTarget.select()}
          aria-label="Tu enlace de invitación"
          className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-800"
        />
        <button type="button" onClick={copy} data-track="Invitar (copiar)" className={`${btn} shrink-0 bg-slate-900 text-white hover:bg-slate-700`}>
          {copied ? "✓ Copiado" : "Copiar"}
        </button>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <a
          href={`https://wa.me/?text=${encodeURIComponent(text)}`}
          target="_blank"
          rel="noopener noreferrer"
          data-track="Invitar (WhatsApp)"
          className={`${btn} bg-emerald-500 text-white hover:bg-emerald-600`}
        >
          WhatsApp
        </a>
        <a
          href={`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text.replace(url, "").trim())}`}
          target="_blank"
          rel="noopener noreferrer"
          data-track="Invitar (Telegram)"
          className={`${btn} bg-sky-500 text-white hover:bg-sky-600`}
        >
          Telegram
        </a>
        <a
          href={`mailto:?subject=${encodeURIComponent("Te recomiendo Masquedf")}&body=${encodeURIComponent(text)}`}
          data-track="Invitar (email)"
          className={`${btn} bg-white text-slate-800 ring-1 ring-slate-200 hover:bg-slate-50`}
        >
          Email
        </a>
        <button type="button" onClick={share} data-track="Invitar (compartir)" className={`${btn} bg-white text-slate-800 ring-1 ring-slate-200 hover:bg-slate-50`}>
          Más…
        </button>
      </div>
    </div>
  );
}
