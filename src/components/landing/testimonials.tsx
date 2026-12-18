import { TESTIMONIALS } from "@/lib/testimonials";

/** Opiniones de usuarios (solo se muestra si hay alguna en src/lib/testimonials.ts). */
export function Testimonials() {
  if (TESTIMONIALS.length === 0) return null;
  return (
    <section aria-labelledby="opiniones" className="mx-auto max-w-6xl px-4 pb-24">
      <h2 id="opiniones" className="text-center font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
        Lo que dicen otros autónomos
      </h2>
      <ul className="mt-10 grid gap-5 md:grid-cols-3">
        {TESTIMONIALS.map((t) => (
          <li key={t.name} className="glass flex flex-col rounded-3xl border border-slate-200/70 bg-white/70 p-6 shadow-sm">
            <blockquote className="flex-1 text-slate-700">«{t.quote}»</blockquote>
            <p className="mt-5 font-semibold text-slate-900">
              {t.emoji && <span aria-hidden="true">{t.emoji} </span>}
              {t.name}
              <span className="block text-sm font-normal text-slate-500">{t.role}</span>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
