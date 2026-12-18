import Link from "next/link";
import { MinuteVideo } from "./minute-video";

/** Portada: vídeo «Masquedf en 1 minuto» con todas las funciones y capítulos, sobre fondo aurora. */
export function HomeVideo() {
  return (
    <section id="video" aria-labelledby="video-titulo" className="aurora-dark scroll-mt-24 py-24">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mx-auto max-w-2xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-white/80 ring-1 ring-white/15">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-300 shadow-[0_0_8px_#fcd34d]" />
            Todas las funciones · 1 minuto
          </p>
          <h2 id="video-titulo" className="mt-4 font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Masquedf{" "}
            <span className="bg-gradient-to-r from-amber-200 via-fuchsia-300 to-sky-300 bg-clip-text text-transparent">en 1 minuto</span>
          </h2>
          <p className="mt-4 text-lg text-white/70">Dale al play (con sonido) o salta directamente a la función que te interesa.</p>
        </div>
        <MinuteVideo className="mt-12" dark />
        <p className="mt-10 text-center">
          <Link href="/masquedf-en-1-minuto" className="font-semibold text-white/80 underline-offset-4 hover:text-white hover:underline">
            Ver el vídeo en grande →
          </Link>
        </p>
      </div>
    </section>
  );
}
