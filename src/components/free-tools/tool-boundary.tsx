"use client";

import { Component, useEffect, type ReactNode } from "react";
import { reportClientError } from "@/components/client-error-reporter";

/**
 * Si una herramienta falla en algún navegador, el resto de la página se sigue
 * viendo (explicación, preguntas…) y se envía el error para arreglarlo.
 */
export class ToolBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    const e = error instanceof Error ? error : new Error(String(error));
    reportClientError(`[herramienta] ${e.message}`, e.stack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-900">
        <p className="font-semibold">No se ha podido cargar la herramienta en este navegador.</p>
        <p className="mt-1 text-sm">Prueba a recargar la página. Ya nos ha llegado el aviso y lo estamos revisando.</p>
        <button type="button" onClick={() => window.location.reload()} className="mt-3 rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700">
          Recargar
        </button>
      </div>
    );
  }
}

/** Marca que React ya ha arrancado en la página (lo lee el diagnóstico de carga). */
export function HydratedMark() {
  useEffect(() => {
    (window as unknown as { __mqh?: boolean }).__mqh = true;
  }, []);
  return null;
}
