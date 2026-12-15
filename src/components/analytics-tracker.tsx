"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const PRIVATE = /^\/(panel|cuenta|estadisticas|api|auth|nueva-contrasena|suscribirse)(\/|$)/;

function send(body: Record<string, string>) {
  const data = JSON.stringify(body);
  try {
    if (navigator.sendBeacon?.("/api/a", new Blob([data], { type: "application/json" }))) return;
  } catch {
    /* sigue con fetch */
  }
  fetch("/api/a", { method: "POST", body: data, headers: { "content-type": "application/json" }, keepalive: true }).catch(() => {});
}

/** Origen: ?ref= o utm_source de tus enlaces; si no, la web de la que llega. */
function currentRef(): string {
  const q = new URLSearchParams(window.location.search);
  const tag = q.get("ref") ?? q.get("utm_source");
  if (tag) {
    sessionStorage.setItem("mq_ref", tag);
    return `ref:${tag}`;
  }
  const saved = sessionStorage.getItem("mq_ref");
  if (saved) return `ref:${saved}`;
  return document.referrer || "";
}

/**
 * Cuenta visitas a las páginas públicas y clics en los botones con
 * `data-track="nombre"`. Sin cookies ni datos personales.
 */
export function AnalyticsTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || PRIVATE.test(pathname)) return;
    send({ k: "view", p: pathname, r: currentRef() });
  }, [pathname]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      const el = (e.target as Element | null)?.closest?.("[data-track]");
      if (!el) return;
      const name = el.getAttribute("data-track");
      if (name && !PRIVATE.test(window.location.pathname)) send({ k: "click", p: window.location.pathname, n: name, r: currentRef() });
    }
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return null;
}
