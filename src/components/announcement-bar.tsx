import Link from "next/link";
import type { ReactNode } from "react";
import { envioDisponible } from "@/lib/verifactu/sender";

/* Iconos «3D»: azulejo con degradado, brillo superior, sombra interior y sombra proyectada. */
function Tile({ from, to, glow, children, id }: { from: string; to: string; glow: string; children: ReactNode; id: string }) {
  return (
    <span className="icon3d relative inline-grid h-7 w-7 shrink-0 place-items-center" aria-hidden="true">
      <svg viewBox="0 0 32 32" className="absolute inset-0 h-full w-full" style={{ filter: `drop-shadow(0 3px 6px ${glow})` }}>
        <defs>
          <linearGradient id={`${id}-b`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={from} />
            <stop offset="1" stopColor={to} />
          </linearGradient>
          <linearGradient id={`${id}-g`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity=".65" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect x="1" y="2" width="30" height="29" rx="9" fill="#000" opacity=".25" />
        <rect x="1" y="1" width="30" height="29" rx="9" fill={`url(#${id}-b)`} />
        <rect x="3" y="2.5" width="26" height="12" rx="7" fill={`url(#${id}-g)`} />
        <rect x="1.5" y="1.5" width="29" height="28" rx="8.5" fill="none" stroke="#fff" strokeOpacity=".35" />
      </svg>
      <svg viewBox="0 0 24 24" className="relative h-[17px] w-[17px] drop-shadow-[0_1px_1px_rgba(0,0,0,.35)]">{children}</svg>
      <span className="icon3d-shine pointer-events-none absolute inset-0 overflow-hidden rounded-[9px]" />
    </span>
  );
}

const ShieldIcon = () => (
  <Tile id="i-shield" from="#34d399" to="#0284c7" glow="rgba(16,185,129,.55)">
    <path d="M12 2.5 4.5 5.5v6c0 4.6 3.2 8.6 7.5 10 4.3-1.4 7.5-5.4 7.5-10v-6L12 2.5Z" fill="#fff" />
    <path d="m8.6 12.2 2.4 2.4 4.6-4.8" fill="none" stroke="#059669" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </Tile>
);
const RepeatIcon = () => (
  <Tile id="i-rep" from="#818cf8" to="#7c3aed" glow="rgba(129,140,248,.6)">
    <path d="M5 10.5V9a3.5 3.5 0 0 1 3.5-3.5h9" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
    <path d="m15 2.8 3 2.7-3 2.7" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M19 13.5V15a3.5 3.5 0 0 1-3.5 3.5h-9" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
    <path d="m9 21.2-3-2.7 3-2.7" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
  </Tile>
);
const PlayIcon = () => (
  <Tile id="i-play" from="#fbbf24" to="#f43f5e" glow="rgba(251,146,60,.6)">
    <path d="M8.5 5.8v12.4c0 .8.9 1.3 1.6.9l9.6-6.2a1.1 1.1 0 0 0 0-1.8l-9.6-6.2c-.7-.4-1.6.1-1.6.9Z" fill="#fff" />
  </Tile>
);

/**
 * Aviso encima de la cabecera, en todas las páginas: fondo oscuro con aurora en movimiento,
 * iconos 3D que flotan y tres novedades que rotan. Solo CSS y SVG (sin JavaScript ni imágenes).
 */
export function AnnouncementBar() {
  const listo = envioDisponible();
  const items = [
    {
      href: "/novedades",
      icon: <ShieldIcon />,
      long: <>Facturas {listo ? "con" : "preparadas para"} <b className="font-bold text-emerald-300">VERI*FACTU</b>, con su QR tributario</>,
      short: <><b className="font-bold text-emerald-300">VERI*FACTU</b> {listo ? "ya disponible" : "preparado"}</>,
      cta: "Ver",
    },
    {
      href: "/funciones",
      icon: <RepeatIcon />,
      long: <>Nuevo: <b className="font-bold text-indigo-300">facturas recurrentes</b>, enlace de pago y hucha de impuestos</>,
      short: <>Facturas que <b className="font-bold text-indigo-300">se emiten solas</b></>,
      cta: "Ver",
    },
    {
      href: "/masquedf-en-1-minuto",
      icon: <PlayIcon />,
      long: <>Mira todo lo que hace Masquedf <b className="font-bold text-amber-300">en 1 minuto</b></>,
      short: <>Masquedf <b className="font-bold text-amber-300">en 1 minuto</b></>,
      cta: "Ver vídeo",
    },
  ];
  return (
    <div className="no-print announce-bg relative z-40 overflow-hidden text-white">
      <span aria-hidden="true" className="announce-aurora pointer-events-none absolute inset-0" />
      <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />
      <div className="relative mx-auto flex h-11 max-w-6xl items-center justify-center gap-3 px-3 text-[13px] sm:text-sm">
        <span className="announce-new relative hidden shrink-0 rounded-full p-px sm:inline-flex">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-950/80 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-white">
            <span aria-hidden="true" className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-300" />
            </span>
            Nuevo
          </span>
        </span>
        <ul className="relative h-full min-w-0 flex-1 sm:max-w-2xl" aria-label="Novedades">
          {items.map((it, i) => (
            <li key={i} className="announce-item absolute inset-0 flex items-center" style={{ animationDelay: `${-((3 - i) % 3) * 4}s` }}>
              <Link href={it.href} className="group flex w-full min-w-0 items-center justify-center gap-2.5 sm:justify-start">
                {it.icon}
                <span className="min-w-0 truncate font-medium text-white/90">
                  <span className="hidden sm:inline">{it.long}</span>
                  <span className="sm:hidden">{it.short}</span>
                </span>
                <span className="announce-cta relative inline-flex shrink-0 items-center gap-1 overflow-hidden rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white ring-1 ring-white/20 backdrop-blur transition-colors group-hover:bg-white group-hover:text-slate-900">
                  {it.cta}
                  <span aria-hidden="true" className="announce-arrow">→</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
