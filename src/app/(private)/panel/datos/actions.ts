"use server";

import { z } from "zod";
import { requireSubscriber } from "@/lib/auth/guards";
import {
  cleanTable,
  readInputTable,
  toCsv,
  toJson,
  toVcf,
  type CleanStats,
  type ColumnKind,
  type InputFormat,
} from "@/lib/tools/data-cleaner";

export type CleanResult = {
  ok: boolean;
  error?: string;
  sourceName?: string;
  format?: Exclude<InputFormat, "auto">;
  headers?: string[];
  preview?: string[][];
  kinds?: ColumnKind[];
  stats?: CleanStats;
  truncated?: boolean;
  csv?: string;
  json?: string;
  vcf?: string;
};

const MAX_BYTES = 4 * 1024 * 1024;
const ALLOWED_EXT = ["csv", "tsv", "txt", "vcf", "pdf"];
const bool = z.literal("on").optional().transform((v) => v === "on");

const optionsSchema = z.object({
  format: z.enum(["auto", "csv", "vcf", "lines", "contacts"]),
  delimiter: z.enum(["auto", ",", ";", "tab", "|"]),
  outDelimiter: z.enum([",", ";"]),
  hasHeader: bool,
  trim: bool,
  removeEmptyRows: bool,
  dedupe: z.enum(["none", "exact", "column"]),
  dedupeColumn: z.coerce.number().int().min(0).max(500).optional(),
  normalizeEmails: bool,
  dropInvalidEmails: bool,
  normalizePhones: bool,
  capitalizeNames: bool,
  text: z.string().max(MAX_BYTES, { error: "El texto pegado es demasiado largo (máx. 4 MB)." }).optional(),
});

function decode(buf: Uint8Array): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(buf);
  } catch {
    // Excel en español suele guardar los CSV en Windows-1252.
    return new TextDecoder("windows-1252").decode(buf);
  }
}

async function pdfToText(buf: Uint8Array): Promise<string> {
  const { extractText, getDocumentProxy } = await import("unpdf");
  const pdf = await getDocumentProxy(buf);
  if (pdf.numPages > 200) throw new Error("PDF_TOO_LONG");
  const { text } = await extractText(pdf, { mergePages: true });
  return text;
}

/**
 * Limpia datos sin guardarlos: el fichero se procesa en memoria y solo se
 * devuelve el resultado al navegador.
 */
export async function cleanData(_prev: CleanResult, fd: FormData): Promise<CleanResult> {
  await requireSubscriber("/panel/datos");

  const raw = Object.fromEntries(
    [...fd.entries()].filter(([k, v]) => typeof v === "string" && !k.startsWith("$ACTION")),
  );
  const parsed = optionsSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Opciones no válidas." };
  const o = parsed.data;

  const file = fd.get("file");
  let text = "";
  let sourceName = "texto pegado";
  let format: InputFormat = o.format;
  try {
    if (file instanceof File && file.size > 0) {
      if (file.size > MAX_BYTES) return { ok: false, error: "El archivo supera el máximo de 4 MB." };
      const ext = file.name.toLowerCase().split(".").pop() ?? "";
      if (!ALLOWED_EXT.includes(ext)) {
        return { ok: false, error: "Formato no admitido. Usa CSV, TSV, TXT, VCF o PDF." };
      }
      const buf = new Uint8Array(await file.arrayBuffer());
      sourceName = file.name.slice(0, 120);
      if (ext === "pdf") {
        if (String.fromCharCode(...buf.slice(0, 5)) !== "%PDF-") {
          return { ok: false, error: "El archivo no parece un PDF válido." };
        }
        text = await pdfToText(buf);
        if (format === "auto" || format === "csv" || format === "vcf") format = "contacts";
        if (!text.trim()) {
          return { ok: false, error: "No hemos encontrado texto en el PDF (puede ser una imagen escaneada)." };
        }
      } else {
        text = decode(buf);
      }
    } else {
      text = o.text ?? "";
    }
  } catch (err) {
    if (err instanceof Error && err.message === "PDF_TOO_LONG") {
      return { ok: false, error: "El PDF tiene demasiadas páginas (máx. 200)." };
    }
    console.error("[datos] lectura", err);
    return { ok: false, error: "No hemos podido leer el archivo. ¿Está dañado o protegido con contraseña?" };
  }

  if (!text.trim()) return { ok: false, error: "Sube un archivo o pega algún dato para empezar." };

  const input = readInputTable(text, {
    format,
    filename: sourceName,
    hasHeader: o.hasHeader,
    delimiter: o.delimiter === "tab" ? "\t" : o.delimiter,
  });
  if (input.table.rows.length === 0) return { ok: false, error: "No hemos encontrado filas con datos." };
  if (o.dedupe === "column" && (o.dedupeColumn === undefined || o.dedupeColumn >= input.table.headers.length)) {
    return { ok: false, error: "Elige una columna válida para quitar duplicados." };
  }

  const { table, stats, kinds } = cleanTable(input.table, {
    trim: o.trim,
    removeEmptyRows: o.removeEmptyRows,
    dedupe: o.dedupe,
    dedupeColumn: o.dedupeColumn,
    normalizeEmails: o.normalizeEmails,
    dropInvalidEmails: o.dropInvalidEmails,
    normalizePhones: o.normalizePhones,
    capitalizeNames: o.capitalizeNames,
  });
  const hasContacts = kinds.some((k) => k === "email" || k === "phone");

  return {
    ok: true,
    sourceName,
    format: input.format,
    headers: table.headers,
    preview: table.rows.slice(0, 50),
    kinds,
    stats,
    truncated: input.truncated,
    csv: toCsv(table, o.outDelimiter),
    json: toJson(table),
    vcf: hasContacts ? toVcf(table, kinds) : undefined,
  };
}
