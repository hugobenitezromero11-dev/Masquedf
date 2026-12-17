"use client";

import { useActionState, useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import { initialActionResult } from "@/lib/action-result";
import { sendToGestoria } from "@/app/(private)/panel/facturas/actions";
import { Alert, cx, inputClass, Spinner } from "@/components/ui";

export type QuarterOption = {
  value: string;
  label: string;
  facturas: number;
  iva: string;
  m130: string;
  deadline: string;
};

const STORE_KEY = "masquedf:gestoria-email";

function Send() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-60">
      {pending ? <Spinner /> : "✉️"} {pending ? "Enviando…" : "Enviar a mi gestoría"}
    </button>
  );
}

/** «Envíalo a la gestoría»: el trimestre en un ZIP, descargado o enviado por email. */
export function GestoriaCard({ quarters, initial, canEmail }: { quarters: QuarterOption[]; initial: string; canEmail: boolean }) {
  const [sel, setSel] = useState(initial);
  const [email, setEmail] = useState("");
  const [state, action] = useActionState(sendToGestoria, initialActionResult);
  const q = quarters.find((x) => x.value === sel) ?? quarters[0]!;

  useEffect(() => {
    const id = requestAnimationFrame(() => setEmail(localStorage.getItem(STORE_KEY) ?? ""));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <section id="gestoria" className="mb-6 scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold text-slate-900">📦 Envíalo a la gestoría</h2>
          <p className="text-sm text-slate-600">
            Tus facturas en PDF, ingresos y gastos en Excel y el resumen del 303 y el 130, en un solo paquete.
          </p>
        </div>
        <div role="radiogroup" aria-label="Trimestre" className="inline-flex rounded-lg border border-slate-300 p-0.5">
          {quarters.map((x) => (
            <button
              key={x.value}
              type="button"
              role="radio"
              aria-checked={sel === x.value}
              onClick={() => setSel(x.value)}
              className={cx("rounded-md px-3 py-1.5 text-sm font-semibold", sel === x.value ? "bg-brand-600 text-white" : "text-slate-700 hover:bg-slate-100")}
            >
              {x.label}
            </button>
          ))}
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
        {[
          ["Facturas", String(q.facturas)],
          ["IVA (303)", q.iva],
          ["IRPF (130)", q.m130],
        ].map(([k, v]) => (
          <div key={k} className="rounded-xl bg-slate-50 px-2 py-2.5">
            <dt className="text-xs text-slate-500">{k}</dt>
            <dd className="font-semibold tabular-nums text-slate-900">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-1.5 text-xs text-slate-500">Estimación orientativa · plazo hasta el {q.deadline}. Indica el IVA de tus gastos en Finanzas para afinar el 303.</p>

      <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-end">
        <a href={`/api/gestoria?t=${q.value}`} download data-track="Gestoría (ZIP)" className="inline-flex items-center justify-center rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
          ⬇ Descargar ZIP {q.label}
        </a>
        {canEmail && (
          <form
            action={action}
            onSubmit={() => localStorage.setItem(STORE_KEY, email.trim())}
            className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-end"
          >
            <input type="hidden" name="t" value={q.value} />
            <div className="flex-1">
              <label htmlFor="gestoria-email" className="text-xs font-medium text-slate-600">o envíalo por email a tu gestoría</label>
              <input id="gestoria-email" name="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="gestoria@ejemplo.es" className={cx(inputClass, "mt-1")} />
            </div>
            <Send />
          </form>
        )}
      </div>
      {state.error && <div className="mt-3"><Alert kind="error">{state.error}</Alert></div>}
      {state.ok && state.message && <div className="mt-3"><Alert kind="success">{state.message}</Alert></div>}
    </section>
  );
}
