"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { initialActionResult } from "@/lib/action-result";
import { acceptQuote } from "@/app/presupuesto/[token]/actions";
import { Alert, inputClass, Spinner } from "@/components/ui";

function Submit({ color }: { color: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-base font-bold text-white shadow-lg transition hover:brightness-110 disabled:opacity-60 sm:w-auto"
      style={{ background: color }}
    >
      {pending ? <Spinner /> : "✓"} Aceptar presupuesto
    </button>
  );
}

export function AcceptQuoteForm({ token, color, total }: { token: string; color: string; total: string }) {
  const [state, action] = useActionState(acceptQuote, initialActionResult);
  if (state.ok) {
    return <Alert kind="success" title="¡Presupuesto aceptado!">{state.message}</Alert>;
  }
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="token" value={token} />
      {state.error && <Alert kind="error">{state.error}</Alert>}
      <div>
        <label htmlFor="name" className="text-sm font-medium text-slate-700">Tu nombre (opcional)</label>
        <input id="name" name="name" maxLength={120} autoComplete="name" placeholder="Nombre y apellidos" className={`${inputClass} mt-1`} />
      </div>
      <label className="flex items-start gap-2 text-sm text-slate-700">
        <input type="checkbox" name="ok" required className="mt-0.5 h-4 w-4 rounded border-slate-300" />
        <span>He leído el presupuesto y lo acepto por un total de <strong>{total}</strong>.</span>
      </label>
      <Submit color={color} />
    </form>
  );
}
