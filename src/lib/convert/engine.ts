/**
 * Conversión en el navegador del usuario: los archivos nunca salen de su
 * dispositivo. Las librerías pesadas se cargan solo cuando hacen falta.
 */
import { strToU8, zipSync } from "fflate";
import {
  blocksToHtmlBody,
  blocksToText,
  elementToBlocks,
  firstTitle,
  htmlDocument,
  pdfPagesToBlocks,
  textToBlocks,
  type Block,
} from "./blocks";
import { FORMATS, outputName, type FormatId } from "./formats";
import {
  ConvertError,
  cellText,
  checkSize,
  readDelimited,
  readJson,
  readVcf,
  tidy,
  writeAlignedText,
  writeDelimited,
  writeHtml,
  writeJson,
  writeMarkdown,
  writeVcf,
  type Sheet,
} from "./table";

export { ConvertError };

export const MAX_BYTES = 60 * 1024 * 1024;

export type OutFile = { name: string; bytes: Uint8Array; mime: string };
export type Result = { file: OutFile; count: number; preview?: string };

type Doc = { blocks: Block[]; html?: string; title: string };

const baseName = (n: string) => n.replace(/\.[^.]+$/, "") || "documento";

export async function decodeText(file: Blob): Promise<string> {
  const buf = new Uint8Array(await file.arrayBuffer());
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(buf);
  } catch {
    return new TextDecoder("windows-1252").decode(buf);
  }
}

const parseXml = (xml: string) => new DOMParser().parseFromString(xml, "application/xml");

function parseHtml(html: string): Element {
  return new DOMParser().parseFromString(html, "text/html").body;
}

// ── Lectores ────────────────────────────────────────────────────────────────

async function pdfProxy(bytes: Uint8Array) {
  const { getDocumentProxy } = await import("unpdf");
  try {
    return await getDocumentProxy(bytes.slice());
  } catch (e) {
    if (/password/i.test(String((e as Error)?.message ?? e))) throw new ConvertError("El PDF está protegido con contraseña.");
    throw new ConvertError("No se puede leer el PDF: puede estar dañado.");
  }
}

async function readDocument(file: File, fmt: FormatId): Promise<Doc> {
  const title = baseName(file.name);
  if (fmt === "pdf") {
    const { extractText } = await import("unpdf");
    const pdf = await pdfProxy(new Uint8Array(await file.arrayBuffer()));
    const { text } = await extractText(pdf, { mergePages: false });
    const blocks = pdfPagesToBlocks(text);
    if (!blocks.some((b) => b.t !== "pagebreak"))
      throw new ConvertError("Este PDF no tiene texto (parece una foto o un escaneo). Puedes convertirlo a JPG o PNG.");
    return { blocks, title };
  }
  if (fmt === "docx") {
    const mammoth = (await import("mammoth")).default;
    let html: string;
    try {
      ({ value: html } = await mammoth.convertToHtml({ arrayBuffer: await file.arrayBuffer() }));
    } catch {
      throw new ConvertError("No se puede leer el Word: puede estar dañado o protegido.");
    }
    return { blocks: elementToBlocks(parseHtml(html)), html, title };
  }
  if (fmt === "odt") {
    const { readOdt } = await import("./odf");
    return { blocks: readOdt(new Uint8Array(await file.arrayBuffer()), parseXml), title };
  }
  const text = await decodeText(file);
  if (fmt === "rtf") {
    const { rtfToText } = await import("./extra-formats");
    return { blocks: textToBlocks(rtfToText(text)), title };
  }
  if (fmt === "md") {
    const { marked } = await import("marked");
    const html = await marked.parse(text, { gfm: true, breaks: false });
    return { blocks: elementToBlocks(parseHtml(html)), html, title };
  }
  if (fmt === "html") {
    const doc = new DOMParser().parseFromString(text, "text/html");
    doc.querySelectorAll("script,style,noscript,iframe,object,embed").forEach((n) => n.remove());
    return { blocks: elementToBlocks(doc.body), html: doc.body.innerHTML, title: doc.title.trim() || title };
  }
  return { blocks: textToBlocks(text), title };
}

async function readTable(file: File, fmt: FormatId): Promise<Sheet[]> {
  let sheets: Sheet[];
  if (fmt === "xlsx") {
    const readXlsxFile = (await import("read-excel-file/browser")).default;
    let raw: { sheet: string; data: unknown[][] }[];
    try {
      raw = (await readXlsxFile(file)) as { sheet: string; data: unknown[][] }[];
    } catch {
      throw new ConvertError("No se puede leer el Excel: puede estar dañado, protegido o ser un .xls antiguo.");
    }
    sheets = raw.map((s) => ({ name: s.sheet, rows: tidy(s.data.map((r) => r.map(cellText))) }));
    const withData = sheets.filter((s) => s.rows.length);
    sheets = withData.length ? withData : sheets.slice(0, 1);
  } else if (fmt === "ods") {
    const { readOds } = await import("./odf");
    sheets = readOds(new Uint8Array(await file.arrayBuffer()), parseXml);
    const withData = sheets.filter((s) => s.rows.length);
    sheets = withData.length ? withData : sheets.slice(0, 1);
  } else if (fmt === "pdf") {
    const { extractText } = await import("unpdf");
    const { textToTableRows } = await import("./extra-formats");
    const pdf = await pdfProxy(new Uint8Array(await file.arrayBuffer()));
    const { text } = await extractText(pdf, { mergePages: false });
    sheets = [{ name: "PDF", rows: textToTableRows(text) }];
    if (!sheets[0].rows.length) throw new ConvertError("Este PDF no tiene texto (parece un escaneo).");
  } else {
    const text = await decodeText(file);
    if (fmt === "xml") {
      const { readXmlTable } = await import("./extra-formats");
      sheets = readXmlTable(parseXml(text));
    } else if (fmt === "json") sheets = readJson(text);
    else if (fmt === "vcf") sheets = readVcf(text);
    else sheets = readDelimited(text, fmt === "tsv" ? "\t" : undefined);
  }
  checkSize(sheets);
  if (!sheets.some((s) => s.rows.length)) throw new ConvertError("El archivo no tiene datos.");
  // Una sola hoja sin nombre propio: usamos el nombre del archivo (tabla SQL, XML…).
  if (sheets.length === 1 && /^(Hoja1|PDF)$/.test(sheets[0].name)) sheets[0] = { ...sheets[0], name: baseName(file.name).slice(0, 31) };
  return sheets;
}

/** Abre una imagen (incluidas HEIC en Safari y SVG) en un canvas. */
async function loadImage(file: File): Promise<HTMLCanvasElement> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    try {
      await img.decode();
    } catch {
      const fmt = FORMATS[(file.name.split(".").pop() ?? "") as FormatId];
      if (/heic|heif/i.test(file.name))
        throw new ConvertError("Tu navegador no puede abrir fotos HEIC. Prueba desde Safari (iPhone, iPad o Mac).");
      throw new ConvertError(`No se puede abrir la imagen${fmt ? ` ${fmt.label}` : ""}: puede estar dañada.`);
    }
    let w = img.naturalWidth || 1200;
    let h = img.naturalHeight || 1200;
    const MAX = 8000;
    if (w > MAX || h > MAX) {
      const k = MAX / Math.max(w, h);
      w = Math.round(w * k);
      h = Math.round(h * k);
    }
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    canvas.getContext("2d")!.drawImage(img, 0, 0, w, h);
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function canvasBytes(canvas: HTMLCanvasElement, type: "png" | "jpg" | "webp", quality = 0.9): Promise<Uint8Array> {
  let src = canvas;
  if (type === "jpg") {
    // JPG no tiene transparencia: fondo blanco.
    src = document.createElement("canvas");
    src.width = canvas.width;
    src.height = canvas.height;
    const ctx = src.getContext("2d")!;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, src.width, src.height);
    ctx.drawImage(canvas, 0, 0);
  }
  const mime = type === "jpg" ? "image/jpeg" : `image/${type}`;
  const blob = await new Promise<Blob | null>((res) => src.toBlob(res, mime, quality));
  if (!blob || blob.type !== mime) throw new ConvertError(`Tu navegador no puede crear imágenes ${type.toUpperCase()}.`);
  return new Uint8Array(await blob.arrayBuffer());
}

export async function imageForPdf(file: File) {
  const canvas = await loadImage(file);
  const isJpg = /\.(jpe?g|jfif)$/i.test(file.name);
  const type: "png" | "jpg" = isJpg ? "jpg" : "png";
  return { bytes: await canvasBytes(canvas, type, 0.92), type, width: canvas.width, height: canvas.height };
}

// ── Escritores ──────────────────────────────────────────────────────────────

const enc = (s: string) => strToU8(s);

function zipOf(files: OutFile[], zipName: string): OutFile {
  const entries: Record<string, Uint8Array> = {};
  for (const f of files) entries[f.name] = f.bytes;
  return { name: zipName, bytes: zipSync(entries, { level: 6 }), mime: "application/zip" };
}

async function writeDocument(doc: Doc, target: FormatId, name: string): Promise<OutFile> {
  const out = (bytes: Uint8Array) => ({ name, bytes, mime: FORMATS[target].mime });
  const title = firstTitle(doc.blocks) ?? doc.title;
  switch (target) {
    case "pdf": {
      const { blocksToPdf } = await import("./pdf-writer");
      return out(await blocksToPdf(doc.blocks, { title: doc.title }));
    }
    case "docx": {
      const { blocksToDocx } = await import("./docx-writer");
      return out(await blocksToDocx(doc.blocks, title));
    }
    case "html":
      return out(enc(htmlDocument(doc.title, doc.html ?? blocksToHtmlBody(doc.blocks))));
    case "md": {
      const TurndownService = (await import("turndown")).default;
      const td = new TurndownService({ headingStyle: "atx", bulletListMarker: "-", codeBlockStyle: "fenced" });
      return out(enc(td.turndown(doc.html ?? blocksToHtmlBody(doc.blocks)).trim() + "\n"));
    }
    case "txt":
      return out(enc(blocksToText(doc.blocks)));
    case "odt": {
      const { blocksToOdt } = await import("./odf");
      return out(blocksToOdt(doc.blocks, title));
    }
    case "rtf": {
      const { blocksToRtf } = await import("./extra-formats");
      return out(enc(blocksToRtf(doc.blocks)));
    }
    case "epub": {
      const { blocksToEpub } = await import("./extra-formats");
      return out(blocksToEpub(doc.blocks, title));
    }
    default:
      throw new ConvertError("Conversión no disponible.");
  }
}

async function writeTable(sheets: Sheet[], target: FormatId, input: string): Promise<{ file: OutFile; count: number }> {
  const name = outputName(input, target);
  const out = (bytes: Uint8Array, n = name) => ({ file: { name: n, bytes, mime: FORMATS[target].mime }, count: 1 });
  const title = baseName(input);
  const perSheet = (fn: (s: Sheet) => string, ext: FormatId) => {
    if (sheets.length === 1) return out(enc(fn(sheets[0])));
    const files = sheets.map((s) => ({ name: outputName(`${title} - ${s.name}`, ext), bytes: enc(fn(s)), mime: FORMATS[ext].mime }));
    return { file: zipOf(files, `${title}.zip`), count: files.length };
  };
  switch (target) {
    case "xlsx": {
      const { writeXlsx } = await import("./xlsx-writer");
      return out(writeXlsx(sheets));
    }
    case "csv":
      return perSheet((s) => writeDelimited(s, ","), "csv");
    case "tsv":
      return perSheet((s) => writeDelimited(s, "\t", false), "tsv");
    case "json":
      return out(enc(writeJson(sheets)));
    case "html":
      return out(enc(writeHtml(sheets, title)));
    case "md":
      return out(enc(writeMarkdown(sheets, title)));
    case "txt":
      return out(enc(writeAlignedText(sheets)));
    case "vcf":
      return out(enc(writeVcf(sheets[0])));
    case "ods": {
      const { sheetsToOds } = await import("./odf");
      return out(sheetsToOds(sheets, title));
    }
    case "xml": {
      const { writeXml } = await import("./extra-formats");
      return out(enc(writeXml(sheets)));
    }
    case "yaml": {
      const { writeYaml } = await import("./extra-formats");
      return out(enc(writeYaml(sheets)));
    }
    case "sql": {
      const { writeSql } = await import("./extra-formats");
      return out(enc(writeSql(sheets)));
    }
    case "pdf":
    case "odt":
    case "docx": {
      const blocks: Block[] = [{ t: "h", level: 1, text: title }];
      sheets.forEach((s) => {
        if (sheets.length > 1) blocks.push({ t: "h", level: 2, text: s.name });
        blocks.push({ t: "table", rows: s.rows.slice(0, 5000) });
      });
      if (target === "pdf") {
        const { blocksToPdf } = await import("./pdf-writer");
        const wide = Math.max(...sheets.map((s) => s.rows[0]?.length ?? 0)) > 6;
        return out(await blocksToPdf(blocks, { title, landscape: wide }));
      }
      if (target === "odt") {
        const { blocksToOdt } = await import("./odf");
        return out(blocksToOdt(blocks, title));
      }
      const { blocksToDocx } = await import("./docx-writer");
      return out(await blocksToDocx(blocks, title));
    }
    default:
      throw new ConvertError("Conversión no disponible.");
  }
}

async function pdfToImages(file: File, target: "png" | "jpg", onProgress?: (p: number) => void) {
  const { renderPageAsImage } = await import("unpdf");
  const pdf = await pdfProxy(new Uint8Array(await file.arrayBuffer()));
  const total = Math.min(pdf.numPages, 100);
  const files: OutFile[] = [];
  for (let i = 1; i <= total; i++) {
    const bytes = (await renderPageAsImage(pdf, i, { scale: 2, format: target === "jpg" ? "jpeg" : "png", quality: 0.9 })) as Uint8Array;
    files.push({ name: outputName(file.name, target, total > 1 ? `-pagina-${String(i).padStart(2, "0")}` : ""), bytes, mime: FORMATS[target].mime });
    onProgress?.(i / total);
  }
  if (files.length === 1) return { file: files[0], count: 1 };
  return { file: zipOf(files, `${baseName(file.name)}-${target}.zip`), count: files.length };
}

// ── Punto de entrada ────────────────────────────────────────────────────────

export async function convertFile(file: File, source: FormatId, target: FormatId, onProgress?: (p: number) => void): Promise<Result> {
  if (file.size > MAX_BYTES) throw new ConvertError("El archivo pesa más de 60 MB.");
  if (file.size === 0) throw new ConvertError("El archivo está vacío.");
  const sf = FORMATS[source];
  const tf = FORMATS[target];

  if (sf.family === "imagen") {
    const canvas = await loadImage(file);
    if (target === "pdf") {
      const { imagesToPdf } = await import("./pdf-tools");
      const isJpg = source === "jpg";
      const bytes = await canvasBytes(canvas, isJpg ? "jpg" : "png", 0.92);
      const pdf = await imagesToPdf([{ bytes, type: isJpg ? "jpg" : "png", width: canvas.width, height: canvas.height }], "original");
      return { file: { name: outputName(file.name, "pdf"), bytes: pdf, mime: tf.mime }, count: 1 };
    }
    if (target === "bmp") {
      const { rgbaToBmp } = await import("./extra-formats");
      const data = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height).data;
      return { file: { name: outputName(file.name, "bmp"), bytes: rgbaToBmp(data, canvas.width, canvas.height), mime: tf.mime }, count: 1 };
    }
    if (target === "ico") {
      const { pngsToIco } = await import("./extra-formats");
      const sizes = [16, 32, 48, 64, 128, 256];
      const images = [];
      for (const size of sizes) {
        const c = document.createElement("canvas");
        c.width = size;
        c.height = size;
        const ctx = c.getContext("2d")!;
        ctx.imageSmoothingQuality = "high";
        // Encaja la imagen en un cuadrado sin deformarla.
        const k = Math.min(size / canvas.width, size / canvas.height);
        const w = canvas.width * k;
        const h = canvas.height * k;
        ctx.drawImage(canvas, (size - w) / 2, (size - h) / 2, w, h);
        images.push({ size, png: await canvasBytes(c, "png") });
      }
      return { file: { name: outputName(file.name, "ico"), bytes: pngsToIco(images), mime: tf.mime }, count: 1 };
    }
    const bytes = await canvasBytes(canvas, target as "png" | "jpg" | "webp");
    return { file: { name: outputName(file.name, target), bytes, mime: tf.mime }, count: 1 };
  }

  if (source === "pdf" && tf.family === "imagen") return pdfToImages(file, target as "png" | "jpg", onProgress);

  if (sf.family === "tabla" || (source === "pdf" && tf.family === "tabla")) {
    const sheets = await readTable(file, source);
    const r = await writeTable(sheets, target, file.name);
    return { ...r, preview: previewTable(sheets[0]) };
  }

  const doc = await readDocument(file, source);
  const out = await writeDocument(doc, target, outputName(file.name, target));
  return { file: out, count: 1, preview: blocksToText(doc.blocks).slice(0, 600) };
}

function previewTable(s: Sheet | undefined): string {
  if (!s) return "";
  return s.rows
    .slice(0, 6)
    .map((r) => r.slice(0, 6).join(" · "))
    .join("\n");
}

export function download(f: OutFile) {
  const blob = new Blob([f.bytes as BlobPart], { type: f.mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = f.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
