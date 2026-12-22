"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { fast3D } from "@/components/motion/fast-3d";
import { Title3D } from "@/components/motion/title-3d";
import { TRIAL_DAYS } from "@/lib/billing/trial";

const TrialButtonScene = dynamic(() => import("./trial-button-scene"), { ssr: false });

/** Al gastar los papeles gratis: pantalla completa con el botón 3D que lleva a la prueba. */
export function TrialDialog({ onClose, priceLabel }: { onClose: () => void; priceLabel: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const link = useRef<HTMLAnchorElement>(null);
  // Este diálogo solo existe en el navegador: se puede mirar aquí mismo.
  const [can3D] = useState(fast3D);
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  useEffect(() => {
    const d = dialog.current;
    if (d && !d.open) d.showModal();
  }, []);
  return (
    <dialog ref={dialog} onClose={onClose} aria-labelledby="limite-titulo" className="trial-dialog studio">
      <div className="flex min-h-full flex-col items-center justify-center px-5 pb-8 pt-20 text-center text-white">
        <button type="button" onClick={() => dialog.current?.close()} aria-label="Cerrar" className="absolute right-4 top-4 grid h-12 w-12 place-items-center rounded-2xl bg-white text-2xl leading-none text-brand-950 shadow-[0_4px_0_#c4adff]">
          ×
        </button>
        <h2 id="limite-titulo" className="max-w-[16ch] font-display text-4xl font-bold leading-[1.08] sm:text-6xl">
          <Title3D dark text="Ya has usado tus 3 papeles gratis" />
        </h2>
        <p className="mt-5 max-w-md text-lg text-brand-100">Sigue ahora mismo: {TRIAL_DAYS} días con todo Masquedf abierto.</p>
        <div className="relative h-[clamp(14rem,40svh,24rem)] w-[min(47rem,100vw)]">
          {can3D && <TrialButtonScene link={link} label="Empezar gratis" onReady={onReady} />}
          <Link
            ref={link}
            href="/registro"
            data-track="Empezar (3 papeles gastados)"
            className={`absolute inset-x-[9%] inset-y-[24%] grid place-items-center rounded-full text-2xl font-extrabold focus-visible:outline-white ${ready ? "text-transparent" : "bg-sun text-[#2a1600] shadow-[0_12px_0_#b97a00]"}`}
          >
            Empezar gratis
          </Link>
        </div>
        <p className="max-w-md text-[15px] text-brand-100">
          Hoy no pagas nada. Se pide tarjeta y, si no cancelas en {TRIAL_DAYS} días, son {priceLabel} con IVA incluido. Sin permanencia.
        </p>
      </div>
    </dialog>
  );
}
