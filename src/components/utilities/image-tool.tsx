"use client";

/* eslint-disable @next/next/no-img-element -- miniaturas locales (blob:) */
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { Dropzone, formatSize } from "../converter/converter";
import { cx } from "../ui";
import { Panel, PrivacyNote, Range, saveBlob, Segmented } from "./shared";

type Out = "jpg" | "webp" | "png";
type Item = { id: number; file: File; thumb: string; w: number; h: number; out?: Blob; outName?: string; error?: string };
const MIME: Record<Out, string> = { jpg: "image/jpeg", webp: "image/webp", png: "image/png" };
const SIZES = [
  { id: "0", label: "Original" },
  { id: "2560", label: "2560 px" },
  { id: "1920", label: "1920 px" },
  { id: "1280", label: "1280 px" },
  { id: "800", label: "800 px" },
] as const;
let seq = 1;

async function decode(file: File) {
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.src = url;
  try {
    await img.decode();
  } catch {
    URL.revokeObjectURL(url);
    throw new Error("Tu navegador no puede abrir este formato (prueba a convertirlo antes a JPG).");
  }
  return { img, url };
}

async function process(item: Item, fmt: Out, quality: number, maxSide: number): Promise<{ blob: Blob; name: string }> {
  const { img, url } = await decode(item.file);
  try {
    const scale = maxSide ? Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight)) : 1;
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext("2d")!;
    if (fmt === "jpg") {
      ctx.fillStyle = "#ffffff"; // JPG no tiene transparencia
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, MIME[fmt], fmt === "png" ? undefined : quality / 100));
    if (!blob) throw new Error("No se pudo crear la imagen.");
    const base = item.file.name.replace(/\.[^.]+$/, "") || "imagen";
    return { blob, name: `${base}.${fmt}` };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function ImageTool() {
  const [items, setItems] = useState<Item[]>([]);
  const [fmt, setFmt] = useState<Out>("webp");
  const [quality, setQuality] = useState(80);
  const [size, setSize] = useState<(typeof SIZES)[number]["id"]>("1920");
  const [busy, setBusy] = useState(false);

  useEffect(() => () => items.forEach((i) => URL.revokeObjectURL(i.thumb)), [items]);

  async function add(files: File[]) {
    const fresh: Item[] = [];
    for (const file of files.slice(0, 50)) {
      if (!file.type.startsWith("image/")) continue;
      try {
        const { img, url } = await decode(file);
        fresh.push({ id: seq++, file, thumb: url, w: img.naturalWidth, h: img.naturalHeight });
      } catch (e) {
        fresh.push({ id: seq++, file, thumb: "", w: 0, h: 0, error: e instanceof Error ? e.message : "No se pudo abrir." });
      }
    }
    setItems((old) => [...old, ...fresh].slice(0, 50));
  }

  async function run() {
    setBusy(true);
    const next: Item[] = [];
    for (const it of items) {
      if (it.error && !it.w) {
        next.push(it);
        continue;
      }
      try {
        const { blob, name } = await process(it, fmt, quality, Number(size));
        next.push({ ...it, out: blob, outName: name, error: undefined });
      } catch (e) {
        next.push({ ...it, error: e instanceof Error ? e.message : "Error" });
      }
      setItems([...next, ...items.slice(next.length)]);
    }
    setBusy(false);
  }

  async function downloadAll() {
    const done = items.filter((i) => i.out);
    if (done.length === 1) return saveBlob(done[0].out!, done[0].outName!);
    const { zipSync } = await import("fflate");
    const files: Record<string, Uint8Array> = {};
    for (const i of done) {
      let n = i.outName!;
      for (let k = 2; files[n]; k++) n = i.outName!.replace(/(\.\w+)$/, `-${k}$1`);
      files[n] = new Uint8Array(await i.out!.arrayBuffer());
    }
    saveBlob(new Blob([zipSync(files, { level: 0 }) as BlobPart], { type: "application/zip" }), "imagenes.zip");
  }

  const before = items.reduce((s, i) => s + (i.out ? i.file.size : 0), 0);
  const after = items.reduce((s, i) => s + (i.out?.size ?? 0), 0);
  const saved = before ? Math.round((1 - after / before) * 100) : 0;

  return (
    <div className="space-y-5">
      <Dropzone accept="image/*" multiple onFiles={add} title="Arrastra tus fotos o imágenes" hint="Hasta 50 a la vez · JPG, PNG, WEBP, GIF, AVIF, BMP…" />
      {items.length > 0 && (
        <div className="grid gap-5 lg:grid-cols-[1fr_20rem]">
          <Panel title={`${items.length} imagen${items.length === 1 ? "" : "es"}`}>
            <ul className="space-y-2">
              <AnimatePresence initial={false}>
                {items.map((i) => (
                  <motion.li key={i.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }} className="flex items-center gap-3 rounded-xl bg-slate-50 p-2">
                    {i.thumb ? <img src={i.thumb} alt="" className="h-12 w-12 rounded-lg object-cover" /> : <span className="grid h-12 w-12 place-items-center rounded-lg bg-slate-200 text-xs">?</span>}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{i.file.name}</p>
                      <p className="text-xs text-slate-500">
                        {i.w ? `${i.w}×${i.h} · ` : ""}{formatSize(i.file.size)}
                        {i.out && (
                          <>
                            {" → "}
                            <b className={i.out.size < i.file.size ? "text-emerald-700" : "text-amber-700"}>{formatSize(i.out.size)}</b>
                            {i.out.size < i.file.size && <span className="text-emerald-700"> (−{Math.round((1 - i.out.size / i.file.size) * 100)} %)</span>}
                          </>
                        )}
                      </p>
                      {i.error && <p role="alert" className="text-xs text-red-600">{i.error}</p>}
                    </div>
                    {i.out && (
                      <button type="button" onClick={() => saveBlob(i.out!, i.outName!)} className="rounded-lg px-2 py-1 text-xs font-semibold text-brand-700 hover:bg-brand-50">Descargar</button>
                    )}
                    <button type="button" aria-label={`Quitar ${i.file.name}`} onClick={() => setItems((all) => all.filter((x) => x.id !== i.id))} className="rounded-lg px-2 py-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700">✕</button>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </Panel>
          <Panel title="Ajustes" className="space-y-5 self-start">
            <div>
              <p className="mb-2 text-sm font-medium text-slate-700">Formato</p>
              <Segmented id="img-fmt" label="Formato de salida" value={fmt} onChange={setFmt} options={[{ id: "webp", label: "WEBP" }, { id: "jpg", label: "JPG" }, { id: "png", label: "PNG" }]} />
              <p className="mt-1 text-xs text-slate-500">{fmt === "webp" ? "El más ligero, ideal para webs." : fmt === "jpg" ? "Compatible con todo." : "Sin pérdida y con transparencia (pesa más)."}</p>
            </div>
            {fmt !== "png" && <Range id="img-q" label="Calidad" value={quality} min={40} max={100} onChange={setQuality} format={(v) => `${v} %`} />}
            <div>
              <p className="mb-2 text-sm font-medium text-slate-700">Tamaño máximo</p>
              <Segmented id="img-size" label="Tamaño máximo" value={size} onChange={setSize} options={SIZES} />
            </div>
            <button type="button" onClick={run} disabled={busy} className={cx("w-full rounded-xl bg-brand-600 px-4 py-3 font-semibold text-white hover:bg-brand-700 disabled:opacity-60")}>
              {busy ? "Procesando…" : "Optimizar imágenes"}
            </button>
            {after > 0 && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl bg-emerald-50 p-3 text-sm" aria-live="polite">
                <p className="font-semibold text-emerald-800">{saved > 0 ? `Has ahorrado un ${saved} %` : "Listo"}</p>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-emerald-100">
                  <motion.div className="h-full rounded-full bg-emerald-500" initial={{ width: "100%" }} animate={{ width: `${Math.max(3, 100 - saved)}%` }} transition={{ duration: 0.8 }} />
                </div>
                <p className="mt-1 text-xs text-emerald-800">{formatSize(before)} → {formatSize(after)}</p>
                <button type="button" onClick={downloadAll} className="mt-3 w-full rounded-lg bg-emerald-600 px-3 py-2 font-semibold text-white hover:bg-emerald-700">
                  {items.filter((i) => i.out).length > 1 ? "Descargar todas (ZIP)" : "Descargar"}
                </button>
              </motion.div>
            )}
            <PrivacyNote>Se eliminan los datos ocultos de las fotos (como la ubicación GPS). Todo ocurre en tu dispositivo.</PrivacyNote>
          </Panel>
        </div>
      )}
    </div>
  );
}
