import type { ComponentType, SVGProps } from "react";

/** Paletas de los iconos 3D: degradado del azulejo y color del halo. */
export const TONES = {
  indigo: ["#818cf8", "#4f46e5", "rgba(79,70,229,.45)"],
  violet: ["#c4b5fd", "#7c3aed", "rgba(124,58,237,.45)"],
  fuchsia: ["#f0abfc", "#c026d3", "rgba(192,38,211,.45)"],
  pink: ["#f9a8d4", "#db2777", "rgba(219,39,119,.45)"],
  rose: ["#fda4af", "#e11d48", "rgba(225,29,72,.45)"],
  amber: ["#fcd34d", "#f97316", "rgba(249,115,22,.45)"],
  emerald: ["#6ee7b7", "#059669", "rgba(5,150,105,.45)"],
  teal: ["#5eead4", "#0d9488", "rgba(13,148,136,.45)"],
  sky: ["#7dd3fc", "#0284c7", "rgba(2,132,199,.45)"],
  slate: ["#64748b", "#0f172a", "rgba(15,23,42,.45)"],
} as const;
export type Tone = keyof typeof TONES;

const SIZES = { sm: "h-8 w-8 rounded-[10px] [&_svg]:h-[18px] [&_svg]:w-[18px]", md: "h-11 w-11 rounded-[14px] [&_svg]:h-6 [&_svg]:w-6", lg: "h-14 w-14 rounded-[18px] [&_svg]:h-7 [&_svg]:w-7" };

/**
 * Icono «3D»: azulejo con degradado, brillo superior, sombra interior y halo de color.
 * Flota suavemente y un destello lo recorre (CSS, respeta «reducir movimiento»).
 */
export function Icon3D({
  icon: Icon,
  tone = "indigo",
  size = "md",
  float = true,
  className = "",
}: {
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  tone?: Tone;
  size?: keyof typeof SIZES;
  float?: boolean;
  className?: string;
}) {
  const [from, to, glow] = TONES[tone];
  return (
    <span
      aria-hidden="true"
      className={`icon-3d relative inline-grid shrink-0 place-items-center overflow-hidden text-white ${SIZES[size]} ${float ? "icon3d" : ""} ${className}`}
      style={{
        backgroundImage: `linear-gradient(145deg, ${from}, ${to})`,
        boxShadow: `inset 0 -3px 6px rgba(0,0,0,.22), inset 0 2px 2px rgba(255,255,255,.55), 0 8px 18px -6px ${glow}, 0 0 0 1px rgba(255,255,255,.25)`,
      }}
    >
      <span className="pointer-events-none absolute inset-x-[10%] top-[6%] h-[45%] rounded-[inherit] bg-gradient-to-b from-white/55 to-white/0" />
      <Icon strokeWidth={2.2} className="relative drop-shadow-[0_1.5px_1.5px_rgba(0,0,0,.3)]" />
      <span className="icon3d-shine pointer-events-none absolute inset-0" />
    </span>
  );
}
