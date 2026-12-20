"use client";

// Herramientas pesadas (PDF, audio, imagen, conversión) que solo funcionan en el
// navegador. Se cargan sin render en servidor para que sus librerías no entren en
// el Worker y no alarguen su arranque.
import dynamic from "next/dynamic";

function Loading() {
  return (
    <div className="flex min-h-48 items-center justify-center rounded-2xl border border-slate-200 bg-white/60 text-sm text-slate-500" aria-busy="true">
      Cargando herramienta…
    </div>
  );
}

export const AudioTool = dynamic(() => import("@/components/utilities/audio-tool").then((m) => m.AudioTool), { ssr: false, loading: Loading });
export const ImageTool = dynamic(() => import("@/components/utilities/image-tool").then((m) => m.ImageTool), { ssr: false, loading: Loading });
export const Converter = dynamic(() => import("@/components/converter/converter").then((m) => m.Converter), { ssr: false, loading: Loading });
export const VoiceStudio = dynamic(() => import("@/components/voice/voice-studio").then((m) => m.VoiceStudio), { ssr: false, loading: Loading });
