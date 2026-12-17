import Link from "next/link";
import { envioDisponible } from "@/lib/verifactu/sender";

/** Aviso fino encima de la cabecera, en todas las páginas: VERI*FACTU y novedades. */
export function AnnouncementBar() {
  const listo = envioDisponible();
  return (
    <div className="no-print relative z-40 bg-slate-900 text-white">
      <p className="mx-auto flex max-w-6xl items-center justify-center gap-x-3 gap-y-1 px-4 py-2 text-center text-[13px] leading-snug">
        <span aria-hidden="true">🛡️</span>
        <span>
          <strong className="font-semibold">Nuevo:</strong>{" "}
          <span className="hidden sm:inline">facturas {listo ? "con" : "preparadas para"} VERI*FACTU, presupuestos que se aceptan con un clic y envío a tu gestoría.</span>
          <span className="sm:hidden">{listo ? "VERI*FACTU ya disponible" : "preparado para VERI*FACTU"} y más.</span>
        </span>
        <Link href="/novedades" className="shrink-0 font-semibold text-amber-300 underline-offset-2 hover:underline">
          Ver novedades →
        </Link>
      </p>
    </div>
  );
}
