import { IconCheck } from "@/components/icons";

/** Vídeo de presentación en un marco de móvil, con nota sobre el asistente con IA (el vídeo no lo menciona). */
export function HomeVideo() {
  return (
    <section aria-labelledby="video-titulo" className="mx-auto max-w-6xl px-4 pb-24 pt-4">
      <div className="grid items-center gap-12 lg:grid-cols-[1fr_auto] lg:gap-16">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-600">En menos de un minuto y medio</p>
          <h2 id="video-titulo" className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Mira Masquedf en acción
          </h2>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-slate-600">
            Facturas, conversor de archivos, calculadoras y mucho más, todo desde una sola cuenta. Dale al play y descubre cómo
            funciona.
          </p>

          <div className="mt-8 max-w-xl rounded-2xl border border-fuchsia-200 bg-gradient-to-br from-brand-50 to-fuchsia-50 p-5">
            <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-semibold text-fuchsia-700 ring-1 ring-fuchsia-200">
              <span className="h-2 w-2 rounded-full bg-fuchsia-500" aria-hidden="true" />
              Actualización
            </p>
            <p className="mt-3 font-display text-xl font-bold text-slate-900">Ahora con asistente de inteligencia artificial</p>
            <ul className="mt-3 space-y-2 text-slate-700">
              {[
                "Escribe o díctale lo que necesitas",
                "Redacta emails, traduce y resume textos",
                "Convierte sus respuestas en tareas o notas",
              ].map((t) => (
                <li key={t} className="flex items-start gap-2">
                  <IconCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
                  {t}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-slate-500">Incluido en tu suscripción, sin coste extra.</p>
          </div>
        </div>

        <div className="mx-auto w-[17rem] sm:w-[19rem]">
          <div className="rounded-[2.6rem] bg-gradient-to-br from-slate-700 via-slate-900 to-slate-800 p-2.5 shadow-[0_40px_90px_-30px_rgba(79,70,229,0.6)] ring-1 ring-white/10">
            <video
              className="aspect-[9/16] w-full rounded-[2.1rem] bg-black object-cover"
              src="/video/masquedf-home.mp4"
              poster="/video/masquedf-home-poster.jpg"
              controls
              playsInline
              preload="none"
              aria-label="Vídeo de presentación de Masquedf"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
