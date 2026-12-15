/**
 * Tablas: lectura de CSV/TSV/JSON/vCard y escritura en todos los formatos de
 * texto. Una «hoja» es una tabla con nombre; un Excel puede tener varias.
 */
import { detectColumnKind, detectDelimiter, neutralizeFormula, parseCsv, parseVcf, toVcf } from "@/lib/tools/data-cleaner";
import { escapeHtml, htmlDocument, tableHtml, tableMarkdown } from "./blocks";

export type Sheet = { name: string; rows: string[][] };

export const MAX_CELLS = 2_000_000;

export function checkSize(sheets: Sheet[]) {
  const cells = sheets.reduce((n, s) => n + s.rows.reduce((m, r) => m + r.length, 0), 0);
  if (cells > MAX_CELLS) throw new ConvertError("La tabla es demasiado grande (más de 2 millones de celdas).");
}

export class ConvertError extends Error {}

/** Cualquier valor de celda → texto legible. */
export function cellText(v: unknown): string {
  if (v === null || v === undefined) return "";
  if (v instanceof Date) {
    if (Number.isNaN(v.getTime())) return "";
    const p = (n: number) => String(n).padStart(2, "0");
    const hasTime = v.getUTCHours() || v.getUTCMinutes() || v.getUTCSeconds();
    const d = `${p(v.getUTCDate())}/${p(v.getUTCMonth() + 1)}/${v.getUTCFullYear()}`;
    return hasTime ? `${d} ${p(v.getUTCHours())}:${p(v.getUTCMinutes())}` : d;
  }
  if (typeof v === "boolean") return v ? "VERDADERO" : "FALSO";
  if (typeof v === "number") return Number.isFinite(v) ? String(Math.round(v * 1e10) / 1e10) : "";
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
}

/** Quita filas finales vacías y rellena todas las filas al mismo ancho. */
export function tidy(rows: string[][]): string[][] {
  const r = rows.map((row) => row.map((c) => c ?? ""));
  while (r.length && r[r.length - 1].every((c) => c.trim() === "")) r.pop();
  let width = 0;
  for (const row of r) {
    let w = row.length;
    while (w > 0 && (row[w - 1] ?? "").trim() === "") w--;
    width = Math.max(width, w);
  }
  return r.map((row) => Array.from({ length: width }, (_, i) => row[i] ?? ""));
}

// ── Lectores ────────────────────────────────────────────────────────────────

export function readDelimited(text: string, forceDelimiter?: string): Sheet[] {
  const clean = text.replace(/^﻿/, "");
  const d = forceDelimiter ?? detectDelimiter(clean) ?? ",";
  return [{ name: "Hoja1", rows: tidy(parseCsv(clean, d)) }];
}

export function readJson(text: string): Sheet[] {
  let data: unknown;
  try {
    data = JSON.parse(text.replace(/^﻿/, ""));
  } catch {
    throw new ConvertError("El archivo JSON no es válido.");
  }
  // { hoja: [...], otra: [...] } con arrays dentro → varias hojas.
  if (data && typeof data === "object" && !Array.isArray(data)) {
    const entries = Object.entries(data as Record<string, unknown>);
    const arrays = entries.filter(([, v]) => Array.isArray(v));
    if (arrays.length && arrays.length === entries.length) return arrays.map(([k, v]) => ({ name: k, rows: jsonRows(v as unknown[]) }));
    return [{ name: "Hoja1", rows: jsonRows([data]) }];
  }
  if (!Array.isArray(data)) return [{ name: "Hoja1", rows: [[cellText(data)]] }];
  return [{ name: "Hoja1", rows: jsonRows(data) }];
}

function flatten(obj: Record<string, unknown>, prefix = "", out: Record<string, unknown> = {}) {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v) && !(v instanceof Date)) flatten(v as Record<string, unknown>, key, out);
    else out[key] = Array.isArray(v) && v.every((x) => typeof x !== "object") ? v.join(", ") : v;
  }
  return out;
}

function jsonRows(arr: unknown[]): string[][] {
  if (arr.every((x) => Array.isArray(x))) return tidy((arr as unknown[][]).map((r) => r.map(cellText)));
  const objs = arr.map((x) => (x && typeof x === "object" && !Array.isArray(x) ? flatten(x as Record<string, unknown>) : { valor: x }));
  const headers: string[] = [];
  for (const o of objs) for (const k of Object.keys(o)) if (!headers.includes(k)) headers.push(k);
  return [headers, ...objs.map((o) => headers.map((h) => cellText(o[h])))];
}

export function readVcf(text: string): Sheet[] {
  const t = parseVcf(text);
  if (!t.rows.length) throw new ConvertError("No se ha encontrado ningún contacto en el archivo.");
  return [{ name: "Contactos", rows: [t.headers, ...t.rows] }];
}

// ── Escritores de texto ─────────────────────────────────────────────────────

const BOM = "﻿";

export function writeDelimited(sheet: Sheet, delimiter: string, bom = true): string {
  const esc = (v: string) => {
    const s = neutralizeFormula(v ?? "");
    return /["\r\n]/.test(s) || s.includes(delimiter) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return (bom ? BOM : "") + sheet.rows.map((r) => r.map(esc).join(delimiter)).join("\r\n") + "\r\n";
}

/** Primera fila como cabecera → array de objetos. Con varias hojas: { hoja: [...] }. */
export function writeJson(sheets: Sheet[]): string {
  const one = (s: Sheet) => {
    const [head = [], ...rows] = s.rows;
    const keys = head.map((h, i) => h.trim() || `columna_${i + 1}`);
    const uniq = keys.map((k, i) => (keys.indexOf(k) === i ? k : `${k}_${i + 1}`));
    return rows.map((r) => Object.fromEntries(uniq.map((k, i) => [k, r[i] ?? ""])));
  };
  const value = sheets.length === 1 ? one(sheets[0]) : Object.fromEntries(sheets.map((s) => [s.name, one(s)]));
  return JSON.stringify(value, null, 2) + "\n";
}

export function writeHtml(sheets: Sheet[], title: string): string {
  const body = sheets
    .map((s) => (sheets.length > 1 ? `<h2>${escapeHtml(s.name)}</h2>\n` : "") + tableHtml(s.rows))
    .join("\n");
  return htmlDocument(title, `<h1>${escapeHtml(title)}</h1>\n${body}`);
}

export function writeMarkdown(sheets: Sheet[], title: string): string {
  return (
    `# ${title}\n\n` +
    sheets.map((s) => (sheets.length > 1 ? `## ${s.name}\n\n` : "") + tableMarkdown(s.rows)).join("\n\n") +
    "\n"
  );
}

/** Texto con columnas alineadas (para leer o pegar en un email). */
export function writeAlignedText(sheets: Sheet[]): string {
  return (
    sheets
      .map((s) => {
        const width = Math.max(0, ...s.rows.map((r) => r.length));
        const w = Array.from({ length: width }, (_, i) => Math.min(40, Math.max(...s.rows.map((r) => (r[i] ?? "").length))));
        const line = (r: string[]) =>
          w.map((n, i) => (r[i] ?? "").replace(/\s+/g, " ").slice(0, 40).padEnd(n)).join("  ").trimEnd();
        const lines = s.rows.map(line);
        if (lines.length > 1) lines.splice(1, 0, w.map((n) => "-".repeat(n)).join("  "));
        return (sheets.length > 1 ? `${s.name}\n\n` : "") + lines.join("\n");
      })
      .join("\n\n") + "\n"
  );
}

export function writeVcf(sheet: Sheet): string {
  const [head = [], ...rows] = sheet.rows;
  const kinds = head.map((h, i) => detectColumnKind(h, rows.slice(0, 50).map((r) => r[i] ?? "")));
  if (!kinds.some((k) => k === "email" || k === "phone" || k === "name"))
    throw new ConvertError("No encontramos columnas de nombre, email o teléfono para crear contactos.");
  const vcf = toVcf({ headers: head, rows }, kinds);
  if (!vcf) throw new ConvertError("Ninguna fila tiene nombre, email o teléfono.");
  return vcf;
}
