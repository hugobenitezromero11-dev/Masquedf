import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/service";
import { TRIAL_DAYS } from "@/lib/billing/trial";
import { authMode, signupsOpen } from "@/lib/env";

/**
 * Botón fijo abajo en el móvil: «Prueba gratis 3 días →». Solo en la web
 * pública, para quien no ha iniciado sesión y si los registros están abiertos.
 */
export async function StickyTrialCta() {
  if (!signupsOpen()) return null;
  if (authMode() !== "unconfigured" && (await getCurrentUser())) return null;
  return (
    <>
      {/* globals.css deja hueco abajo (body:has(#barra-prueba)) para no tapar el pie. */}
      <div id="barra-prueba" className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/80 bg-white/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-8px_24px_rgba(15,23,42,0.08)] backdrop-blur sm:hidden">
        <Link
          href="/registro"
          data-track="Prueba gratis (barra fija)"
          className="relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-brand-600 via-violet-600 to-fuchsia-600 px-6 py-3.5 text-base font-semibold text-white shadow-[0_8px_24px_-8px_rgba(168,85,247,.8),inset_0_1px_0_rgba(255,255,255,.3)] transition active:scale-[0.98]"
        >
          Prueba gratis {TRIAL_DAYS} días <span aria-hidden="true">→</span>
        </Link>
        <p className="mt-2 text-center text-xs text-slate-500">Sin permanencia · Cancela cuando quieras</p>
      </div>
    </>
  );
}
