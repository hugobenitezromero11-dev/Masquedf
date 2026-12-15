"use client";

import { startTransition, useActionState, useState } from "react";
import type { CleanResult } from "@/app/(private)/panel/datos/actions";
import { DownloadButton } from "./download-button";
import { Alert, Button, Card, cx, inputClass, Spinner } from "./ui";

type Action = (prev: CleanResult, fd: FormData) => Promise<CleanResult>;

const KIND_LABEL = { email: "email", phone: "teléfono", name: "nombre", other: "" } as const;
const MAX_BYTES = 4 * 1024 * 1024;

function Check({ name, label, checked, onChange, hint }: { name: string; label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <label className="flex items-start gap-2 text-sm">
      <input type="checkbox" name={name} checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 h-4 w-4 rounded border-slate-300" />
      <span>
        {label}
        {hint && <span className="block text-xs text-slate-500">{hint}</span>}
      </span>
    </label>
  );
}

export function DataCleanerForm({ action }: { action: Action }) {
  const [state, formAction, pending] = useActionState(action, { ok: false });
  const [fileError, setFileError] = useState<string | null>(null);
  const [o, setO] = useState({
    format: "auto",
    delimiter: "auto",
    outDelimiter: ";",
    hasHeader: true,
    trim: true,
    removeEmptyRows: true,
    dedupe: "exact",
    dedupeColumn: "0",
    normalizeEmails: true,
    dropInvalidEmails: false,
    normalizePhones: true,
    capitalizeNames: false,
  });
  const set = <K extends keyof typeof o>(k: K) => (v: (typeof o)[K]) => setO((s) => ({ ...s, [k]: v }));
  const base = (state.sourceName ?? "datos").replace(/\.[^.]+$/, "").replace(/[^\p{L}\p{N}_-]+/gu, "_") || "datos";
  const s = state.stats;

  return (
    <div className="space-y-6">
      <form
        className="grid gap-6 lg:grid-cols-5"
        // Envío manual (sin `action`) para que React no reinicie el formulario
        // y se conserven el archivo y las opciones elegidas entre pruebas.
        onSubmit={(e) => {
          e.preventDefault();
          const f = (e.currentTarget.elements.namedItem("file") as HTMLInputElement).files?.[0];
          if (f && f.size > MAX_BYTES) return setFileError("El archivo supera el máximo de 4 MB.");
          setFileError(null);
          const fd = new FormData(e.currentTarget);
          startTransition(() => formAction(fd));
        }}
      >
        <Card className="space-y-4 lg:col-span-3">
          <h2 className="font-semibold">1. Tus datos</h2>
          <div>
            <label htmlFor="file" className="block text-sm font-medium text-slate-700">Archivo</label>
            <input id="file" name="file" type="file" accept=".csv,.tsv,.txt,.vcf,.pdf,text/csv,text/plain,text/vcard,application/pdf" className="mt-1 block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-2 file:font-semibold file:text-brand-700 hover:file:bg-brand-100" aria-describedby="file-hint" />
            <p id="file-hint" className="mt-1 text-xs text-slate-500">CSV, TSV, TXT, vCard (.vcf) o PDF. Máximo 4 MB.</p>
          </div>
          <div>
            <label htmlFor="text" className="block text-sm font-medium text-slate-700">…o pega aquí el contenido</label>
            <textarea id="text" name="text" rows={7} className={cx(inputClass, "mt-1 font-mono text-xs")} placeholder={"nombre;email;teléfono\nAna López;ANA@Correo.es ;600 11 22 33"} />
            <p className="mt-1 text-xs text-slate-500">Si subes un archivo, se usa el archivo.</p>
          </div>
          <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
            🔒 Tus datos se procesan en memoria y <strong>no se guardan</strong> en nuestros servidores.
          </p>
        </Card>

        <Card className="space-y-4 lg:col-span-2">
          <h2 className="font-semibold">2. Opciones</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="format" className="block text-sm font-medium text-slate-700">Tipo de entrada</label>
              <select id="format" name="format" className={cx(inputClass, "mt-1")} value={o.format} onChange={(e) => set("format")(e.target.value)}>
                <option value="auto">Detectar</option>
                <option value="csv">Tabla (CSV)</option>
                <option value="vcf">Contactos (vCard)</option>
                <option value="lines">Lista (una por línea)</option>
                <option value="contacts">Extraer emails y teléfonos</option>
              </select>
            </div>
            <div>
              <label htmlFor="delimiter" className="block text-sm font-medium text-slate-700">Separador</label>
              <select id="delimiter" name="delimiter" className={cx(inputClass, "mt-1")} value={o.delimiter} onChange={(e) => set("delimiter")(e.target.value)}>
                <option value="auto">Detectar</option>
                <option value=",">Coma (,)</option>
                <option value=";">Punto y coma (;)</option>
                <option value="tab">Tabulador</option>
                <option value="|">Barra (|)</option>
              </select>
            </div>
          </div>
          <Check name="hasHeader" label="La primera fila son los títulos" checked={o.hasHeader} onChange={set("hasHeader")} />
          <fieldset className="space-y-2 border-t border-slate-100 pt-3">
            <legend className="sr-only">Limpieza</legend>
            <Check name="trim" label="Quitar espacios sobrantes" checked={o.trim} onChange={set("trim")} />
            <Check name="removeEmptyRows" label="Quitar filas vacías" checked={o.removeEmptyRows} onChange={set("removeEmptyRows")} />
            <Check name="normalizeEmails" label="Emails en minúsculas" checked={o.normalizeEmails} onChange={set("normalizeEmails")} />
            <Check name="dropInvalidEmails" label="Quitar filas con email no válido" checked={o.dropInvalidEmails} onChange={set("dropInvalidEmails")} />
            <Check name="normalizePhones" label="Teléfonos con prefijo internacional" hint="Ej.: 600 11 22 33 → +34600112233" checked={o.normalizePhones} onChange={set("normalizePhones")} />
            <Check name="capitalizeNames" label="Nombres en Mayúscula Inicial" checked={o.capitalizeNames} onChange={set("capitalizeNames")} />
          </fieldset>
          <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-3">
            <div>
              <label htmlFor="dedupe" className="block text-sm font-medium text-slate-700">Duplicados</label>
              <select id="dedupe" name="dedupe" className={cx(inputClass, "mt-1")} value={o.dedupe} onChange={(e) => set("dedupe")(e.target.value)}>
                <option value="none">Mantener</option>
                <option value="exact">Quitar idénticos</option>
                <option value="column">Por columna</option>
              </select>
            </div>
            {o.dedupe === "column" ? (
              <div>
                <label htmlFor="dedupeColumn" className="block text-sm font-medium text-slate-700">Columna clave</label>
                {state.headers?.length ? (
                  <select id="dedupeColumn" name="dedupeColumn" className={cx(inputClass, "mt-1")} value={o.dedupeColumn} onChange={(e) => set("dedupeColumn")(e.target.value)}>
                    {state.headers.map((h, i) => (
                      <option key={i} value={i}>{h}</option>
                    ))}
                  </select>
                ) : (
                  <input id="dedupeColumn" name="dedupeColumn" type="number" min={1} className={cx(inputClass, "mt-1")} value={Number(o.dedupeColumn) + 1} onChange={(e) => set("dedupeColumn")(String(Math.max(0, Number(e.target.value) - 1)))} aria-describedby="dc-hint" />
                )}
                {!state.headers?.length && <p id="dc-hint" className="mt-1 text-xs text-slate-500">Nº de columna (1 = primera)</p>}
              </div>
            ) : (
              <div>
                <label htmlFor="outDelimiter" className="block text-sm font-medium text-slate-700">CSV de salida</label>
                <select id="outDelimiter" name="outDelimiter" className={cx(inputClass, "mt-1")} value={o.outDelimiter} onChange={(e) => set("outDelimiter")(e.target.value)}>
                  <option value=";">Para Excel (;)</option>
                  <option value=",">Estándar (,)</option>
                </select>
              </div>
            )}
          </div>
          {o.dedupe === "column" && <input type="hidden" name="outDelimiter" value={o.outDelimiter} />}
          <Button type="submit" className="w-full" disabled={pending} aria-busy={pending}>
            {pending ? (
              <>
                <Spinner /> Limpiando…
              </>
            ) : (
              "Limpiar datos"
            )}
          </Button>
        </Card>
      </form>

      <div aria-live="polite">
        {(fileError || state.error) && <Alert kind="error">{fileError ?? state.error}</Alert>}
        {state.ok && s && state.headers && state.preview && (
          <Card className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="font-semibold">3. Resultado</h2>
                <p className="text-sm text-slate-600">
                  {state.sourceName}: {s.inputRows} filas → <strong>{s.outputRows}</strong> filas limpias.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <DownloadButton filename={`${base}-limpio.csv`} content={"﻿" + (state.csv ?? "")} mime="text/csv" variant="primary">Descargar CSV</DownloadButton>
                {state.vcf && <DownloadButton filename={`${base}.vcf`} content={state.vcf} mime="text/vcard">vCard</DownloadButton>}
                <DownloadButton filename={`${base}.json`} content={state.json ?? ""} mime="application/json">JSON</DownloadButton>
              </div>
            </div>
            <ul className="flex flex-wrap gap-2 text-xs">
              {[
                [s.duplicatesRemoved, "duplicados quitados"],
                [s.emptyRemoved, "filas vacías quitadas"],
                [s.phonesNormalized, "teléfonos normalizados"],
                [s.invalidEmails, "emails no válidos"],
                [s.invalidEmailRowsRemoved, "filas quitadas por email"],
                [s.invalidPhones, "teléfonos no reconocidos"],
              ]
                .filter(([n]) => Number(n) > 0)
                .map(([n, l]) => (
                  <li key={String(l)} className="rounded-full bg-slate-100 px-3 py-1">
                    <strong>{n}</strong> {l}
                  </li>
                ))}
            </ul>
            {state.truncated && <Alert kind="warning">El archivo tenía más de 50.000 filas: solo se han procesado las primeras 50.000.</Alert>}
            <div className="relative overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">Vista previa de los datos limpios</caption>
                <thead className="bg-slate-50">
                  <tr>
                    {state.headers.map((h, i) => (
                      <th key={i} scope="col" className="whitespace-nowrap px-3 py-2 font-semibold">
                        {h}
                        {state.kinds?.[i] && state.kinds[i] !== "other" && (
                          <span className="ml-1 rounded bg-brand-50 px-1.5 py-0.5 text-xs font-normal text-brand-700">{KIND_LABEL[state.kinds[i]]}</span>
                        )}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {state.preview.map((r, i) => (
                    <tr key={i} className="border-t border-slate-100">
                      {r.map((c, j) => (
                        <td key={j} className="max-w-xs truncate px-3 py-1.5" title={c}>{c}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {s.outputRows > state.preview.length && (
              <p className="text-xs text-slate-500">Mostrando las primeras {state.preview.length} filas de {s.outputRows}. Las descargas incluyen todas.</p>
            )}
          </Card>
        )}
      </div>
    </div>
  );
}
