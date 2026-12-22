"use client";

import { useEffect, useRef, type HTMLAttributes } from "react";

let io: IntersectionObserver | undefined;

/** Un solo observador para todos los títulos de la página. */
function observe(el: Element) {
  io ??= new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.replace("t3d-wait", "t3d-go");
        io?.unobserve(e.target);
      }
    },
    { rootMargin: "0px 0px -12% 0px" },
  );
  io.observe(el);
}

/** Esconde las letras solo si el título aún no se ve: sin JavaScript, el título está siempre visible. */
export function TitleInView({ as: Tag, ...props }: HTMLAttributes<HTMLElement> & { as: "h1" | "h2" | "h3" | "p" }) {
  const ref = useRef<HTMLHeadingElement & HTMLParagraphElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || el.getBoundingClientRect().top < window.innerHeight) return;
    el.classList.add("t3d-wait");
    observe(el);
    return () => io?.unobserve(el);
  }, []);
  return <Tag ref={ref} {...props} />;
}
