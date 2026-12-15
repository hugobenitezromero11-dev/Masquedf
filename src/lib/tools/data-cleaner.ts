/**
 * Limpiador de datos: CSV, listas de contactos (vCard) y texto extraído de PDF.
 * Todo son funciones puras; el servidor solo lee el fichero y llama aquí.
 */

export type Table = { headers: string[]; rows: string[][] };

export const DELIMITERS = [",", ";", "\t", "|"] as const;

/** Detecta el separador más probable mirando las primeras líneas. */
export function detectDelimiter(text: string): string | null {
  const lines = text.split(/\r?\n/).filter((l) => l.trim()).slice(0, 20);
  if (lines.length === 0) return null;
  let best: { d: string; score: number } | null = null;
  for (const d of DELIMITERS) {
    const counts = lines.map((l) => countOutsideQuotes(l, d));
    const min = Math.min(...counts);
    if (min === 0) continue;
    const consistent = counts.filter((c) => c === counts[0]).length / counts.length;
    const score = min * consistent;
    if (!best || score > best.score) best = { d, score };
  }
  return best?.d ?? null;
}

function countOutsideQuotes(line: string, d: string): number {
  let n = 0;
  let inQ = false;
  for (const ch of line) {
    if (ch === '"') inQ = !inQ;
    else if (ch === d && !inQ) n++;
  }
  return n;
}

/** Parser CSV (RFC 4180): comillas, comillas escapadas y saltos de línea dentro de campos. */
export function parseCsv(input: string, delimiter = ","): string[][] {
  const text = input.replace(/^﻿/, "");
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQ = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQ) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else inQ = false;
      } else field += ch;
    } else if (ch === '"' && field === "") {
      inQ = true;
    } else if (ch === delimiter) {
      row.push(field);
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else field += ch;
  }
  if (field !== "" || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

/** Evita la "inyección de fórmulas" al abrir el CSV en Excel/Sheets. */
export function neutralizeFormula(cell: string): string {
  if (/^[-+]?\d+([.,]\d+)*$/.test(cell)) return cell; // números normales
  return /^[=+\-@\t\r]/.test(cell) ? `'${cell}` : cell;
}

export function toCsv(table: Table, delimiter = ","): string {
  const esc = (v: string) => {
    const s = neutralizeFormula(v ?? "");
    return /["\r\n]/.test(s) || s.includes(delimiter) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [table.headers, ...table.rows].map((r) => r.map(esc).join(delimiter)).join("\r\n") + "\r\n";
}

/** Convierte filas crudas en tabla con cabeceras y columnas homogéneas. */
export function toTable(raw: string[][], hasHeader: boolean): Table {
  const width = raw.reduce((m, r) => Math.max(m, r.length), 0);
  const pad = (r: string[]) => Array.from({ length: width }, (_, i) => r[i] ?? "");
  if (raw.length === 0) return { headers: [], rows: [] };
  if (hasHeader) {
    const headers = pad(raw[0]).map((h, i) => h.trim() || `Columna ${i + 1}`);
    return { headers, rows: raw.slice(1).map(pad) };
  }
  return { headers: Array.from({ length: width }, (_, i) => `Columna ${i + 1}`), rows: raw.map(pad) };
}

// ── Normalizadores ──────────────────────────────────────────────────────────

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeEmail(v: string): { value: string; valid: boolean } {
  const value = v.trim().toLowerCase().replace(/^mailto:/, "");
  return { value, valid: EMAIL_RE.test(value) };
}

/**
 * Normaliza teléfonos a formato internacional (E.164). Los números españoles
 * de 9 cifras reciben el prefijo +34.
 */
export function normalizePhone(v: string, defaultCountryCode = "34"): { value: string; valid: boolean } {
  let s = v.trim().replace(/[\s.\-()/]/g, "");
  if (!s) return { value: "", valid: false };
  if (s.startsWith("00")) s = `+${s.slice(2)}`;
  if (/^[6789]\d{8}$/.test(s)) s = `+${defaultCountryCode}${s}`;
  if (/^\d{10,15}$/.test(s) && s.startsWith(defaultCountryCode)) s = `+${s}`;
  const valid = /^\+\d{8,15}$/.test(s);
  return { value: valid ? s : v.trim(), valid };
}

export function titleCase(v: string): string {
  const lowerWords = new Set(["de", "del", "la", "las", "los", "y", "e", "da", "van", "von"]);
  return v
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .map((w, i) =>
      i > 0 && lowerWords.has(w)
        ? w
        : w.replace(/(^|[-'])(\p{L})/gu, (_, sep: string, c: string) => sep + c.toUpperCase()),
    )
    .join(" ");
}

export type ColumnKind = "email" | "phone" | "name" | "other";

export function detectColumnKind(header: string, sample: string[]): ColumnKind {
  const h = header.toLowerCase();
  if (/e-?mail|correo/.test(h)) return "email";
  if (/tel[eé]fono|m[oó]vil|phone|tlf|celular/.test(h)) return "phone";
  if (/^(nombre|name|apellidos?|first ?name|last ?name|full ?name|contacto)$/.test(h)) return "name";
  const vals = sample.filter((s) => s.trim()).slice(0, 20);
  if (vals.length === 0) return "other";
  if (vals.filter((s) => EMAIL_RE.test(s.trim())).length / vals.length > 0.6) return "email";
  if (vals.filter((s) => normalizePhone(s).valid).length / vals.length > 0.6) return "phone";
  return "other";
}

// ── Limpieza ────────────────────────────────────────────────────────────────

export type CleanOptions = {
  trim: boolean;
  removeEmptyRows: boolean;
  dedupe: "none" | "exact" | "column";
  /** Índice de la columna clave cuando dedupe === "column". */
  dedupeColumn?: number;
  normalizeEmails: boolean;
  dropInvalidEmails: boolean;
  normalizePhones: boolean;
  capitalizeNames: boolean;
};

export const defaultCleanOptions: CleanOptions = {
  trim: true,
  removeEmptyRows: true,
  dedupe: "exact",
  normalizeEmails: true,
  dropInvalidEmails: false,
  normalizePhones: true,
  capitalizeNames: false,
};

export type CleanStats = {
  inputRows: number;
  outputRows: number;
  emptyRemoved: number;
  duplicatesRemoved: number;
  invalidEmails: number;
  invalidEmailRowsRemoved: number;
  phonesNormalized: number;
  invalidPhones: number;
};

export function cleanTable(table: Table, opts: CleanOptions): { table: Table; stats: CleanStats; kinds: ColumnKind[] } {
  const kinds = table.headers.map((h, i) =>
    detectColumnKind(
      h,
      table.rows.slice(0, 50).map((r) => r[i] ?? ""),
    ),
  );
  const stats: CleanStats = {
    inputRows: table.rows.length,
    outputRows: 0,
    emptyRemoved: 0,
    duplicatesRemoved: 0,
    invalidEmails: 0,
    invalidEmailRowsRemoved: 0,
    phonesNormalized: 0,
    invalidPhones: 0,
  };
  const seen = new Set<string>();
  const out: string[][] = [];

  for (const original of table.rows) {
    let invalidEmailInRow = false;
    const row = original.map((cell, i) => {
      let v = cell ?? "";
      if (opts.trim) v = v.replace(/\s+/g, " ").trim();
      if (!v) return v;
      if (kinds[i] === "email" && opts.normalizeEmails) {
        const e = normalizeEmail(v);
        v = e.value;
        if (!e.valid) {
          stats.invalidEmails++;
          invalidEmailInRow = true;
        }
      } else if (kinds[i] === "phone" && opts.normalizePhones) {
        const p = normalizePhone(v);
        if (p.valid) {
          if (p.value !== v) stats.phonesNormalized++;
          v = p.value;
        } else stats.invalidPhones++;
      } else if (kinds[i] === "name" && opts.capitalizeNames) {
        v = titleCase(v);
      }
      return v;
    });

    if (opts.removeEmptyRows && row.every((c) => !c.trim())) {
      stats.emptyRemoved++;
      continue;
    }
    if (opts.dropInvalidEmails && invalidEmailInRow) {
      stats.invalidEmailRowsRemoved++;
      continue;
    }
    if (opts.dedupe !== "none") {
      const key =
        opts.dedupe === "column" && opts.dedupeColumn !== undefined
          ? (row[opts.dedupeColumn] ?? "").toLowerCase()
          : JSON.stringify(row.map((c) => c.toLowerCase()));
      if (key && seen.has(key)) {
        stats.duplicatesRemoved++;
        continue;
      }
      if (key) seen.add(key);
    }
    out.push(row);
  }
  stats.outputRows = out.length;
  return { table: { headers: table.headers, rows: out }, stats, kinds };
}

// ── vCard ───────────────────────────────────────────────────────────────────

const VCF_HEADERS = ["Nombre", "Email", "Teléfono", "Empresa", "Cargo"];

function unfoldVcf(text: string): string[] {
  return text.replace(/\r\n/g, "\n").replace(/\n[ \t]/g, "").split("\n");
}

const vcfUnescape = (s: string) => s.replace(/\\n/gi, " ").replace(/\\([,;\\])/g, "$1");

export function parseVcf(text: string): Table {
  const rows: string[][] = [];
  let cur: Record<string, string[]> | null = null;
  for (const raw of unfoldVcf(text)) {
    const line = raw.trim();
    if (/^BEGIN:VCARD$/i.test(line)) cur = {};
    else if (/^END:VCARD$/i.test(line) && cur) {
      rows.push([
        (cur.FN ?? cur.N ?? [""])[0],
        (cur.EMAIL ?? []).join(" / "),
        (cur.TEL ?? []).join(" / "),
        (cur.ORG ?? [""])[0],
        (cur.TITLE ?? [""])[0],
      ]);
      cur = null;
    } else if (cur) {
      const idx = line.indexOf(":");
      if (idx < 0) continue;
      const key = line.slice(0, idx).split(";")[0].split(".").pop()!.toUpperCase();
      let value = vcfUnescape(line.slice(idx + 1));
      if (key === "N") value = value.split(";").filter(Boolean).reverse().join(" ");
      if (key === "ORG") value = value.split(";").filter(Boolean).join(" ");
      (cur[key] ??= []).push(value.trim());
    }
  }
  return { headers: VCF_HEADERS, rows };
}

const vcfEscape = (s: string) => s.replace(/\\/g, "\\\\").replace(/([,;])/g, "\\$1").replace(/\r?\n/g, "\\n");

/** Exporta a vCard 3.0 usando las columnas detectadas como nombre, email y teléfono. */
export function toVcf(table: Table, kinds: ColumnKind[]): string {
  const nameIdx = kinds.indexOf("name");
  const cards: string[] = [];
  for (const row of table.rows) {
    const emails = row.filter((_, i) => kinds[i] === "email" && row[i]);
    const phones = row.filter((_, i) => kinds[i] === "phone" && row[i]);
    const name = (nameIdx >= 0 ? row[nameIdx] : "") || emails[0] || phones[0] || "";
    if (!name) continue;
    cards.push(
      [
        "BEGIN:VCARD",
        "VERSION:3.0",
        `FN:${vcfEscape(name)}`,
        `N:${vcfEscape(name)};;;;`,
        ...emails.map((e) => `EMAIL;TYPE=INTERNET:${vcfEscape(e)}`),
        ...phones.map((p) => `TEL;TYPE=CELL:${vcfEscape(p)}`),
        "END:VCARD",
      ].join("\r\n"),
    );
  }
  return cards.join("\r\n") + (cards.length ? "\r\n" : "");
}

// ── Texto libre / PDF ───────────────────────────────────────────────────────

/** Extrae emails y teléfonos de un texto (p. ej. de un PDF). */
export function extractContactsFromText(text: string): Table {
  const emails = new Set<string>();
  const phones = new Set<string>();
  for (const m of text.matchAll(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g)) {
    emails.add(m[0].toLowerCase());
  }
  for (const m of text.matchAll(/(?:\+|00)?\d[\d\s.-]{7,16}\d/g)) {
    const p = normalizePhone(m[0]);
    if (p.valid) phones.add(p.value);
  }
  const rows: string[][] = [
    ...[...emails].map((e) => ["email", e]),
    ...[...phones].map((p) => ["teléfono", p]),
  ];
  return { headers: ["Tipo", "Valor"], rows };
}

/** Convierte una lista pegada (una entrada por línea) en tabla de una columna. */
export function linesToTable(text: string): Table {
  return {
    headers: ["Valor"],
    rows: text
      .replace(/^﻿/, "")
      .split(/\r?\n/)
      .map((l) => [l]),
  };
}

// ── Entrada → tabla ─────────────────────────────────────────────────────────

export type InputFormat = "auto" | "csv" | "vcf" | "lines" | "contacts";
export const MAX_ROWS = 50_000;

/** Decide el formato a partir del nombre del fichero y del contenido. */
export function detectFormat(text: string, filename = ""): Exclude<InputFormat, "auto"> {
  const ext = filename.toLowerCase().split(".").pop() ?? "";
  if (ext === "vcf" || /^\s*BEGIN:VCARD/i.test(text)) return "vcf";
  if (ext === "csv" || ext === "tsv" || detectDelimiter(text)) return "csv";
  return "lines";
}

/** Convierte el texto de entrada en tabla según el formato elegido. */
export function readInputTable(
  text: string,
  opts: { format: InputFormat; filename?: string; hasHeader: boolean; delimiter: string | "auto" },
): { table: Table; format: Exclude<InputFormat, "auto">; delimiter?: string; truncated: boolean } {
  const format = opts.format === "auto" ? detectFormat(text, opts.filename) : opts.format;
  let table: Table;
  let delimiter: string | undefined;
  if (format === "vcf") table = parseVcf(text);
  else if (format === "contacts") table = extractContactsFromText(text);
  else if (format === "lines") table = linesToTable(text);
  else {
    delimiter = opts.delimiter === "auto" ? (detectDelimiter(text) ?? ",") : opts.delimiter;
    table = toTable(parseCsv(text, delimiter), opts.hasHeader);
  }
  const truncated = table.rows.length > MAX_ROWS;
  if (truncated) table = { headers: table.headers, rows: table.rows.slice(0, MAX_ROWS) };
  return { table, format, delimiter, truncated };
}

/** Exporta la tabla como lista de objetos JSON (cabecera → valor). */
export function toJson(table: Table): string {
  return JSON.stringify(
    table.rows.map((r) => Object.fromEntries(table.headers.map((h, i) => [h, r[i] ?? ""]))),
    null,
    2,
  );
}
