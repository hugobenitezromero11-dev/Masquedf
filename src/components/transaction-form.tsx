"use client";

import { useState } from "react";
import type { ActionResult } from "@/lib/action-result";
import { EXPENSE_CATEGORIES, EXPENSE_VAT_RATES, INCOME_CATEGORIES } from "@/lib/tools/finance";
import { ActionForm, SelectField, TextField } from "./forms";
import { SubmitButton } from "./submit-button";
import { cx } from "./ui";

type Action = (prev: ActionResult, fd: FormData) => Promise<ActionResult>;

export function TransactionForm({ action, defaultDate }: { action: Action; defaultDate: string }) {
  const [kind, setKind] = useState<"gasto" | "ingreso">("gasto");
  const cats = kind === "ingreso" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  return (
    <ActionForm action={action} className="grid gap-3 sm:grid-cols-6">
      <fieldset className="sm:col-span-6">
        <legend className="text-sm font-medium text-slate-700">Tipo</legend>
        <div className="mt-1 inline-flex rounded-lg border border-slate-300 p-0.5">
          {(["gasto", "ingreso"] as const).map((k) => (
            <label
              key={k}
              className={cx(
                "cursor-pointer rounded-md px-4 py-1.5 text-sm font-medium has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-500",
                kind === k ? "bg-slate-900 text-white" : "text-slate-700 hover:bg-slate-100",
              )}
            >
              <input type="radio" name="kind" value={k} checked={kind === k} onChange={() => setKind(k)} className="sr-only" />
              {k === "gasto" ? "Gasto" : "Ingreso"}
            </label>
          ))}
        </div>
      </fieldset>
      <TextField name="amount" label="Importe (€)" inputMode="decimal" placeholder="49,90" className="sm:col-span-2" required />
      <SelectField key={kind} name="category" label="Categoría" className="sm:col-span-2" options={cats.map((c) => ({ value: c, label: c }))} />
      <TextField name="date" label="Fecha" type="date" defaultValue={defaultDate} className="sm:col-span-2" required />
      {kind === "gasto" && (
        <SelectField
          name="vat_rate"
          label="IVA incluido"
          className="sm:col-span-2"
          hint="Para el resumen del modelo 303"
          options={EXPENSE_VAT_RATES.map((r) => ({ value: String(r), label: r === 0 ? "Sin IVA / no lo sé" : `${r} %` }))}
        />
      )}
      <TextField name="description" label="Descripción (opcional)" placeholder="Cuota mensual del software" className={kind === "gasto" ? "sm:col-span-2" : "sm:col-span-4"} maxLength={200} />
      <div className="flex items-end sm:col-span-2">
        <SubmitButton className="w-full" pendingText="Guardando…">Añadir</SubmitButton>
      </div>
    </ActionForm>
  );
}
