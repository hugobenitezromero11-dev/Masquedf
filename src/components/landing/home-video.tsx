import Link from "next/link";
import { MinuteVideo } from "./minute-video";

/** Portada: vídeo «Masquedf en 1 minuto» con todas las funciones y capítulos. */
export function HomeVideo() {
  return (
    <section id="video" aria-labelledby="video-titulo" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-24 pt-4">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand-600">Todas las funciones · 1 minuto</p>
        <h2 id="video-titulo" className="mt-3 font-display text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          Masquedf en 1 minuto
        </h2>
        <p className="mt-4 text-lg text-slate-600">
          Dale al play (con sonido) o salta directamente a la función que te interesa.
        </p>
      </div>
      <MinuteVideo className="mt-12" />
      <p className="mt-8 text-center">
        <Link href="/masquedf-en-1-minuto" className="font-semibold text-brand-700 hover:underline">
          Ver el vídeo en grande →
        </Link>
      </p>
    </section>
  );
}
