/** Objetos 3D propios (renderizados en Blender): imágenes ligeras en /public/img/3d. */
export type Obj3DName =
  | "avion" | "caja" | "calculadora" | "calendario" | "campana" | "candado" | "carpeta" | "cohete" | "equipo" | "escudo"
  | "factura" | "grafica" | "hucha" | "moneda" | "personas" | "regalo" | "reloj" | "repetir" | "robot" | "tarjeta";

export function Obj3D({
  name,
  className = "h-20 w-20",
  float = false,
  delay = 0,
  priority = false,
}: {
  name: Obj3DName;
  className?: string;
  /** Flota y se balancea en 3D (CSS; se para con «reducir movimiento»). */
  float?: boolean;
  delay?: number;
  priority?: boolean;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- WebP ya optimizado, sin servicio de imágenes
    <img
      src={`/img/3d/${name}.webp`}
      srcSet={`/img/3d/${name}-s.webp 160w, /img/3d/${name}.webp 400w`}
      sizes={priority ? "160px" : "96px"}
      alt=""
      aria-hidden="true"
      width={400}
      height={400}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      draggable={false}
      className={`pointer-events-none select-none object-contain ${float ? "obj3d-float" : ""} ${className}`}
      style={delay ? { animationDelay: `${delay}s` } : undefined}
    />
  );
}

/** Emojis del contenido que tienen su objeto 3D. */
const BY_EMOJI: Record<string, Obj3DName> = {
  "⏱️": "reloj", "🤝": "personas", "📦": "caja", "👥": "equipo", "🔔": "campana", "🔁": "repetir", "💳": "tarjeta", "🐷": "hucha",
  "💶": "moneda", "💰": "moneda", "📤": "avion", "🤖": "robot", "✨": "robot", "🗂️": "carpeta", "🎁": "regalo", "🧾": "factura", "🧮": "calculadora",
  "🛡️": "escudo", "📊": "grafica", "📈": "grafica", "🗓️": "calendario", "📅": "calendario", "🔑": "candado", "🔐": "candado", "🔒": "candado", "🚀": "cohete", "🆕": "cohete",
};

/** El objeto 3D de un emoji; si no lo hay, el emoji tal cual. */
export function Emoji3D({ emoji, className = "h-14 w-14", hover = true }: { emoji: string; className?: string; hover?: boolean }) {
  const name = BY_EMOJI[emoji];
  if (!name) return <>{emoji}</>;
  return <Obj3D name={name} className={`${hover ? "obj3d-hover" : ""} ${className}`} />;
}
