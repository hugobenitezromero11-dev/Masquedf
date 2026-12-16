"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";

/**
 * Vídeo que no descarga nada hasta que está a punto de verse en pantalla.
 * Así la portada carga rápido y quien no baja hasta el vídeo no gasta datos.
 */
export function LazyVideo({ src, autoPlay, ...props }: Omit<ComponentProps<"video">, "preload">) {
  const ref = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: "300px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (visible && autoPlay) ref.current?.play().catch(() => {});
  }, [visible, autoPlay]);

  return <video ref={ref} src={visible ? src : undefined} preload={visible ? "auto" : "none"} {...props} />;
}
