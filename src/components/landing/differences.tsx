"use client";

import { Emoji3D } from "@/components/obj-3d";
import { Title3D } from "@/components/motion/title-3d";
import Link from "next/link";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import type { PointerEvent } from "react";

/**
 * «Lo que nos hace diferentes»: lo habitual en otras apps (tachado) frente a lo
 * que trae Masquedf. Sin nombrar a nadie: la comparativa con nombres y precios
 * está en /alternativa-holded-quipu.
 */

type Diff = { emoji: string; others: string; title: string; text: string; tone: string };

const DIFFS: Diff[] = [
  {
    emoji: "💶",
    others: "Planes por niveles y funciones de pago aparte",
    title: "Un solo precio, todo incluido",
    text: "4,99 €/mes con IVA incluido. Sin planes, sin extras y sin permanencia.",
    tone: "from-brand-500 to-violet-500",
  },
  {
    emoji: "🐷",
    others: "Te enteras de lo que debes a Hacienda al final del trimestre",
    title: "Hucha de impuestos",
    text: "Ves en todo momento cuánto apartar para el IVA y el IRPF del trimestre. Sin sustos.",
    tone: "from-pink-500 to-rose-500",
  },
  {
    emoji: "📤",
    others: "Exportas, ordenas y mandas tú los papeles",
    title: "El trimestre, a tu gestoría en un clic",
    text: "Facturas en PDF, Excel y resumen del 303 y el 130 en un solo envío.",
    tone: "from-sky-500 to-cyan-500",
  },
  {
    emoji: "🤖",
    others: "La inteligencia artificial, si la hay, se paga aparte",
    title: "Asistente con IA incluido",
    text: "Te redacta emails a clientes, presupuestos y resúmenes, y resuelve tus dudas.",
    tone: "from-violet-500 to-fuchsia-500",
  },
  {
    emoji: "🗂️",
    others: "Solo facturas: lo demás, en otras cinco apps",
    title: "Tu oficina entera en un sitio",
    text: "Facturas, gastos con foto, tareas, citas, notas y archivos en la misma app.",
    tone: "from-amber-500 to-orange-500",
  },
  {
    emoji: "🎁",
    others: "Formularios y llamadas comerciales antes de poder probar",
    title: "Pruébalo sin compromiso",
    text: "Haz una factura gratis sin registrarte o prueba todo 3 días gratis.",
    tone: "from-emerald-500 to-teal-500",
  },
];

function Card({ d, i }: { d: Diff; i: number }) {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [8, -8]), { stiffness: 170, damping: 18 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-10, 10]), { stiffness: 170, damping: 18 });
  const glare = useTransform([mx, my], ([x, y]) => `radial-gradient(circle at ${((x as number) + 0.5) * 100}% ${((y as number) + 0.5) * 100}%, rgba(255,255,255,0.55), transparent 55%)`);

  function move(e: PointerEvent<HTMLDivElement>) {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  }
  const leave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <motion.li
      className="[perspective:1000px]"
      initial={reduce ? false : { opacity: 0, rotateX: -50, y: 50 }}
      whileInView={{ opacity: 1, rotateX: 0, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ type: "spring", stiffness: 110, damping: 15, delay: (i % 3) * 0.12 }}
    >
      <motion.div
        onPointerMove={move}
        onPointerLeave={leave}
        style={reduce ? undefined : { rotateX: rx, rotateY: ry }}
        className="group relative h-full overflow-hidden rounded-3xl bg-white p-6 shadow-[inset_0_1px_0_#fff,0_4px_0_#dcdaf6,0_24px_50px_-24px_rgba(76,29,149,0.45)] ring-1 ring-slate-200/80"
      >
        {!reduce && <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={{ background: glare }} />}
        <div aria-hidden="true" className={`absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br ${d.tone} opacity-15 blur-2xl`} />

        {/* Lo de otras apps, tachado con una línea que se dibuja al aparecer */}
        <p className="relative flex items-start gap-2 text-sm text-slate-400">
          <span aria-hidden="true" className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-slate-100 text-[11px] font-bold text-slate-400">✕</span>
          <motion.span
            className="line-through decoration-1"
            initial={reduce ? false : { textDecorationColor: "rgba(148,163,184,0)" }}
            whileInView={{ textDecorationColor: "rgba(148,163,184,1)" }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.5 + (i % 3) * 0.12 }}
          >
            <span className="sr-only">En otras apps: </span>
            {d.others}
          </motion.span>
        </p>

        <div className="relative mt-5 flex items-center gap-3">
          <motion.span
            aria-hidden="true"
            className="-ml-2 grid h-20 w-20 shrink-0 place-items-center text-4xl"
            initial={reduce ? false : { scale: 0, rotate: -25 }}
            whileInView={{ scale: 1, rotate: 0 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 260, damping: 12, delay: 0.7 + (i % 3) * 0.12 }}
          >
            <Emoji3D emoji={d.emoji} className="h-20 w-20" />
          </motion.span>
          <h3 className="font-display text-lg font-bold leading-snug text-slate-900">
            <span className="sr-only">En Masquedf: </span>
            {d.title}
          </h3>
        </div>
        <p className="relative mt-3 text-[15px] leading-relaxed text-slate-600">{d.text}</p>
      </motion.div>
    </motion.li>
  );
}

export function Differences() {
  return (
    <section aria-labelledby="diferentes" className="relative overflow-hidden bg-gradient-to-b from-white via-brand-50/40 to-white">
      <div className="mx-auto max-w-6xl px-4 py-24">
        <div className="mx-auto max-w-2xl text-center">
          <Title3D as="p" flat className="text-sm font-bold uppercase tracking-[0.18em] text-brand-600">Por qué Masquedf</Title3D>
          <Title3D id="diferentes" className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Lo que no te da <span className="t3d-hl">otra app de facturas</span>
          </Title3D>
          <p className="mt-4 text-lg text-slate-600">Hecha en España para autónomos que quieren facturar, cobrar y cumplir con Hacienda sin complicarse ni pagar de más.</p>
        </div>

        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {DIFFS.map((d, i) => (
            <Card key={d.title} d={d} i={i} />
          ))}
        </ul>

        <p className="mt-10 text-center text-sm text-slate-500">
          ¿Vienes de otro programa?{" "}
          <Link href="/alternativa-holded-quipu" data-track="Ver comparativa (portada)" className="font-semibold text-brand-700 hover:underline">
            Mira la comparativa de precios →
          </Link>
        </p>
      </div>
    </section>
  );
}
