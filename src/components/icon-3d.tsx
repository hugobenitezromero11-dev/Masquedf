import type { ComponentType, SVGProps } from "react";

/** Paletas de los iconos 3D: degradado del azulejo y color del halo. */
export const TONES = {
  indigo: ["#9470ff", "#4b1fc9", "rgba(75,31,201,.4)"],
  violet: ["#b79cff", "#5a2be0", "rgba(90,43,224,.4)"],
  fuchsia: ["#a684ff", "#5a2be0", "rgba(90,43,224,.4)"],
  pink: ["#ffe07a", "#ffb000", "rgba(200,130,0,.4)"],
  rose: ["#7d4bff", "#2c1280", "rgba(44,18,128,.4)"],
  amber: ["#ffe07a", "#ffb000", "rgba(200,130,0,.4)"],
  emerald: ["#6ee7b7", "#059669", "rgba(5,150,105,.45)"],
  teal: ["#b79cff", "#6a35ee", "rgba(106,53,238,.4)"],
  sky: ["#7d4bff", "#3a179f", "rgba(58,23,159,.4)"],
  slate: ["#6d5aa8", "#1b0b4d", "rgba(27,11,77,.4)"],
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
