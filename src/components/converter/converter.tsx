"use client";

import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useId, useMemo, useRef, useState, type DragEvent, type ReactNode } from "react";
import {
  ALL_ACCEPT,
  FORMATS,
  acceptFor,
  conversionNote,
  detectSource,
  filterTargets,
  searchConversions,
  type Family,
  type FormatId,
  type Pair,
} from "@/lib/convert/formats";
import type { OutFile } from "@/lib/convert/engine";
import { PdfTools } from "./pdf-tools-panel";

const EASE = [0.22, 1, 0.36, 1] as const;

export const FAMILY_STYLE: Record<Family, { chip: string; dot: string; label: string }> = {
  documento: { chip: "bg-brand-50 text-brand-700 ring-brand-200", dot: "bg-brand-500", label: "Documentos" },
  tabla: { chip: "bg-emerald-50 text-emerald-700 ring-emerald-200", dot: "bg-emerald-500", label: "Tablas y datos" },
  imagen: { chip: "bg-amber-50 text-amber-700 ring-amber-200", dot: "bg-amber-500", label: "Imágenes" },
};

export function FormatBadge({ id, className = "" }: { id: FormatId; className?: string }) {
  const f = FORMATS[id];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-0.5 text-xs font-bold ring-1 ${FAMILY_STYLE[f.family].chip} ${className}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${FAMILY_STYLE[f.family].dot}`} aria-hidden="true" />
      {f.label}
    </span>
  );
}

export function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1).replace(".", ",")} MB`;
}

export function Dropzone({
  accept,
  multiple = false,
  onFiles,
  title,
  hint,
}: {
  accept: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  title: ReactNode;
  hint?: ReactNode;
}) {
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  const [over, setOver] = useState(false);
  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length) onFiles(multiple ? files : files.slice(0, 1));
  };
  return (
    <motion.label
      htmlFor={id}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={onDrop}
      animate={{ scale: over ? 1.015 : 1 }}
      className={`relative flex cursor-pointer flex-col items-center justify-center gap-3 overflow-hidden rounded-3xl border-2 border-dashed px-6 py-12 text-center transition-colors ${
        over ? "border-brand-500 bg-brand-50" : "border-slate-300 bg-white hover:border-brand-400 hover:bg-brand-50/40"
      }`}
    >
      <motion.span
        animate={{ y: over ? -6 : [0, -5, 0] }}
        transition={over ? { duration: 0.2 } : { duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-fuchsia-500 text-white shadow-lg shadow-brand-500/30"
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 16V4m0 0-4 4m4-4 4 4M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
        </svg>
      </motion.span>
      <span className="font-display text-lg font-bold text-slate-900">{title}</span>
      <span className="text-sm text-slate-500">{hint ?? "Arrástralo aquí o pulsa para elegirlo"}</span>
      <input
        ref={input}
        id={id}
        type="file"
        accept={accept}
        multiple={multiple}
        className="sr-only"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          if (files.length) onFiles(files);
          e.target.value = "";
        }}
      />
    </motion.label>
  );
}

type Status = { kind: "idle" } | { kind: "working"; progress: number } | { kind: "done"; file: OutFile; count: number; preview?: string } | { kind: "error"; message: string };

export function Converter() {
  const [tab, setTab] = useState<"convertir" | "pdf" | "formatos">("convertir");
  const [query, setQuery] = useState("");
  const [wanted, setWanted] = useState<Pair | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [source, setSource] = useState<FormatId | null>(null);
  const [target, setTarget] = useState<FormatId | null>(null);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [rejected, setRejected] = useState<string | null>(null);

  const pairs = useMemo(() => searchConversions(query, 30), [query]);
  const targets = useMemo(() => (source ? filterTargets(source, query) : []), [source, query]);

  function pickFile(f: File) {
    setStatus({ kind: "idle" });
    const d = detectSource(f.name, f.type);
    if (!d.ok) {
      setRejected(d.reason);
      return;
    }
    setRejected(null);
    setFile(f);
    setSource(d.format);
    const options = filterTargets(d.format, query);
    const pre = wanted && wanted.from === d.format ? wanted.to : options.length === 1 ? options[0] : null;
    setTarget(pre);
  }

  function reset() {
    setFile(null);
    setSource(null);
    setTarget(null);
    setStatus({ kind: "idle" });
    setRejected(null);
  }

  async function convert() {
    if (!file || !source || !target) return;
    setStatus({ kind: "working", progress: 0 });
    const engine = await import("@/lib/convert/engine");
    try {
      const r = await engine.convertFile(file, source, target, (p) => setStatus({ kind: "working", progress: p }));
      engine.download(r.file);
      setStatus({ kind: "done", file: r.file, count: r.count, preview: r.preview });
    } catch (e) {
      console.error(e);
      setStatus({
        kind: "error",
        message: e instanceof engine.ConvertError ? e.message : "No se ha podido convertir el archivo. Puede que esté dañado o que tu navegador no lo admita.",
      });
    }
  }

  const note = source && target ? conversionNote(source, target) : null;

  return (
    <div className="space-y-6">
      {/* Buscador */}
      <div className="relative">
        <label htmlFor="buscar-conversion" className="sr-only">
          Buscar tipo de archivo o conversión
        </label>
        <svg aria-hidden="true" viewBox="0 0 24 24" className="pointer-events-none absolute left-5 top-1/2 h-6 w-6 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          id="buscar-conversion"
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (tab !== "convertir") setTab("convertir");
          }}
          placeholder="Busca: «pdf a word», «excel», «foto», «libro», «favicon»…"
          autoComplete="off"
          className="w-full rounded-2xl border border-slate-200 bg-white py-4 pl-14 pr-4 text-base shadow-sm outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
        />
      </div>

      {/* Pestañas */}
      <LayoutGroup>
        <div role="tablist" aria-label="Modo" className="flex w-full gap-1 overflow-x-auto rounded-2xl bg-slate-100 p-1 sm:w-fit">
          {([
            ["convertir", "Convertir"],
            ["pdf", "Herramientas PDF"],
            ["formatos", `Formatos (${Object.keys(FORMATS).length})`],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`relative whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${tab === id ? "text-slate-900" : "text-slate-600 hover:text-slate-900"}`}
            >
              {tab === id && <motion.span layoutId="conv-tab" className="absolute inset-0 rounded-xl bg-white shadow-sm" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
              <span className="relative">{label}</span>
            </button>
          ))}
        </div>
      </LayoutGroup>

      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.25, ease: EASE }}
        >
          {tab === "pdf" && <PdfTools />}
          {tab === "formatos" && <FormatsCatalog onPick={(q) => { setQuery(q); setTab("convertir"); }} />}
          {tab === "convertir" && (
            <div className="space-y-6">
              {!file ? (
                <>
                  <Dropzone
                    accept={wanted ? acceptFor(wanted.from) : ALL_ACCEPT}
                    onFiles={(f) => pickFile(f[0])}
                    title={
                      wanted ? (
                        <>
                          Sube tu archivo {FORMATS[wanted.from].label} para pasarlo a {FORMATS[wanted.to].label}
                        </>
                      ) : (
                        "Sube el archivo que quieres convertir"
                      )
                    }
                    hint={wanted ? <button type="button" onClick={(e) => { e.preventDefault(); setWanted(null); }} className="underline">Quitar filtro</button> : "PDF, Word, Excel, CSV, fotos… hasta 60 MB. Se convierte en tu dispositivo."}
                  />
                  {rejected && (
                    <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
                      {rejected}
                    </p>
                  )}
                  <section aria-labelledby="sugerencias">
                    <h2 id="sugerencias" className="mb-3 text-sm font-semibold text-slate-500">
                      {query ? `${pairs.length} conversiones para «${query}»` : "Conversiones más usadas"}
                    </h2>
                    {pairs.length === 0 ? (
                      <p className="rounded-xl bg-white p-4 text-sm text-slate-600 ring-1 ring-slate-200">
                        No encontramos «{query}». Prueba con «pdf», «word», «excel», «imagen» o mira la pestaña Formatos.
                      </p>
                    ) : (
                      <motion.ul layout className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                        <AnimatePresence initial={false}>
                          {pairs.map((p, i) => {
                            const active = wanted?.from === p.from && wanted?.to === p.to;
                            return (
                              <motion.li
                                key={`${p.from}-${p.to}`}
                                layout
                                initial={{ opacity: 0, scale: 0.96 }}
                                animate={{ opacity: 1, scale: 1, transition: { delay: Math.min(i, 12) * 0.02 } }}
                                exit={{ opacity: 0, scale: 0.96 }}
                              >
                                <button
                                  type="button"
                                  aria-pressed={active}
                                  onClick={() => setWanted(active ? null : p)}
                                  className={`group flex w-full items-center gap-2 rounded-2xl border bg-white px-3 py-3 text-left text-sm transition-all hover:-translate-y-0.5 hover:shadow-md ${
                                    active ? "border-brand-400 ring-2 ring-brand-200" : "border-slate-200"
                                  }`}
                                >
                                  <FormatBadge id={p.from} />
                                  <span className="text-slate-400 transition-transform group-hover:translate-x-0.5" aria-hidden="true">→</span>
                                  <FormatBadge id={p.to} />
                                  <span className="sr-only">
                                    {FORMATS[p.from].label} a {FORMATS[p.to].label}
                                  </span>
                                </button>
                              </motion.li>
                            );
                          })}
                        </AnimatePresence>
                      </motion.ul>
                    )}
                  </section>
                </>
              ) : (
                <motion.div layout className="space-y-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-slate-100 font-display text-xs font-bold uppercase text-slate-600">
                      {FORMATS[source!].ext[0]}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-slate-900">{file.name}</p>
                      <p className="text-xs text-slate-500">
                        {FORMATS[source!].label} · {formatSize(file.size)}
                      </p>
                    </div>
                    <button type="button" onClick={reset} className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100">
                      Cambiar archivo
                    </button>
                  </div>

                  <fieldset>
                    <legend className="mb-2 text-sm font-semibold text-slate-700">¿A qué formato lo quieres?</legend>
                    <div className="flex flex-wrap gap-2">
                      {targets.map((t) => (
                        <button
                          key={t}
                          type="button"
                          aria-pressed={target === t}
                          onClick={() => {
                            setTarget(t);
                            setStatus({ kind: "idle" });
                          }}
                          className={`relative rounded-xl px-3.5 py-2 text-sm font-semibold ring-1 transition-colors ${
                            target === t ? "text-white ring-brand-600" : "bg-white text-slate-700 ring-slate-200 hover:bg-slate-50"
                          }`}
                        >
                          {target === t && <motion.span layoutId="target-pill" className="absolute inset-0 rounded-xl bg-brand-600" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                          <span className="relative">{FORMATS[t].label}</span>
                        </button>
                      ))}
                    </div>
                  </fieldset>

                  <AnimatePresence>
                    {note && (
                      <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden text-sm text-slate-500">
                        {note}
                      </motion.p>
                    )}
                  </AnimatePresence>

                  <button
                    type="button"
                    onClick={convert}
                    disabled={!target || status.kind === "working"}
                    className="relative w-full overflow-hidden rounded-2xl bg-brand-600 px-6 py-3.5 font-semibold text-white transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                  >
                    {status.kind === "working" && (
                      <motion.span
                        aria-hidden="true"
                        className="absolute inset-y-0 left-0 bg-white/25"
                        initial={{ width: "8%" }}
                        animate={{ width: status.progress > 0 ? `${Math.max(8, status.progress * 100)}%` : ["8%", "70%", "85%"] }}
                        transition={status.progress > 0 ? { duration: 0.3 } : { duration: 6, ease: "easeOut" }}
                      />
                    )}
                    <span className="relative">
                      {status.kind === "working" ? "Convirtiendo…" : target ? `Convertir a ${FORMATS[target].label}` : "Elige un formato"}
                    </span>
                  </button>

                  <div aria-live="polite">
                    <AnimatePresence mode="wait">
                      {status.kind === "done" && (
                        <motion.div
                          key="ok"
                          initial={{ opacity: 0, y: 12, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0 }}
                          className="rounded-2xl bg-emerald-50 p-4 ring-1 ring-emerald-200"
                        >
                          <div className="flex flex-wrap items-center gap-3">
                            <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 18, delay: 0.1 }} className="grid h-9 w-9 place-items-center rounded-full bg-emerald-500 text-white" aria-hidden="true">
                              ✓
                            </motion.span>
                            <div className="min-w-0 flex-1">
                              <p className="font-semibold text-emerald-900">¡Listo! Se ha descargado {status.count > 1 ? `un .zip con ${status.count} archivos` : "tu archivo"}.</p>
                              <p className="truncate text-sm text-emerald-800">{status.file.name} · {formatSize(status.file.bytes.length)}</p>
                            </div>
                            <button type="button" onClick={async () => (await import("@/lib/convert/engine")).download(status.file)} className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-emerald-800 ring-1 ring-emerald-300 hover:bg-emerald-100">
                              Descargar otra vez
                            </button>
                          </div>
                          {status.preview && (
                            <details className="mt-3 text-sm text-emerald-900">
                              <summary className="cursor-pointer font-medium">Ver lo que se ha leído del archivo</summary>
                              <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap rounded-xl bg-white/70 p-3 font-sans text-xs text-slate-700">{status.preview}</pre>
                            </details>
                          )}
                        </motion.div>
                      )}
                      {status.kind === "error" && (
                        <motion.p key="err" role="alert" initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: [0, -6, 6, -3, 0] }} className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
                          {status.message}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              )}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function FormatsCatalog({ onPick }: { onPick: (query: string) => void }) {
  const families: Family[] = ["documento", "tabla", "imagen"];
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      {families.map((fam, fi) => (
        <motion.section
          key={fam}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: fi * 0.08, ease: EASE, duration: 0.5 }}
          className="rounded-3xl border border-slate-200 bg-white p-5"
          aria-labelledby={`fam-${fam}`}
        >
          <h2 id={`fam-${fam}`} className="font-display text-lg font-bold text-slate-900">
            {FAMILY_STYLE[fam].label}
          </h2>
          <ul className="mt-3 space-y-1.5">
            {Object.values(FORMATS)
              .filter((f) => f.family === fam)
              .map((f) => (
                <li key={f.id}>
                  <button type="button" onClick={() => onPick(f.label.toLowerCase())} className="flex w-full items-center justify-between gap-2 rounded-xl px-2 py-1.5 text-left text-sm hover:bg-slate-50">
                    <span className="flex items-center gap-2">
                      <FormatBadge id={f.id} />
                      <span className="text-xs text-slate-400">.{f.ext[0]}</span>
                    </span>
                    <span className="flex gap-1 text-[11px] font-semibold">
                      {!f.writeOnly && <span className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-600">lee</span>}
                      {!f.readOnly && <span className="rounded bg-brand-50 px-1.5 py-0.5 text-brand-700">crea</span>}
                    </span>
                  </button>
                </li>
              ))}
          </ul>
        </motion.section>
      ))}
    </div>
  );
}
