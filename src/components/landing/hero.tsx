"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { IconCheck } from "@/components/icons";
import { fast3D } from "@/components/motion/fast-3d";
import { Title3D } from "@/components/motion/title-3d";
import { TRIAL_DAYS } from "@/lib/billing/trial";

const EASE = [0.22, 1, 0.36, 1] as const;
const WORDS = ["tareas", "facturas", "finanzas", "notas", "citas", "archivos", "gastos"];

// Va en un archivo aparte y solo en el navegador: no pesa en la carga inicial ni en el servidor.
const HeroScene = dynamic(() => import("./hero-scene"), { ssr: false });

/** Escena 3D; si el dispositivo no puede moverla con soltura, la misma escena en una imagen de pocos KB. */
function HeroVisual() {
  const [mode, setMode] = useState<"wait" | "3d" | "photo">("wait");
  const box = useRef<HTMLDivElement>(null);
  const onFail = useCallback(() => setMode("photo"), []);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    // Con ahorro de datos o sin gráficos acelerados, la imagen. Si no, la escena: cuando esté
    // a punto de verse y el navegador haya terminado con el texto y los botones.
    const nav = navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string }; deviceMemory?: number };
    const light = nav.connection?.saveData || /2g/.test(nav.connection?.effectiveType ?? "") || (nav.deviceMemory ?? 8) < 2 || !fast3D();
    let timer = 0;
    let idle = 0;
    const load = () => setMode(light ? "photo" : "3d");
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const later = () => {
          if (window.requestIdleCallback) idle = window.requestIdleCallback(load, { timeout: 1500 });
          else timer = window.setTimeout(load, 300);
        };
        if (document.readyState === "complete") later();
        else window.addEventListener("load", later, { once: true });
      },
      { rootMargin: "120px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(timer);
      if (idle) window.cancelIdleCallback(idle);
    };
  }, []);
  return <div ref={box} className="pointer-events-none relative -mt-6 h-[23rem] sm:h-[28rem] lg:absolute lg:inset-0 lg:mt-0 lg:h-auto">
      {mode === "3d" && <HeroScene onFail={onFail} />}
      {mode === "photo" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src="/img/portada-3d.webp" alt="" width={900} height={900} className="absolute left-1/2 top-0 h-full w-auto max-w-none -translate-x-1/2 lg:left-[73.5%]" />
      )}
    </div>;
}

function RotatingWord() {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setI((v) => (v + 1) % WORDS.length), 2200);
    return () => clearInterval(t);
  }, [reduce]);
  return (
    <span className="relative inline-grid h-[1.625em] overflow-hidden align-top" aria-hidden="true">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={WORDS[i]}
          initial={{ y: "100%", opacity: 0, filter: "blur(4px)" }}
          animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
          exit={{ y: "-100%", opacity: 0, filter: "blur(4px)" }}
          transition={{ duration: 0.55, ease: EASE }}
          className="col-start-1 row-start-1 leading-[1.625] bg-gradient-to-r from-amber-300 to-amber-400 bg-clip-text font-bold text-transparent"
        >
          {WORDS[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function Hero({ open, priceLabel }: { open: boolean; priceLabel: string }) {
  return (
    <section className="px-2 pt-2 sm:px-3 sm:pt-3" aria-labelledby="hero-titulo">
      <div
        className="relative isolate overflow-hidden rounded-[2rem] studio text-white"
      >
        <div className="relative z-10 mx-auto max-w-6xl px-5 pt-12 sm:px-8 sm:pt-16 lg:flex lg:min-h-[43rem] lg:items-center lg:py-16">
          <div className="lg:w-[52%]">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE }}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-sm font-semibold text-white backdrop-blur"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              <a href="#papel" data-track="Foto a un papel (portada)" className="hover:text-white">Nuevo: hazle una foto a cualquier papel →</a>
            </motion.p>

            <h1
              id="hero-titulo"
              className="mt-6 font-display text-[2.7rem] font-bold leading-[1.06] sm:text-6xl lg:text-[4.2rem]"
            >
              <Title3D dark text="Tu oficina de autónomo, en un solo sitio." />
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: EASE, delay: 0.65 }}
              className="mt-6 max-w-xl text-lg leading-relaxed text-brand-100"
            >
              <span className="sr-only">Organiza tus tareas, facturas, finanzas, notas, citas, archivos y gastos sin saltar de una app a otra. Más de 20 herramientas y un asistente con inteligencia artificial, con una sola suscripción.</span>
              <span aria-hidden="true">
                Organiza tus <RotatingWord /> sin saltar de una app a otra. Más de 20 herramientas y un asistente con IA, con una sola suscripción.
              </span>
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: EASE, delay: 0.8 }}
              className="mt-9 flex flex-wrap items-center gap-3"
            >
              {open ? (
                <Link
                  href="/registro"
                  data-track="Empezar (portada)"
                  className="cta3d group focus-visible:outline-white"
                >
                  <span className="relative">Prueba {TRIAL_DAYS} días gratis</span>
                  <span className="relative transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true">→</span>
                </Link>
              ) : (
                <span className="inline-flex items-center rounded-xl bg-white/10 px-6 py-3.5 text-base font-semibold ring-1 ring-white/20">
                  Muy pronto disponible
                </span>
              )}
              <a
                href="#herramientas"
                data-track="Ver las herramientas"
                className="inline-flex items-center gap-2 min-h-14 rounded-[1.1rem] px-6 text-base font-bold text-white ring-2 ring-white/35 transition-colors hover:bg-white/15 focus-visible:outline-white"
              >
                Ver las herramientas
              </a>
              <Link
                href="/herramientas-gratis/generador-facturas"
                data-track="Factura gratis (portada)"
                className="basis-full text-sm font-medium text-brand-100 underline decoration-brand-300/50 underline-offset-4 hover:text-white"
              >
                ¿Solo necesitas una factura? Hazla gratis sin registrarte →
              </Link>
            </motion.div>

            <motion.ul
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 1.05 }}
              className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm text-brand-100"
            >
              {[`${TRIAL_DAYS} días gratis`, priceLabel + " · IVA incluido", "IA incluida", "Sin permanencia", "Pago seguro con Stripe"].map((t) => (
                <li key={t} className="flex items-center gap-1.5">
                  <IconCheck className="h-4 w-4 text-amber-400" />
                  {t}
                </li>
              ))}
            </motion.ul>
          </div>

        </div>
        <HeroVisual />
      </div>
    </section>
  );
}
