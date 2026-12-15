"use client";

import Link from "next/link";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { useId, useRef, useState } from "react";
import { IconCheck } from "@/components/icons";
import { LIMITE_DIA } from "@/lib/ia/shared";
import { Reveal } from "./reveal";

const EASE = [0.22, 1, 0.36, 1] as const;

/* ---------- Cinta de ventajas en movimiento ---------- */

const PERKS = [
  "Asistente con IA incluido",
  "Escribe, traduce y resume con IA",
  "Facturas con tu logo",
  "IVA e IRPF al céntimo",
  "Convierte 26 formatos",
  "Dicta en vez de escribir",
  "QR, fotos ligeras y MP3",
  "Recordatorios en tu calendario",
  "Exporta a CSV, vCard, .ics y Markdown",
  "Funciona en móvil y ordenador",
  "Pago seguro con Stripe",
  "Tus datos, privados y exportables",
  "Sin instalar nada",
  "Cancela cuando quieras",
];

export function Marquee() {
  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center gap-10 pr-10">
      {PERKS.map((p) => (
        <li key={p} className="flex items-center gap-3 whitespace-nowrap font-display text-lg font-semibold text-slate-500">
          <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-brand-500 to-fuchsia-500" />
          {p}
        </li>
      ))}
    </ul>
  );
  return (
    <div className="relative overflow-hidden py-10 [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
      <div className="animate-marquee flex w-max hover:[animation-play-state:paused]">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}

/* ---------- Cómo funciona ---------- */

const STEPS = [
  { n: "1", t: "Crea tu cuenta", d: "Solo email y contraseña. Confirmas tu correo y listo." },
  { n: "2", t: "Activa tu plan", d: "Pagas con tarjeta de forma segura con Stripe. Sin permanencia." },
  { n: "3", t: "Organiza tu negocio", d: "Todas las herramientas se abren al momento, en el móvil o en el ordenador." },
];

export function Steps() {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 55%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });
  return (
    <ol ref={ref} className="relative mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
      <div aria-hidden="true" className="absolute left-6 right-6 top-6 hidden h-0.5 bg-slate-200 md:block">
        <motion.div style={{ scaleX: progress }} className="h-full origin-left bg-gradient-to-r from-brand-500 via-fuchsia-500 to-amber-400" />
      </div>
      {STEPS.map((s, i) => (
        <Reveal as="li" key={s.n} delay={i * 0.12} className="relative">
          <span className="relative grid h-12 w-12 place-items-center rounded-2xl bg-brand-950 font-display text-lg font-bold text-white shadow-lg shadow-brand-900/30 ring-4 ring-slate-50">
            {s.n}
          </span>
          <h3 className="mt-5 font-display text-xl font-bold text-slate-900">{s.t}</h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.d}</p>
        </Reveal>
      ))}
    </ol>
  );
}

/* ---------- Precio ---------- */

export function PricingCard({ open, priceLabel, planName }: { open: boolean; priceLabel: string; planName: string }) {
  const [amount, per] = priceLabel.split("/");
  return (
    <Reveal className="relative mx-auto mt-12 max-w-md">
      <div aria-hidden="true" className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-gradient-to-br from-brand-400/30 via-fuchsia-400/20 to-amber-300/30 blur-2xl" />
      <motion.div
        whileHover={{ y: -6 }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
        className="glow-border rounded-[2rem] p-8 shadow-2xl shadow-brand-900/10"
      >
        <div className="flex items-center justify-between">
          <p className="text-sm font-bold uppercase tracking-wider text-brand-700">Plan {planName}</p>
          <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">Todo incluido</span>
        </div>
        <p className="mt-5 flex items-baseline gap-1">
          <span className="font-display text-6xl font-bold tracking-tight text-slate-900">{amount}</span>
          {per && <span className="text-lg font-medium text-slate-500">/{per}</span>}
        </p>
        <p className="mt-2 text-sm text-slate-500">Suscripción mensual en euros, IVA incluido. Sin permanencia: cancela cuando quieras.</p>
        <ul className="mt-7 space-y-3 text-sm text-slate-700">
          {[
            "Más de 20 herramientas, todas incluidas",
            "Asistente con IA sin coste extra",
            "Tus datos, privados y exportables",
            "Pago seguro con Stripe",
            "Gestiona o cancela tu suscripción en un clic",
          ].map((f, i) => (
            <motion.li
              key={f}
              initial={{ opacity: 0, x: -10 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 + i * 0.1, ease: EASE, duration: 0.5 }}
              className="flex gap-2.5"
            >
              <IconCheck className="h-5 w-5 shrink-0 text-emerald-500" />
              {f}
            </motion.li>
          ))}
        </ul>
        {open ? (
          <Link
            href="/registro"
            data-track="Empezar (precio)"
            className="group relative mt-8 flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-brand-600 px-6 py-3.5 font-semibold text-white transition-colors hover:bg-brand-700"
          >
            <span className="animate-shimmer absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent" aria-hidden="true" />
            <span className="relative">Empezar ahora</span>
            <span className="relative transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true">→</span>
          </Link>
        ) : (
          <Link
            href="/contacto"
            className="mt-8 flex w-full items-center justify-center rounded-xl border border-slate-300 bg-white px-6 py-3.5 font-semibold text-slate-800 hover:bg-slate-100"
          >
            Avísame cuando abra
          </Link>
        )}
        <p className="mt-4 text-center text-xs text-slate-500">
          Consulta los{" "}
          <Link href="/terminos#cancelacion" className="underline">términos de cancelación y reembolso</Link>.
        </p>
      </motion.div>
    </Reveal>
  );
}

/* ---------- Preguntas frecuentes ---------- */

const FAQ = [
  {
    q: "¿Qué puedo hacer con el asistente con IA?",
    a: `Pedirle lo que necesites, escribiendo o dictando: emails, respuestas a clientes y reseñas, correcciones, traducciones, resúmenes, planes paso a paso, ideas para redes o recetas. Con un toque conviertes su respuesta en tareas o la guardas en tus notas. Está incluido en tu suscripción, sin coste extra, con hasta ${LIMITE_DIA} mensajes al día. Revisa siempre lo importante: la IA puede equivocarse.`,
  },
  {
    q: "¿Puedo cancelar cuando quiera?",
    a: "Sí. Desde «Mi cuenta» abres el portal seguro de Stripe y cancelas en un clic. Sigues teniendo acceso hasta el final del mes que ya has pagado y no se te vuelve a cobrar.",
  },
  {
    q: "¿Qué pasa con mis datos?",
    a: "Son tuyos y solo tú puedes verlos. Puedes descargarlos todos en cualquier momento y, si borras tu cuenta, se eliminan.",
  },
  {
    q: "¿Necesito instalar algo?",
    a: "No. Funciona en el navegador del ordenador, la tablet o el móvil. Solo necesitas tu email y contraseña.",
  },
  {
    q: "¿Cómo se paga y dónde veo mis recibos?",
    a: "Con tarjeta, a través de Stripe: nosotros nunca vemos los datos de tu tarjeta. En el portal de Stripe puedes cambiar la tarjeta y descargar el historial de facturas.",
  },
  {
    q: "¿Las facturas que hago sirven para Hacienda?",
    a: "La herramienta calcula IVA e IRPF y numera tus facturas de forma correlativa. Revisa con tu gestoría los requisitos que te apliquen (por ejemplo, Verifactu).",
  },
];

export function Faq() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const base = useId();
  return (
    <div className="mx-auto mt-12 max-w-3xl divide-y divide-slate-200 rounded-3xl border border-slate-200 bg-white px-2 shadow-sm">
      {FAQ.map((f, i) => {
        const open = openIdx === i;
        return (
          <div key={f.q} className="px-4 sm:px-6">
            <h3>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={`${base}-${i}`}
                id={`${base}-b-${i}`}
                onClick={() => setOpenIdx(open ? null : i)}
                className="flex w-full items-center justify-between gap-4 py-5 text-left font-display text-lg font-semibold text-slate-900"
              >
                {f.q}
                <motion.span
                  animate={{ rotate: open ? 45 : 0 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-xl transition-colors ${open ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-600"}`}
                  aria-hidden="true"
                >
                  +
                </motion.span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {open && (
                <motion.div
                  id={`${base}-${i}`}
                  role="region"
                  aria-labelledby={`${base}-b-${i}`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.4, ease: EASE }}
                  className="overflow-hidden"
                >
                  <p className="pb-5 pr-12 text-slate-600">{f.a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- Llamada final ---------- */

export function FinalCta({ open }: { open: boolean }) {
  return (
    <section className="px-2 pb-2 sm:px-3 sm:pb-3" aria-labelledby="cta-titulo">
      <div className="relative isolate overflow-hidden rounded-[2rem] bg-brand-950 px-6 py-20 text-center text-white sm:py-24">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="animate-aurora absolute -left-20 top-0 h-80 w-80 rounded-full bg-fuchsia-500/35 blur-[100px]" />
          <div className="animate-aurora absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-brand-500/45 blur-[100px] [animation-delay:-8s]" />
          <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_70%)]" />
        </div>
        <Reveal>
          <h2 id="cta-titulo" className="mx-auto max-w-2xl font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Menos aplicaciones. Más tiempo para tu negocio.
          </h2>
        </Reveal>
        <Reveal delay={0.15}>
          <p className="mx-auto mt-5 max-w-xl text-lg text-brand-100/80">
            Empieza hoy y ten tus tareas, facturas, finanzas, notas y tu asistente con IA en un solo sitio.
          </p>
        </Reveal>
        <Reveal delay={0.3} className="mt-9 flex justify-center">
          {open ? (
            <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
              <Link
                href="/registro"
                data-track="Empezar (final)"
                className="relative inline-flex items-center gap-2 overflow-hidden rounded-xl bg-white px-7 py-4 text-base font-semibold text-brand-950 shadow-[0_10px_50px_-10px_rgba(236,72,153,0.7)] focus-visible:outline-white"
              >
                <span className="animate-shimmer absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-fuchsia-200/70 to-transparent" aria-hidden="true" />
                <span className="relative">Crear mi cuenta</span>
                <span className="relative" aria-hidden="true">→</span>
              </Link>
            </motion.div>
          ) : (
            <span className="rounded-xl bg-white/10 px-7 py-4 font-semibold ring-1 ring-white/20">Muy pronto disponible</span>
          )}
        </Reveal>
      </div>
    </section>
  );
}
