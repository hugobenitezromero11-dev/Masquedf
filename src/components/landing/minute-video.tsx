"use client";

import { useRef, useState } from "react";

export const MINUTE_VIDEO = {
  src: "/video/masquedf-1-minuto.mp4",
  poster: "/video/masquedf-1-minuto-poster.jpg",
  seconds: 65,
};

/** Capítulos del vídeo (segundo en que empieza cada función). */
export const CHAPTERS = [
  { t: 7, emoji: "🚀", name: "Primeros pasos" },
  { t: 12.3, emoji: "🧾", name: "Tu primera factura" },
  { t: 19.2, emoji: "✅", name: "VERI*FACTU y QR" },
  { t: 24.1, emoji: "🤝", name: "Presupuesto aceptado" },
  { t: 28.7, emoji: "📸", name: "Gastos con una foto" },
  { t: 35.7, emoji: "📊", name: "Finanzas e IVA" },
  { t: 40.6, emoji: "📦", name: "Envío a tu gestoría" },
  { t: 45.1, emoji: "✨", name: "Asistente con IA" },
  { t: 50.9, emoji: "🧰", name: "Y mucho más" },
] as const;

const fmt = (t: number) => `0:${String(Math.floor(t)).padStart(2, "0")}`;

/**
 * Vídeo «Masquedf en 1 minuto» con capítulos. No descarga nada hasta que se pulsa play
 * (preload="none" + póster ligero), así la página carga igual de rápido.
 */
export function MinuteVideo({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [current, setCurrent] = useState(-1);

  function jump(t: number) {
    const v = ref.current;
    if (!v) return;
    v.currentTime = t;
    v.play().catch(() => {});
  }

  return (
    <div className={`grid items-center gap-8 lg:grid-cols-[auto_1fr] lg:gap-12 ${className}`}>
      <div className="mx-auto w-[16.5rem] sm:w-[19rem]">
        <div className="rounded-[2.6rem] bg-gradient-to-br from-slate-700 via-slate-900 to-slate-800 p-2.5 shadow-[0_40px_90px_-30px_rgba(79,70,229,0.65)] ring-1 ring-white/10">
          <video
            ref={ref}
            className="aspect-[9/16] w-full rounded-[2.1rem] bg-[#0b0a1f] object-cover"
            src={MINUTE_VIDEO.src}
            poster={MINUTE_VIDEO.poster}
            width={720}
            height={1280}
            controls
            playsInline
            preload="none"
            onTimeUpdate={(e) => {
              const t = e.currentTarget.currentTime;
              let i = -1;
              CHAPTERS.forEach((c, n) => t >= c.t && (i = n));
              if (i !== current) setCurrent(i);
            }}
            aria-label="Vídeo: Masquedf en 1 minuto, todas las funciones"
          />
        </div>
      </div>
      <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        {CHAPTERS.map((c, i) => (
          <li key={c.name}>
            <button
              type="button"
              onClick={() => jump(c.t)}
              data-track={`Capítulo vídeo: ${c.name}`}
              className={`flex w-full items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition-colors ${
                i === current ? "border-brand-300 bg-brand-50 ring-1 ring-brand-200" : "border-slate-200 bg-white hover:border-brand-200 hover:bg-brand-50/50"
              }`}
            >
              <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand-50 to-fuchsia-50 text-lg ring-1 ring-brand-100">
                {c.emoji}
              </span>
              <span className="min-w-0 flex-1 font-semibold text-slate-800">{c.name}</span>
              <span className="text-xs font-semibold tabular-nums text-slate-400">{fmt(c.t)}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
