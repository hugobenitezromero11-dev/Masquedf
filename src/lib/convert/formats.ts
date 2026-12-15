/**
 * Catálogo de formatos y conversiones disponibles. Todo es puro: la UI y los
 * tests lo usan para buscar y para saber qué se puede convertir en qué.
 */

export type FormatId =
  | "pdf" | "docx" | "xlsx" | "csv" | "tsv" | "json" | "html" | "md" | "txt" | "vcf"
  | "png" | "jpg" | "webp" | "gif" | "bmp" | "svg" | "avif" | "heic";

export type Family = "documento" | "tabla" | "imagen";

export type Format = {
  id: FormatId;
  label: string;
  ext: string[];
  mime: string;
  family: Family;
  /** Palabras con las que el usuario puede buscarlo. */
  aliases: string[];
  /** Solo se puede leer (no generar). */
  readOnly?: boolean;
};

export const FORMATS: Record<FormatId, Format> = {
  pdf: { id: "pdf", label: "PDF", ext: ["pdf"], mime: "application/pdf", family: "documento", aliases: ["pdf", "acrobat"] },
  docx: { id: "docx", label: "Word", ext: ["docx"], mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", family: "documento", aliases: ["word", "docx", "doc", "documento", "office"] },
  md: { id: "md", label: "Markdown", ext: ["md", "markdown"], mime: "text/markdown", family: "documento", aliases: ["markdown", "md"] },
  html: { id: "html", label: "HTML", ext: ["html", "htm"], mime: "text/html", family: "documento", aliases: ["html", "web", "pagina", "página"] },
  txt: { id: "txt", label: "Texto", ext: ["txt"], mime: "text/plain", family: "documento", aliases: ["texto", "txt", "bloc de notas", "texto plano"] },
  xlsx: { id: "xlsx", label: "Excel", ext: ["xlsx", "xlsm"], mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", family: "tabla", aliases: ["excel", "xlsx", "xls", "hoja de calculo", "hoja de cálculo", "office"] },
  csv: { id: "csv", label: "CSV", ext: ["csv"], mime: "text/csv", family: "tabla", aliases: ["csv", "comas", "tabla"] },
  tsv: { id: "tsv", label: "TSV", ext: ["tsv", "tab"], mime: "text/tab-separated-values", family: "tabla", aliases: ["tsv", "tabuladores"] },
  json: { id: "json", label: "JSON", ext: ["json"], mime: "application/json", family: "tabla", aliases: ["json", "datos"] },
  vcf: { id: "vcf", label: "vCard", ext: ["vcf", "vcard"], mime: "text/vcard", family: "tabla", aliases: ["vcard", "vcf", "contactos", "agenda"] },
  png: { id: "png", label: "PNG", ext: ["png"], mime: "image/png", family: "imagen", aliases: ["png", "imagen", "foto"] },
  jpg: { id: "jpg", label: "JPG", ext: ["jpg", "jpeg", "jfif"], mime: "image/jpeg", family: "imagen", aliases: ["jpg", "jpeg", "imagen", "foto"] },
  webp: { id: "webp", label: "WebP", ext: ["webp"], mime: "image/webp", family: "imagen", aliases: ["webp", "imagen"] },
  gif: { id: "gif", label: "GIF", ext: ["gif"], mime: "image/gif", family: "imagen", aliases: ["gif", "imagen"], readOnly: true },
  bmp: { id: "bmp", label: "BMP", ext: ["bmp"], mime: "image/bmp", family: "imagen", aliases: ["bmp", "imagen"], readOnly: true },
  svg: { id: "svg", label: "SVG", ext: ["svg"], mime: "image/svg+xml", family: "imagen", aliases: ["svg", "vector", "imagen"], readOnly: true },
  avif: { id: "avif", label: "AVIF", ext: ["avif"], mime: "image/avif", family: "imagen", aliases: ["avif", "imagen"], readOnly: true },
  heic: { id: "heic", label: "HEIC (iPhone)", ext: ["heic", "heif"], mime: "image/heic", family: "imagen", aliases: ["heic", "heif", "iphone", "foto"], readOnly: true },
};

const DOC_OUT: FormatId[] = ["pdf", "docx", "md", "html", "txt"];
const TABLE_OUT: FormatId[] = ["xlsx", "csv", "tsv", "json", "html", "md", "pdf", "docx", "txt", "vcf"];
const IMAGE_OUT: FormatId[] = ["jpg", "png", "webp", "pdf"];

/** Destinos posibles para cada formato de origen. */
export function targetsFor(source: FormatId): FormatId[] {
  const f = FORMATS[source];
  let out: FormatId[];
  if (source === "pdf") out = ["docx", "txt", "md", "html", "png", "jpg"];
  else if (f.family === "documento") out = DOC_OUT;
  else if (f.family === "tabla") out = TABLE_OUT;
  else out = IMAGE_OUT;
  return out.filter((t) => t !== source);
}

/** Aviso honesto sobre lo que se conserva en cada conversión. */
export function conversionNote(source: FormatId, target: FormatId): string | null {
  const s = FORMATS[source];
  const t = FORMATS[target];
  if (source === "pdf" && t.family === "documento") return "Se extrae el texto del PDF; no se conserva el diseño ni las imágenes.";
  if (source === "pdf" && t.family === "imagen") return "Una imagen por página (varias páginas se descargan en un .zip).";
  if (s.family === "documento" && (target === "pdf" || target === "docx"))
    return "Se conservan títulos, párrafos, listas y tablas; no el diseño exacto, las imágenes ni las fuentes.";
  if (s.family === "documento" && target === "txt") return "Solo texto, sin formato.";
  if (s.family === "tabla" && t.family === "documento") return "La tabla se coloca en un documento.";
  if (s.family === "tabla" && ["csv", "tsv", "txt"].includes(target) && source === "xlsx")
    return "Si el Excel tiene varias hojas, se descargará un .zip con una por hoja.";
  if (target === "vcf") return "Se detectan las columnas de nombre, email y teléfono.";
  if (target === "jpg" && s.family === "imagen") return "Las zonas transparentes pasan a fondo blanco.";
  if (s.family === "imagen" && target === "pdf") return "Una página del tamaño de la imagen.";
  return null;
}

const extOf = (name: string) => (name.toLowerCase().match(/\.([a-z0-9]+)$/)?.[1] ?? "");

/** Formatos que la gente intenta subir y no podemos leer, con la solución. */
const UNSUPPORTED: Record<string, string> = {
  doc: "Los .doc antiguos no se pueden leer. Ábrelo en Word y guárdalo como .docx.",
  xls: "Los .xls antiguos no se pueden leer. Ábrelo en Excel y guárdalo como .xlsx.",
  ppt: "Las presentaciones no se pueden convertir todavía.",
  pptx: "Las presentaciones no se pueden convertir todavía.",
  odt: "Los documentos de LibreOffice no se pueden leer. Guárdalo como .docx.",
  ods: "Las hojas de LibreOffice no se pueden leer. Guárdala como .xlsx.",
  rtf: "Los .rtf no se pueden leer. Ábrelo y guárdalo como .docx.",
  pages: "Los archivos de Pages no se pueden leer. Expórtalo a Word (.docx) o PDF.",
  numbers: "Los archivos de Numbers no se pueden leer. Expórtalo a Excel (.xlsx) o CSV.",
  zip: "Descomprime el .zip y convierte los archivos de dentro.",
};
const MEDIA = ["mp3", "wav", "m4a", "ogg", "flac", "aac", "mp4", "mov", "avi", "mkv", "webm", "wmv"];

export type Detection = { ok: true; format: FormatId } | { ok: false; reason: string };

export function detectSource(name: string, mime = ""): Detection {
  const ext = extOf(name);
  for (const f of Object.values(FORMATS)) if (f.ext.includes(ext)) return { ok: true, format: f.id };
  if (UNSUPPORTED[ext]) return { ok: false, reason: UNSUPPORTED[ext] };
  if (MEDIA.includes(ext) || mime.startsWith("audio/") || mime.startsWith("video/"))
    return { ok: false, reason: "El audio y el vídeo no se pueden convertir en Masquedf." };
  for (const f of Object.values(FORMATS)) if (mime && f.mime === mime) return { ok: true, format: f.id };
  return { ok: false, reason: `No reconocemos el formato${ext ? ` .${ext}` : ""}.` };
}

export const acceptFor = (source: FormatId) => FORMATS[source].ext.map((e) => `.${e}`).join(",");
export const ALL_ACCEPT = Object.values(FORMATS).flatMap((f) => f.ext.map((e) => `.${e}`)).join(",");

// ── Búsqueda ────────────────────────────────────────────────────────────────

const norm = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();

function matchFormats(q: string): FormatId[] {
  const n = norm(q);
  if (!n) return [];
  return Object.values(FORMATS)
    .filter((f) => norm(f.label).startsWith(n) || f.aliases.some((a) => norm(a).startsWith(n)) || f.ext.some((e) => e.startsWith(n)))
    .map((f) => f.id);
}

export type Pair = { from: FormatId; to: FormatId };

/** Conversiones destacadas cuando no hay búsqueda. */
export const POPULAR: Pair[] = [
  { from: "pdf", to: "docx" },
  { from: "docx", to: "pdf" },
  { from: "xlsx", to: "csv" },
  { from: "csv", to: "xlsx" },
  { from: "xlsx", to: "pdf" },
  { from: "jpg", to: "pdf" },
  { from: "heic", to: "jpg" },
  { from: "png", to: "jpg" },
  { from: "pdf", to: "jpg" },
  { from: "vcf", to: "xlsx" },
  { from: "json", to: "xlsx" },
  { from: "md", to: "docx" },
];

const allPairs = (): Pair[] =>
  (Object.keys(FORMATS) as FormatId[]).flatMap((from) => targetsFor(from).map((to) => ({ from, to })));

/**
 * Busca conversiones: «pdf a word», «excel», «jpg en png», «a pdf»…
 * Con una sola palabra devuelve todo lo que sale de o va a ese formato.
 */
export function searchConversions(query: string, limit = 24): Pair[] {
  const q = norm(query);
  if (!q) return POPULAR;
  const parts = q.split(/\s+(?:a|en|to|->|→|hacia|para)\s+|\s*(?:->|→)\s*/);
  let res: Pair[];
  if (parts.length >= 2) {
    const fromIds = parts[0] ? matchFormats(parts[0]) : (Object.keys(FORMATS) as FormatId[]);
    const toIds = matchFormats(parts[1]);
    res = allPairs().filter((p) => fromIds.includes(p.from) && (parts[1] ? toIds.includes(p.to) : true));
  } else if (q.startsWith("a ")) {
    const toIds = matchFormats(q.slice(2));
    res = allPairs().filter((p) => toIds.includes(p.to));
  } else {
    const ids = matchFormats(q);
    // Primero lo que sale del formato buscado, luego lo que llega a él.
    res = [...allPairs().filter((p) => ids.includes(p.from)), ...allPairs().filter((p) => ids.includes(p.to) && !ids.includes(p.from))];
  }
  const popularity = (p: Pair) => {
    const i = POPULAR.findIndex((x) => x.from === p.from && x.to === p.to);
    return i === -1 ? 99 : i;
  };
  return res.sort((a, b) => popularity(a) - popularity(b)).slice(0, limit);
}

/** Destinos de un archivo ya elegido, filtrados por el texto del buscador. */
export function filterTargets(source: FormatId, query: string): FormatId[] {
  const all = targetsFor(source);
  const q = norm(query).replace(/^.*\s(?:a|en|to)\s+/, "").replace(/^a\s+/, "");
  if (!q) return all;
  const ids = matchFormats(q);
  const filtered = all.filter((t) => ids.includes(t));
  return filtered.length ? filtered : all;
}

export function outputName(input: string, target: FormatId, suffix = ""): string {
  const base = input.replace(/\.[^.]+$/, "").replace(/[\\/:*?"<>|]+/g, "_").slice(0, 100) || "archivo";
  return `${base}${suffix}.${FORMATS[target].ext[0]}`;
}
