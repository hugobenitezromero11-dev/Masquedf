"use client";

import { AnimatePresence, Reorder, motion } from "motion/react";
import { useState } from "react";
import { Dropzone, formatSize } from "./converter";

type Tool = "unir" | "extraer" | "quitar" | "girar" | "imagenes";

const TOOLS: { id: Tool; title: string; text: string; icon: string }[] = [
  { id: "unir", title: "Unir PDF", text: "Junta varios PDF en uno, en el orden que quieras.", icon: "⧉" },
  { id: "extraer", title: "Extraer páginas", text: "Crea un PDF nuevo solo con las páginas que elijas.", icon: "✂" },
  { id: "quitar", title: "Quitar páginas", text: "Borra páginas que sobran de un PDF.", icon: "⌫" },
  { id: "girar", title: "Girar páginas", text: "Endereza páginas escaneadas del revés o de lado.", icon: "↻" },
  { id: "imagenes", title: "Fotos a PDF", text: "Convierte varias fotos o capturas en un solo PDF.", icon: "▤" },
];

const IMAGE_ACCEPT = ".jpg,.jpeg,.png,.webp,.gif,.bmp,.svg,.avif,.heic,.heif";

type Item = { id: string; file: File };

export function PdfTools() {
  const [tool, setTool] = useState<Tool>("unir");
  const [items, setItems] = useState<Item[]>([]);
  const [pages, setPages] = useState("");
  const [angle, setAngle] = useState<90 | 180 | 270>(90);
  const [layout, setLayout] = useState<"a4" | "original">("a4");
  const [state, setState] = useState<{ kind: "idle" | "working" } | { kind: "done"; name: string } | { kind: "error"; message: string }>({ kind: "idle" });
  const [total, setTotal] = useState<number | null>(null);

  const multi = tool === "unir" || tool === "imagenes";
  const accept = tool === "imagenes" ? IMAGE_ACCEPT : ".pdf";

  function choose(t: Tool) {
    setTool(t);
    setItems([]);
    setPages("");
    setTotal(null);
    setState({ kind: "idle" });
  }

  async function add(files: File[]) {
    setState({ kind: "idle" });
    const list = files.map((file) => ({ id: `${file.name}-${file.size}-${Math.random()}`, file }));
    const next = multi ? [...items, ...list] : list.slice(0, 1);
    setItems(next);
    if (!multi && next[0]) {
      try {
        const { pageCount } = await import("@/lib/convert/pdf-tools");
        setTotal(await pageCount(new Uint8Array(await next[0].file.arrayBuffer())));
      } catch (e) {
        setTotal(null);
        setState({ kind: "error", message: (e as Error).message });
      }
    }
  }

  async function run() {
    setState({ kind: "working" });
    const tools = await import("@/lib/convert/pdf-tools");
    const engine = await import("@/lib/convert/engine");
    try {
      const bytesOf = async (f: File) => new Uint8Array(await f.arrayBuffer());
      const base = (items[0]?.file.name ?? "documento").replace(/\.[^.]+$/, "");
      let out: Uint8Array;
      let name: string;
      if (tool === "unir") {
        out = await tools.mergePdfs(await Promise.all(items.map(async (i) => ({ name: i.file.name, bytes: await bytesOf(i.file) }))));
        name = `${base}-unido.pdf`;
      } else if (tool === "imagenes") {
        const imgs = [];
        for (const i of items) imgs.push(await engine.imageForPdf(i.file));
        out = await tools.imagesToPdf(imgs, layout);
        name = items.length > 1 ? "fotos.pdf" : `${base}.pdf`;
      } else {
        const bytes = await bytesOf(items[0].file);
        if (tool === "extraer") out = await tools.extractPages(bytes, pages);
        else if (tool === "quitar") out = await tools.removePages(bytes, pages);
        else out = await tools.rotatePages(bytes, angle, pages);
        name = `${base}-${tool === "extraer" ? "paginas" : tool === "quitar" ? "recortado" : "girado"}.pdf`;
      }
      engine.download({ name, bytes: out, mime: "application/pdf" });
      setState({ kind: "done", name });
    } catch (e) {
      console.error(e);
      setState({ kind: "error", message: e instanceof tools.ConvertError ? e.message : "No se ha podido completar. Revisa que los archivos no estén dañados." });
    }
  }

  const ready =
    items.length > 0 &&
    (tool === "unir" ? items.length >= 2 : true) &&
    ((tool !== "extraer" && tool !== "quitar") || pages.trim().length > 0);

  return (
    <div className="grid gap-6 lg:grid-cols-[16rem_1fr]">
      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1" aria-label="Herramientas PDF">
        {TOOLS.map((t) => (
          <li key={t.id}>
            <button
              type="button"
              aria-pressed={tool === t.id}
              onClick={() => choose(t.id)}
              className={`relative flex w-full items-start gap-3 rounded-2xl border p-3 text-left transition-all ${tool === t.id ? "border-brand-300 bg-brand-50 shadow-sm" : "border-slate-200 bg-white hover:-translate-y-0.5 hover:shadow-sm"}`}
            >
              <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl text-lg ${tool === t.id ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-600"}`} aria-hidden="true">
                {t.icon}
              </span>
              <span>
                <span className="block text-sm font-semibold text-slate-900">{t.title}</span>
                <span className="block text-xs text-slate-500">{t.text}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <motion.div key={tool} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
        <Dropzone
          accept={accept}
          multiple={multi}
          onFiles={add}
          title={tool === "imagenes" ? "Añade tus fotos" : multi ? "Añade los PDF que quieres unir" : "Sube tu PDF"}
          hint={multi ? "Puedes añadir varios y ordenarlos arrastrando" : undefined}
        />

        {items.length > 0 && (
          <Reorder.Group axis="y" values={items} onReorder={setItems} className="space-y-2">
            <AnimatePresence initial={false}>
              {items.map((it, idx) => (
                <Reorder.Item
                  key={it.id}
                  value={it}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className={`flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-3 py-2.5 text-sm ${multi ? "cursor-grab active:cursor-grabbing" : ""}`}
                >
                  {multi && <span className="grid h-7 w-7 place-items-center rounded-lg bg-slate-100 text-xs font-bold text-slate-600">{idx + 1}</span>}
                  <span className="min-w-0 flex-1 truncate font-medium text-slate-800">{it.file.name}</span>
                  <span className="text-xs text-slate-500">{formatSize(it.file.size)}{!multi && total ? ` · ${total} págs.` : ""}</span>
                  {multi && (
                    <span className="flex gap-1">
                      <button type="button" aria-label={`Subir ${it.file.name}`} disabled={idx === 0} onClick={() => setItems((l) => { const c = [...l]; [c[idx - 1], c[idx]] = [c[idx], c[idx - 1]]; return c; })} className="rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100 disabled:opacity-30">↑</button>
                      <button type="button" aria-label={`Bajar ${it.file.name}`} disabled={idx === items.length - 1} onClick={() => setItems((l) => { const c = [...l]; [c[idx + 1], c[idx]] = [c[idx], c[idx + 1]]; return c; })} className="rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100 disabled:opacity-30">↓</button>
                    </span>
                  )}
                  <button type="button" aria-label={`Quitar ${it.file.name}`} onClick={() => setItems((l) => l.filter((x) => x.id !== it.id))} className="rounded-lg px-2 py-1 text-slate-400 hover:bg-red-50 hover:text-red-600">✕</button>
                </Reorder.Item>
              ))}
            </AnimatePresence>
          </Reorder.Group>
        )}

        {(tool === "extraer" || tool === "quitar" || tool === "girar") && items.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="font-medium text-slate-700">{tool === "girar" ? "Páginas (vacío = todas)" : "Páginas"}</span>
              <input value={pages} onChange={(e) => setPages(e.target.value)} placeholder="Ej.: 1-3, 5, 8-" className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2" />
            </label>
            {tool === "girar" && (
              <label className="block text-sm">
                <span className="font-medium text-slate-700">Girar</span>
                <select value={angle} onChange={(e) => setAngle(Number(e.target.value) as 90)} className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2">
                  <option value={90}>90° a la derecha</option>
                  <option value={180}>180° (del revés)</option>
                  <option value={270}>90° a la izquierda</option>
                </select>
              </label>
            )}
          </div>
        )}
        {tool === "imagenes" && items.length > 0 && (
          <fieldset className="flex flex-wrap gap-4 text-sm">
            <legend className="mb-1 font-medium text-slate-700">Tamaño de página</legend>
            <label className="flex items-center gap-2"><input type="radio" checked={layout === "a4"} onChange={() => setLayout("a4")} /> A4 (para imprimir)</label>
            <label className="flex items-center gap-2"><input type="radio" checked={layout === "original"} onChange={() => setLayout("original")} /> Tamaño de cada foto</label>
          </fieldset>
        )}

        <button type="button" disabled={!ready || state.kind === "working"} onClick={run} className="w-full rounded-2xl bg-brand-600 px-6 py-3.5 font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto">
          {state.kind === "working" ? "Procesando…" : TOOLS.find((t) => t.id === tool)!.title}
        </button>
        {tool === "unir" && items.length === 1 && <p className="text-sm text-slate-500">Añade al menos otro PDF.</p>}

        <div aria-live="polite">
          {state.kind === "done" && (
            <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 ring-1 ring-emerald-200">
              ✓ Listo: se ha descargado «{state.name}».
            </motion.p>
          )}
          {state.kind === "error" && (
            <motion.p role="alert" initial={{ opacity: 0 }} animate={{ opacity: 1, x: [0, -6, 6, 0] }} className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
              {state.message}
            </motion.p>
          )}
        </div>
      </motion.div>
    </div>
  );
}
