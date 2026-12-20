"use client";

import { animate, motion, useInView, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";

/**
 * Animaciones 3D compartidas (mismo estilo que «Reclamar impagos»): bloques que
 * entran girando en 3D al aparecer y se inclinan con el ratón, con brillo.
 * Respetan «reducir movimiento».
 */

export { Tilt3D } from "@/components/invoice/reminder-motion";

/** Entra girando en 3D cuando aparece en pantalla (listas, tarjetas, secciones). */
export function Rise3D({ children, className = "", delay = 0, as = "div", hover = true }: { children: ReactNode; className?: string; delay?: number; as?: "div" | "li"; hover?: boolean }) {
  const reduce = useReducedMotion();
  const Comp = as === "li" ? motion.li : motion.div;
  return (
    <Comp
      className={className}
      initial={reduce ? false : { opacity: 0, rotateX: -28, y: 26, scale: 0.96 }}
      whileInView={{ opacity: 1, rotateX: 0, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ type: "spring", stiffness: 130, damping: 17, delay }}
      style={{ transformPerspective: 1200, transformOrigin: "50% 0%" }}
      whileHover={reduce || !hover ? undefined : { y: -4, rotateX: 4, transition: { type: "spring", stiffness: 300, damping: 20 } }}
    >
      {children}
    </Comp>
  );
}

/** Flota suavemente en 3D (imágenes destacadas). */
export function Float3D({ children, className = "" }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <div className={`[perspective:1400px] ${className}`}>
      <motion.div
        initial={reduce ? false : { rotateY: -22, rotateX: 10, scale: 0.92 }}
        animate={reduce ? undefined : { rotateY: [-8, -3, -8], rotateX: [6, 2, 6], scale: 1, y: [0, -10, 0] }}
        transition={
          reduce
            ? undefined
            : {
                scale: { type: "spring", stiffness: 90, damping: 15 },
                rotateY: { duration: 7, repeat: Infinity, ease: "easeInOut" },
                rotateX: { duration: 7, repeat: Infinity, ease: "easeInOut" },
                y: { duration: 7, repeat: Infinity, ease: "easeInOut" },
              }
        }
        style={{ transformStyle: "preserve-3d" }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/** Número que cuenta hacia arriba al aparecer (los importes llegan ya formateados). */
export function CountUp({ value, format }: { value: number; format: "eur" | "int" | "hours" }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const mv = useMotionValue(reduce ? value : 0);
  const spring = useSpring(mv, { stiffness: 70, damping: 18 });
  const text = useTransform(spring, (v) => fmt(v, format));
  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      mv.set(value);
      return;
    }
    const c = animate(mv, value, { duration: 1.1, ease: "easeOut" });
    return () => c.stop();
  }, [inView, value, reduce, mv]);
  return (
    <motion.span ref={ref} className="tabular-nums">
      {text}
    </motion.span>
  );
}

function fmt(v: number, f: "eur" | "int" | "hours"): string {
  if (f === "eur") return new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(Math.round(v) / 100);
  if (f === "hours") {
    const m = Math.round(v);
    const h = Math.floor(m / 60);
    const r = m % 60;
    return h ? `${h} h${r ? ` ${r} min` : ""}` : `${r} min`;
  }
  return new Intl.NumberFormat("es-ES").format(Math.round(v));
}
