"use client";

import type { ComponentProps, PointerEvent } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type Variants } from "motion/react";
import { Icon3D } from "@/components/icon-3d";
import { ENERGY_PARTNER } from "@/lib/partners";

type P = ComponentProps<"svg">;
const svg = { fill: "none", viewBox: "0 0 24 24", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;
const IconBolt = (p: P) => (
  <svg {...svg} {...p}><path d="M13 2 4.5 13.5H12L11 22l8.5-11.5H12L13 2Z" /></svg>
);
const IconFlame = (p: P) => (
  <svg {...svg} {...p}><path d="M12 22c4 0 7-2.9 7-7 0-3.5-2.3-6.3-4.2-8.3-.5 1.9-1.6 3.1-2.8 3.6.3-3-1-5.8-3.5-8.3.2 3.5-3.5 5.9-3.5 11 0 4.6 3 9 7 9Z" /><path d="M12 22c-1.7 0-3-1.4-3-3.2 0-2 1.5-3 3-4.8 1.5 1.8 3 2.8 3 4.8 0 1.8-1.3 3.2-3 3.2Z" /></svg>
);
const IconCheck = (p: P) => (
  <svg {...svg} {...p}><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
);

const ROWS = [
  { k: "Potencia contratada", v: "Revisada", ok: true },
  { k: "Precio del kWh", v: "Revisado", ok: true },
  { k: "Alquiler de equipos", v: "Ajustable", ok: false },
  { k: "Gas · término fijo", v: "Revisado", ok: true },
];

const list: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.12, delayChildren: 0.35 } } };
const item: Variants = { hidden: { opacity: 0, x: -10 }, show: { opacity: 1, x: 0, transition: { type: "spring", stiffness: 260, damping: 22 } } };

/** Factura de ejemplo en 3D que se inclina siguiendo el puntero. */
function Bill3D({ reduce }: { reduce: boolean }) {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [12, -12]), { stiffness: 150, damping: 15 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-16, 16]), { stiffness: 150, damping: 15 });
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const leave = () => {
    mx.set(0);
    my.set(0);
  };
  return (
    <div className="relative mx-auto w-full max-w-[290px] [perspective:900px]" onPointerMove={move} onPointerLeave={leave}>
      <motion.div
        aria-hidden="true"
        style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
        initial={reduce ? false : { opacity: 0, rotateY: -35, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ type: "spring", stiffness: 90, damping: 14 }}
        className="relative"
      >
        <motion.div
          animate={reduce ? undefined : { y: [0, -8, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          className="rounded-2xl bg-white p-4 text-slate-900 shadow-[0_30px_60px_-20px_rgba(250,204,21,.55),0_12px_24px_-10px_rgba(0,0,0,.6)] ring-1 ring-black/5"
          style={{ transform: "translateZ(30px)" }}
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold">Factura de luz y gas</span>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">Ejemplo</span>
          </div>
          <motion.ul variants={list} initial={reduce ? false : "hidden"} whileInView="show" viewport={{ once: true }} className="mt-3 space-y-2">
            {ROWS.map((r) => (
              <motion.li key={r.k} variants={item} className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2 text-xs">
                <span className="text-slate-600">{r.k}</span>
                <span className={`rounded-full px-2 py-0.5 font-semibold ${r.ok ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{r.v}</span>
              </motion.li>
            ))}
          </motion.ul>
          <div className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900">🕒 Diagnóstico en menos de 24 h</div>
        </motion.div>
        {/* Iconos 3D flotando delante de la factura */}
        <motion.span
          className="absolute -left-8 -top-9"
          style={{ transform: "translateZ(70px)" }}
          animate={reduce ? undefined : { y: [0, -10, 0], rotate: [-8, 6, -8] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          <Icon3D icon={IconBolt} tone="amber" size="lg" float={false} />
        </motion.span>
        <motion.span
          className="absolute -bottom-4 -right-4"
          style={{ transform: "translateZ(60px)" }}
          animate={reduce ? undefined : { y: [0, 8, 0], rotate: [6, -6, 6] }}
          transition={{ duration: 4.6, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
        >
          <Icon3D icon={IconFlame} tone="rose" size="md" float={false} />
        </motion.span>
      </motion.div>
    </div>
  );
}

/** Tarjeta destacada del panel: revisión gratuita de la factura de luz y gas con el colaborador. */
export function EnergyPartnerCard({ medium = "panel", className = "mb-6" }: { medium?: "panel" | "portada"; className?: string }) {
  const reduce = useReducedMotion() ?? false;
  return (
    <motion.section
      aria-labelledby="ahorra-luz"
      initial={reduce ? false : { opacity: 0, y: 24, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ type: "spring", stiffness: 120, damping: 18 }}
      className={`relative mx-auto max-w-6xl overflow-hidden ${className} rounded-3xl bg-[#14120b] p-6 text-white shadow-xl ring-1 ring-amber-300/20 sm:p-8`}
    >
      {/* Halos de color animados */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-amber-400/30 blur-3xl"
        animate={reduce ? undefined : { scale: [1, 1.25, 1], opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 left-10 h-64 w-64 rounded-full bg-orange-500/20 blur-3xl"
        animate={reduce ? undefined : { x: [0, 40, 0], opacity: [0.5, 0.9, 0.5] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="relative grid items-center gap-8 md:grid-cols-[1fr_300px]">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-amber-400/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-300 ring-1 ring-amber-300/30">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-300 opacity-75 motion-reduce:hidden" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-300" />
            </span>
            Gratis para autónomos
          </p>
          <h2 id="ahorra-luz" className="mt-3 font-display text-2xl font-extrabold leading-tight sm:text-3xl">
            ¿Pagas de más en la <span className="bg-gradient-to-r from-amber-300 to-yellow-200 bg-clip-text text-transparent">luz o el gas</span> de tu negocio?
          </h2>
          <p className="mt-3 max-w-xl text-sm text-slate-300 sm:text-base">
            Adjunta tu factura y obtén una asesoría gratuita sin compromiso. Revisan en detalle tu potencia contratada, el precio
            del consumo y los conceptos facturados para proponerte soluciones personalizadas que optimicen tu ahorro.
          </p>
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-200">
            {["Sin compromiso", "En menos de 24 h", "Luz y gas"].map((t) => (
              <li key={t} className="flex items-center gap-1.5">
                <IconCheck className="h-4 w-4 text-amber-300" strokeWidth={2.6} /> {t}
              </li>
            ))}
          </ul>
          <motion.a
            href={ENERGY_PARTNER.formUrl(medium)}
            target="_blank"
            rel="sponsored noopener noreferrer"
            data-track={`${medium === "portada" ? "Portada" : "Panel"} → revisa tu factura de luz y gas`}
            whileHover={reduce ? undefined : { scale: 1.04, y: -2 }}
            whileTap={reduce ? undefined : { scale: 0.97 }}
            className="group relative mt-6 inline-flex items-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-amber-300 to-yellow-400 px-6 py-3.5 text-base font-extrabold text-slate-900 shadow-[0_10px_30px_-8px_rgba(250,204,21,.7)]"
          >
            <span className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-white/50 blur-sm transition-transform duration-700 group-hover:translate-x-[300%] motion-reduce:hidden" />
            ⚡ Revisar mi factura gratis
            <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
          </motion.a>
          <p className="mt-4 max-w-xl text-xs text-slate-400">
            Servicio de {ENERGY_PARTNER.name}, empresa colaboradora. La factura se la envías tú en su web: Masquedf no la ve ni la guarda.
            Masquedf puede recibir una comisión si contratas con ellos, sin coste para ti.
          </p>
        </div>
        <Bill3D reduce={reduce} />
      </div>
    </motion.section>
  );
}
