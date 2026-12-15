"use client";

import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

const eur = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" });

/** Número que «cuenta» hasta su valor cuando aparece en pantalla. */
export function CountUp({
  value,
  currency = true,
  signed = false,
  delay = 0,
  duration = 1.6,
  className,
}: {
  value: number;
  currency?: boolean;
  signed?: boolean;
  delay?: number;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      const id = requestAnimationFrame(() => setN(value));
      return () => cancelAnimationFrame(id);
    }
    const controls = animate(0, value, {
      duration,
      delay,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: setN,
    });
    return () => controls.stop();
  }, [inView, reduce, value, delay, duration]);

  const text = currency ? eur.format(n) : Math.round(n).toLocaleString("es-ES");
  return (
    <span ref={ref} className={className} style={{ fontVariantNumeric: "tabular-nums" }}>
      {signed && n > 0 ? "+" : ""}
      {text}
    </span>
  );
}
