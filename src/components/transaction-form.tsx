"use client";

import { useRef, useState } from "react";
import type { ActionResult } from "@/lib/action-result";
import type { ScannedExpense } from "@/lib/ia/expense-scan";
import { EXPENSE_CATEGORIES, EXPENSE_VAT_RATES, INCOME_CATEGORIES } from "@/lib/tools/finance";
import { ActionForm, SelectField, TextField } from "./forms";
import { SubmitButton } from "./submit-button";
import { cx } from "./ui";

type Action = (prev: ActionResult, fd: FormData) => Promise<ActionResult>;

export function TransactionForm({ action, defaultDate }: { action: Action; defaultDate: string }) {
  const [kind, setKind] = useState<"gasto" | "ingreso">("gasto");
  const [scan, setScan] = useState<{ n: number; gasto: ScannedExpense | null } | null>(null);
  const cats = kind === "ingreso" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const g = kind === "gasto" ? (scan?.gasto ?? undefined) : undefined;
  return (
    <ActionForm
      key={scan?.n ?? 0}
      action={action}
      onSuccess={() => setScan((prev) => (prev ? { n: prev.n, gasto: null } : prev))}
      className="grid gap-3 sm:grid-cols-6"
    >
      <ScanButton
        onResult={(gasto) => {
          setKind("gasto");
          setScan((prev) => ({ n: (prev?.n ?? 0) + 1, gasto }));
        }}
        filled={Boolean(g)}
      />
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
      <TextField
        name="amount"
        label="Importe (€)"
        inputMode="decimal"
        placeholder="49,90"
        defaultValue={g ? (g.totalCents / 100).toFixed(2).replace(".", ",") : undefined}
        className="sm:col-span-2"
        required
      />
      <SelectField
        key={kind}
        name="category"
        label="Categoría"
        className="sm:col-span-2"
        defaultValue={g?.categoria}
        options={cats.map((c) => ({ value: c, label: c }))}
      />
      <TextField name="date" label="Fecha" type="date" defaultValue={g?.fecha ?? defaultDate} className="sm:col-span-2" required />
      {kind === "gasto" && (
        <SelectField
          name="vat_rate"
          label="IVA incluido"
          className="sm:col-span-2"
          hint="Para el resumen del modelo 303"
          defaultValue={g ? String(g.iva) : undefined}
          options={EXPENSE_VAT_RATES.map((r) => ({ value: String(r), label: r === 0 ? "Sin IVA / no lo sé" : `${r} %` }))}
        />
      )}
      <TextField name="description" label="Descripción (opcional)" placeholder="Cuota mensual del software" defaultValue={g?.descripcion} className={kind === "gasto" ? "sm:col-span-2" : "sm:col-span-4"} maxLength={200} />
      <div className="flex items-end sm:col-span-2">
        <SubmitButton className="w-full" pendingText="Guardando…">Añadir</SubmitButton>
      </div>
    </ActionForm>
  );
}

/** Reduce una foto a 1600 px como máximo y la pasa a JPEG para subirla rápido. */
async function compress(file: File): Promise<Blob> {
  if (!file.type.startsWith("image/") || file.type === "image/gif") return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.85));
    return blob ?? file;
  } catch {
    return file; // formatos que el navegador no sabe abrir (p. ej. HEIC): se envían tal cual
  }
}

function ScanButton({ onResult, filled }: { onResult: (g: ScannedExpense) => void; filled: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handle(file: File) {
    setBusy(true);
    setError(null);
    try {
      const blob = await compress(file);
      if (blob.size > 5 * 1024 * 1024) throw new Error("El archivo es demasiado grande (máximo 5 MB).");
      const fd = new FormData();
      fd.append("archivo", blob, blob === file ? file.name : "tique.jpg");
      const res = await fetch("/api/gastos/escanear", { method: "POST", body: fd });
      const data = (await res.json().catch(() => ({}))) as { gasto?: ScannedExpense; error?: string };
      if (!res.ok || !data.gasto) throw new Error(data.error ?? "No se ha podido leer. Inténtalo de nuevo.");
      onResult(data.gasto);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se ha podido leer. Inténtalo de nuevo.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div className="rounded-xl border border-dashed border-brand-300 bg-brand-50/60 p-3 sm:col-span-6">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => input.current?.click()}
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:opacity-60"
        >
          <span aria-hidden>📷</span>
          {busy ? "Leyendo el tique…" : "Escanear tique o factura"}
        </button>
        <p className="text-sm text-slate-600">
          {filled ? "Listo: revisa los datos y pulsa «Añadir»." : "Haz una foto o sube un PDF y la IA rellena el gasto por ti."}
        </p>
      </div>
      <input
        ref={input}
        type="file"
        accept="image/*,application/pdf"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void handle(f);
        }}
      />
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
      <p className="mt-1 text-xs text-slate-500">La imagen no se guarda: solo se usa para leer los datos.</p>
    </div>
  );
}
