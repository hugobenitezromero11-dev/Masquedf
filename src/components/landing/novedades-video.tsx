import { NOVEDADES_VIDEO, type PromoVideo } from "@/lib/features";
import { LazyVideo } from "./lazy-video";

/** Vídeo vertical dentro de un marco de móvil. Solo se descarga al acercarse. */
export function NovedadesVideo({ className, video = NOVEDADES_VIDEO }: { className?: string; video?: PromoVideo }) {
  return (
    <div className={`mx-auto w-full max-w-[320px] ${className ?? ""}`}>
      <div className="rounded-[2.6rem] bg-gradient-to-br from-slate-700 via-slate-900 to-slate-700 p-2.5 shadow-2xl shadow-brand-900/30">
        <LazyVideo
          src={video.src}
          poster={video.posterWeb}
          controls
          playsInline
          width={720}
          height={1280}
          className="aspect-[9/16] w-full rounded-[2.1rem] bg-slate-950 object-cover"
          aria-label={video.label}
        />
      </div>
    </div>
  );
}
