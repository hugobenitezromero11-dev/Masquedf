import { NOVEDADES_VIDEO } from "@/lib/features";
import { LazyVideo } from "./lazy-video";

/** Vídeo vertical de las novedades, dentro de un marco de móvil. Solo se descarga al acercarse. */
export function NovedadesVideo({ className }: { className?: string }) {
  return (
    <div className={`mx-auto w-full max-w-[320px] ${className ?? ""}`}>
      <div className="rounded-[2.6rem] bg-gradient-to-br from-slate-700 via-slate-900 to-slate-700 p-2.5 shadow-2xl shadow-brand-900/30">
        <LazyVideo
          src={NOVEDADES_VIDEO.src}
          poster={NOVEDADES_VIDEO.posterWeb}
          controls
          playsInline
          width={720}
          height={1280}
          className="aspect-[9/16] w-full rounded-[2.1rem] bg-slate-950 object-cover"
          aria-label="Vídeo: las novedades de Masquedf en un minuto"
        />
      </div>
    </div>
  );
}
