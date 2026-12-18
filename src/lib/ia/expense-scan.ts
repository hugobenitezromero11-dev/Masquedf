import { z } from "zod";
import { EXPENSE_CATEGORIES, EXPENSE_VAT_RATES } from "@/lib/tools/finance";

/** Tipos de archivo que aceptamos para leer un tique o una factura. */
export const SCAN_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "application/pdf"] as const;
export type ScanType = (typeof SCAN_TYPES)[number];
/** Tamaño máximo del archivo (ya comprimido en el navegador si es foto). */
export const SCAN_MAX_BYTES = 5 * 1024 * 1024;

export const SCAN_PROMPT = `Lee este tique o factura de un proveedor de un autónomo español y extrae los datos del gasto.
- proveedor: nombre comercial o razón social de quien emite el documento.
- nif_proveedor: NIF/CIF del emisor si aparece; si no, "".
- fecha: fecha de emisión en formato AAAA-MM-DD; si no se ve, "".
- total: importe total pagado (IVA incluido) en euros, con punto decimal.
- tipo_iva: tipo de IVA principal (21, 10, 4 o 0). Si hay varios, el de mayor importe. Si no se indica IVA, 0.
- base y cuota: base imponible y cuota de IVA en euros si aparecen; si no, 0.
- categoria: la que mejor encaje de la lista.
- concepto: qué se ha comprado, en pocas palabras (máximo 80 caracteres).
- legible: false si la imagen no es un tique o factura o no se puede leer.
No inventes datos: si algo no aparece, déjalo vacío o a 0.`;

/** Esquema JSON para la salida estructurada del modelo. */
export const SCAN_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["legible", "proveedor", "nif_proveedor", "fecha", "total", "tipo_iva", "base", "cuota", "categoria", "concepto"],
  properties: {
    legible: { type: "boolean" },
    proveedor: { type: "string" },
    nif_proveedor: { type: "string" },
    fecha: { type: "string" },
    total: { type: "number" },
    tipo_iva: { type: "number" },
    base: { type: "number" },
    cuota: { type: "number" },
    categoria: { type: "string", enum: [...EXPENSE_CATEGORIES] },
    concepto: { type: "string" },
  },
} as const;

const rawSchema = z.object({
  legible: z.boolean().catch(true),
  proveedor: z.string().catch(""),
  nif_proveedor: z.string().catch(""),
  fecha: z.string().catch(""),
  total: z.number().catch(0),
  tipo_iva: z.number().catch(0),
  base: z.number().catch(0),
  cuota: z.number().catch(0),
  categoria: z.string().catch("Otros"),
  concepto: z.string().catch(""),
});

/** Lo que devolvemos al formulario de gastos, ya limpio. */
export type ScannedExpense = {
  legible: boolean;
  proveedor: string;
  nif: string;
  /** AAAA-MM-DD */
  fecha: string;
  /** Total en céntimos (IVA incluido). */
  totalCents: number;
  /** 0, 4, 10 o 21 */
  iva: number;
  categoria: string;
  concepto: string;
  /** Texto sugerido para la descripción del movimiento (máx. 200). */
  descripcion: string;
};

const clean = (s: string, max: number) => s.replace(/\s+/g, " ").trim().slice(0, max);

function validDate(s: string, today: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.trim());
  if (!m) return today;
  const d = new Date(`${m[1]}-${m[2]}-${m[3]}T12:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== `${m[1]}-${m[2]}-${m[3]}`) return today;
  // Fechas futuras o de hace más de 5 años: casi seguro una mala lectura.
  const year = Number(m[1]);
  if (s > today || year < Number(today.slice(0, 4)) - 5) return today;
  return s.trim();
}

/** Valida y normaliza la respuesta del modelo. Nunca lanza. */
export function normalizeScan(input: unknown, today: string): ScannedExpense {
  const r = rawSchema.parse(input && typeof input === "object" ? input : {});
  const proveedor = clean(r.proveedor, 80);
  const concepto = clean(r.concepto, 80);
  let total = Number.isFinite(r.total) && r.total > 0 ? r.total : 0;
  if (!total && r.base > 0) total = r.base + Math.max(0, r.cuota);
  const totalCents = Math.min(Math.round(total * 100), 99_999_999);
  const iva = (EXPENSE_VAT_RATES as readonly number[]).includes(Math.round(r.tipo_iva)) ? Math.round(r.tipo_iva) : 0;
  const categoria = (EXPENSE_CATEGORIES as readonly string[]).includes(r.categoria) ? r.categoria : "Otros";
  const descripcion = clean([proveedor, concepto].filter(Boolean).join(" — "), 200);
  return {
    legible: r.legible && totalCents > 0,
    proveedor,
    nif: clean(r.nif_proveedor, 20).toUpperCase(),
    fecha: validDate(r.fecha, today),
    totalCents,
    iva,
    categoria,
    concepto,
    descripcion,
  };
}

/** Resultado de ejemplo para el modo de prueba (sin gastar IA). */
export function sampleScan(today: string): ScannedExpense {
  return normalizeScan(
    {
      legible: true,
      proveedor: "Papelería Central S.L.",
      nif_proveedor: "B12345678",
      fecha: today,
      total: 36.3,
      tipo_iva: 21,
      base: 30,
      cuota: 6.3,
      categoria: "Material y suministros",
      concepto: "Folios y tóner",
    },
    today,
  );
}
