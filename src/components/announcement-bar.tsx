import Link from "next/link";
import { envioDisponible } from "@/lib/verifactu/sender";

/**
 * Aviso encima de la cabecera, en todas las páginas. Degradado en movimiento, un brillo que lo recorre
 * y tres novedades que van rotando. Todo con CSS (sin JavaScript), así no añade peso a la página.
 */
export function AnnouncementBar() {
  const listo = envioDisponible();
  const items = [
    {
      href: "/novedades",
      emoji: "🛡️",
      long: `Facturas ${listo ? "con" : "preparadas para"} VERI*FACTU, con su QR tributario`,
      short: listo ? "VERI*FACTU ya disponible" : "Preparado para VERI*FACTU",
    },
    { href: "/novedades", emoji: "📸", long: "Registra tus gastos con una foto del tique: la IA lo rellena", short: "Gastos con una foto del tique" },
    { href: "/masquedf-en-1-minuto", emoji: "🎬", long: "Mira todo lo que hace Masquedf en 1 minuto", short: "Masquedf en 1 minuto" },
  ];
  return (
    <div className="no-print announce-bg relative z-40 overflow-hidden text-white">
      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-1/3 animate-shimmer bg-gradient-to-r from-transparent via-white/25 to-transparent" />
      <div className="relative mx-auto flex h-9 max-w-6xl items-center justify-center gap-3 px-4 text-[13px] font-medium">
        <span className="relative inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ring-1 ring-white/30">
          <span aria-hidden="true" className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-300 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-300" />
          </span>
          Nuevo
        </span>
        <ul className="relative h-full min-w-0 flex-1 sm:max-w-xl" aria-label="Novedades">
          {items.map((it, i) => (
            <li key={it.long} className="announce-item absolute inset-0 flex items-center" style={{ animationDelay: `${-((3 - i) % 3) * 4}s` }}>
              <Link href={it.href} className="group flex min-w-0 items-center gap-2 hover:underline hover:underline-offset-2">
                <span aria-hidden="true">{it.emoji}</span>
                <span className="truncate">
                  <span className="hidden sm:inline">{it.long}</span>
                  <span className="sm:hidden">{it.short}</span>
                </span>
                <span aria-hidden="true" className="shrink-0 font-semibold text-amber-200 transition-transform group-hover:translate-x-0.5">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
