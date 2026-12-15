/** Herramientas de PDF con pdf-lib: unir, extraer/quitar páginas, girar e imágenes → PDF. */
import { PDFDocument, degrees } from "pdf-lib";
import { ConvertError } from "./table";

export { ConvertError };

async function load(bytes: Uint8Array, name = "el PDF") {
  try {
    return await PDFDocument.load(bytes, { ignoreEncryption: false, updateMetadata: false });
  } catch (e) {
    const msg = String((e as Error)?.message ?? e);
    if (/encrypt/i.test(msg)) throw new ConvertError(`${name} está protegido con contraseña. Quítale la protección y vuelve a intentarlo.`);
    throw new ConvertError(`No se puede leer ${name}: no parece un PDF válido.`);
  }
}

/**
 * «1-3, 5, 8-» → [0,1,2,4,7,8,…] (índices desde 0, sin repetir, en orden escrito).
 * Lanza un error claro si el texto no es válido.
 */
export function parseRanges(input: string, total: number): number[] {
  const text = input.replace(/\s+/g, "");
  if (!text) throw new ConvertError("Escribe qué páginas quieres, por ejemplo 1-3, 5.");
  const out: number[] = [];
  for (const part of text.split(/[,;]/)) {
    if (!part) continue;
    const m = part.match(/^(\d+)?(?:(-)(\d+)?)?$/);
    if (!m || (!m[1] && !m[3])) throw new ConvertError(`«${part}» no es un rango válido. Usa por ejemplo 1-3, 5.`);
    const a = m[1] ? Number(m[1]) : 1;
    const b = m[2] ? (m[3] ? Number(m[3]) : total) : a;
    if (a < 1 || b < 1 || a > total || b > total)
      throw new ConvertError(`El documento tiene ${total} página${total === 1 ? "" : "s"}; «${part}» se sale.`);
    const step = a <= b ? 1 : -1;
    for (let p = a; step > 0 ? p <= b : p >= b; p += step) if (!out.includes(p - 1)) out.push(p - 1);
  }
  if (!out.length) throw new ConvertError("No has indicado ninguna página.");
  return out;
}

export async function pageCount(bytes: Uint8Array): Promise<number> {
  return (await load(bytes)).getPageCount();
}

export async function mergePdfs(files: { name: string; bytes: Uint8Array }[]): Promise<Uint8Array> {
  if (files.length < 2) throw new ConvertError("Elige al menos dos PDF para unirlos.");
  const out = await PDFDocument.create();
  for (const f of files) {
    const src = await load(f.bytes, `«${f.name}»`);
    const pages = await out.copyPages(src, src.getPageIndices());
    pages.forEach((p) => out.addPage(p));
  }
  out.setProducer("Masquedf");
  return out.save();
}

/** Nuevo PDF solo con esas páginas (en ese orden). */
export async function extractPages(bytes: Uint8Array, ranges: string): Promise<Uint8Array> {
  const src = await load(bytes);
  const idx = parseRanges(ranges, src.getPageCount());
  const out = await PDFDocument.create();
  (await out.copyPages(src, idx)).forEach((p) => out.addPage(p));
  return out.save();
}

/** PDF sin esas páginas. */
export async function removePages(bytes: Uint8Array, ranges: string): Promise<Uint8Array> {
  const src = await load(bytes);
  const total = src.getPageCount();
  const drop = new Set(parseRanges(ranges, total));
  const keep = src.getPageIndices().filter((i) => !drop.has(i));
  if (!keep.length) throw new ConvertError("No puedes quitar todas las páginas.");
  const out = await PDFDocument.create();
  (await out.copyPages(src, keep)).forEach((p) => out.addPage(p));
  return out.save();
}

/** Gira las páginas indicadas (o todas) 90, 180 o 270 grados. */
export async function rotatePages(bytes: Uint8Array, angle: 90 | 180 | 270, ranges = ""): Promise<Uint8Array> {
  const doc = await load(bytes);
  const idx = ranges.trim() ? parseRanges(ranges, doc.getPageCount()) : doc.getPageIndices();
  for (const i of idx) {
    const p = doc.getPage(i);
    p.setRotation(degrees((p.getRotation().angle + angle) % 360));
  }
  return doc.save();
}

/**
 * Imágenes (ya en PNG o JPG) → un PDF. «a4» encaja cada imagen en un A4 con
 * márgenes (orientación según la foto); «original» usa el tamaño de la imagen.
 */
export async function imagesToPdf(
  images: { bytes: Uint8Array; type: "png" | "jpg"; width: number; height: number }[],
  layout: "a4" | "original" = "a4",
): Promise<Uint8Array> {
  if (!images.length) throw new ConvertError("Elige al menos una imagen.");
  const doc = await PDFDocument.create();
  doc.setProducer("Masquedf");
  for (const img of images) {
    const embedded = img.type === "png" ? await doc.embedPng(img.bytes) : await doc.embedJpg(img.bytes);
    if (layout === "original") {
      const w = img.width * 0.75;
      const h = img.height * 0.75;
      doc.addPage([w, h]).drawImage(embedded, { x: 0, y: 0, width: w, height: h });
      continue;
    }
    const landscape = img.width > img.height;
    const [pw, ph] = landscape ? [841.89, 595.28] : [595.28, 841.89];
    const m = 28;
    const scale = Math.min((pw - 2 * m) / img.width, (ph - 2 * m) / img.height, 1.5);
    const w = img.width * scale;
    const h = img.height * scale;
    doc.addPage([pw, ph]).drawImage(embedded, { x: (pw - w) / 2, y: (ph - h) / 2, width: w, height: h });
  }
  return doc.save();
}
