"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { createRecurring } from "@/app/(private)/panel/facturas/actions";
import { initialActionResult } from "@/lib/action-result";
import { FREQUENCIES } from "@/lib/recurring/core";
import { inputClass, Spinner } from "@/components/ui";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60">
      {pending ? <Spinner /> : "🔁"} Repetir automáticamente
    </button>
  );
}

/** «Repetir esta factura»: cada cuánto, desde qué fecha y si se envía sola al cliente. */
export function RecurringForm({ id, suggested, min, clientEmail }: { id: string; suggested: string; min: string; clientEmail: string }) {
  const [state, action] = useActionState(createRecurring, initialActionResult);
  const err = state.fieldErrors ?? {};
  return (
    <form action={action} className="mt-3 space-y-3">
      <input type="hidden" name="id" value={id} />
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm font-medium text-slate-700">
          Cada cuánto
          <select name="frequency" defaultValue={state.values?.frequency ?? "mensual"} className={`${inputClass} mt-1`}>
            {FREQUENCIES.map((f) => (
              <option key={f.id} value={f.id}>{f.label}</option>
            ))}
          </select>
          {err.frequency && <span role="alert" className="mt-1 block text-xs text-red-600">{err.frequency}</span>}
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Próxima factura
          <input type="date" name="next_date" min={min} defaultValue={state.values?.next_date ?? suggested} required className={`${inputClass} mt-1`} />
          {err.next_date && <span role="alert" className="mt-1 block text-xs text-red-600">{err.next_date}</span>}
        </label>
      </div>
      {clientEmail ? (
        <label className="flex items-start gap-2 text-sm text-slate-700">
          <input type="checkbox" name="send_email" value="1" defaultChecked className="mt-0.5 h-4 w-4 rounded border-slate-300" />
          <span>
            Enviársela por email a <strong>{clientEmail}</strong> con el enlace para verla y pagarla.
          </span>
        </label>
      ) : (
        <p className="text-xs text-slate-500">Tu cliente no tiene email en esta factura: te avisaremos a ti para que se la envíes.</p>
      )}
      {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
      <Submit />
    </form>
  );
}
