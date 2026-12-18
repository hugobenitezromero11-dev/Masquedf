import { GOOGLE_REVIEWS, TESTIMONIALS } from "@/lib/testimonials";

function Stars({ n }: { n: number }) {
  return (
    <p className="flex gap-0.5 text-lg leading-none" aria-label={`${n} de 5 estrellas`}>
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} aria-hidden="true" className={i < n ? "text-amber-400" : "text-slate-300"}>★</span>
      ))}
    </p>
  );
}

/** Opiniones de usuarios (solo se muestra si hay alguna en src/lib/testimonials.ts). */
export function Testimonials() {
  if (TESTIMONIALS.length === 0) return null;
  return (
    <section aria-labelledby="opiniones" className="mx-auto max-w-6xl px-4 pb-24">
      <h2 id="opiniones" className="text-center font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
        Lo que dicen otros autónomos
      </h2>
      <p className="mt-3 text-center text-slate-600">Opiniones reales publicadas en Google.</p>
      <ul className="mt-10 grid gap-5 md:grid-cols-3">
        {TESTIMONIALS.map((t) => (
          <li key={t.name} className="glass flex flex-col rounded-3xl border border-slate-200/70 bg-white/70 p-6 shadow-sm">
            {t.stars && <Stars n={t.stars} />}
            <blockquote className="mt-3 flex-1 text-slate-700">«{t.quote}»</blockquote>
            <p className="mt-5 font-semibold text-slate-900">
              {t.emoji && <span aria-hidden="true">{t.emoji} </span>}
              {t.name}
              <span className="block text-sm font-normal text-slate-500">{t.role}</span>
            </p>
          </li>
        ))}
      </ul>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-sm">
        <a
          href={GOOGLE_REVIEWS.profile}
          target="_blank"
          rel="noopener noreferrer"
          data-track="Ver reseñas en Google"
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 font-semibold text-slate-800 shadow-sm hover:bg-slate-50"
        >
          Ver las reseñas en Google ↗
        </a>
        <a
          href={GOOGLE_REVIEWS.write}
          target="_blank"
          rel="noopener noreferrer"
          data-track="Escribir reseña en Google"
          className="rounded-xl px-4 py-2.5 font-semibold text-brand-700 hover:underline"
        >
          ¿Ya usas Masquedf? Deja tu opinión ⭐
        </a>
      </div>
    </section>
  );
}
