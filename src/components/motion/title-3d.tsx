"use client";

import { useEffect, useRef, type CSSProperties } from "react";

/**
 * Título con letras en relieve 3D que entran girando una a una (estilos .t3d en globals.css).
 * El HTML del servidor ya trae el texto completo y visible: sin JavaScript también se lee.
 * Si el título está más abajo de la pantalla, espera a que se llegue a él para entrar.
 */
export function Title3D({ text, dark = false, className = "" }: { text: string; dark?: boolean; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < innerHeight) return;
    el.dataset.wait = "";
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        delete el.dataset.wait;
        io.disconnect();
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      delete el.dataset.wait;
    };
  }, []);

  const words = text.split(" ");
  // Los títulos largos entran más deprisa: nunca tardan más de ~1 s en completarse.
  const step = Math.min(34, 950 / Math.max(1, text.length));
  const starts = words.map((_, i) => words.slice(0, i).join("").length);
  return (
    <span ref={ref} role="img" aria-label={text} className={`t3d ${dark ? "t3d-dark" : ""} ${className}`} style={{ "--step": `${step}ms` } as CSSProperties}>
      {words.flatMap((w, i) => [
        i ? " " : null,
        <span key={i} aria-hidden="true" className="t3d-w">
          {Array.from(w).map((c, j) => (
            <span key={j} className="t3d-l" style={{ "--i": starts[i] + j } as CSSProperties}>
              {c}
            </span>
          ))}
        </span>,
      ])}
    </span>
  );
}
