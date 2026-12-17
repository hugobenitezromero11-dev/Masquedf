import { z } from "zod";
import { roundCents } from "@/lib/money";
import { brandSchema, type Brand } from "./invoice-brand";

export const VAT_RATES = [21, 10, 4, 0] as const;
/** IGIC de Canarias: general 7 %, reducido 3 % y tipo cero. */
export const IGIC_RATES = [7, 3, 0] as const;
export const IRPF_RATES = [0, 7, 15, 19] as const;

/** Impuesto indirecto de la factura: IVA (península y Baleares) o IGIC (Canarias). */
export type TaxKind = "iva" | "igic";
export const TAX_KINDS = ["iva", "igic"] as const;
export const TAX_RATES: Record<TaxKind, readonly number[]> = { iva: VAT_RATES, igic: IGIC_RATES };
export const TAX_LABEL: Record<TaxKind, string> = { iva: "IVA", igic: "IGIC" };
/** Tipo que se pone al cambiar de impuesto. */
export const TAX_DEFAULT_RATE: Record<TaxKind, number> = { iva: 21, igic: 7 };
/** Los documentos antiguos no tienen impuesto guardado: son de IVA. */
export const taxOf = (d: { tax?: string | null }): TaxKind => (d.tax === "igic" ? "igic" : "iva");
export type DocKind = "factura" | "presupuesto";
export const STATUSES: Record<DocKind, readonly string[]> = {
  factura: ["pendiente", "pagada", "anulada"],
  presupuesto: ["pendiente", "aceptado", "rechazado"],
};
export const STATUS_LABEL: Record<string, string> = {
  pendiente: "Pendiente",
  pagada: "Pagada",
  anulada: "Anulada",
  aceptado: "Aceptado",
  rechazado: "Rechazado",
};

export type InvoiceLine = { description: string; quantity: number; unit_price_cents: number };
export type Party = { name: string; tax_id: string; address: string; email: string };
/** Emisor: sus datos fiscales y, opcionalmente, su marca (logo, color, plantilla…). */
export type Issuer = Party & Brand;

export type Totals = {
  subtotal_cents: number;
  vat_cents: number;
  irpf_cents: number;
  total_cents: number;
};

export function lineTotalCents(line: InvoiceLine): number {
  return roundCents(line.quantity * line.unit_price_cents);
}

/**
 * Base imponible = suma de líneas (cada una redondeada a céntimo).
 * IVA y retención de IRPF se calculan sobre la base y se redondean.
 * Total = base + IVA − IRPF.
 */
export function computeTotals(lines: InvoiceLine[], vatRate: number, irpfRate: number): Totals {
  const subtotal = lines.reduce((acc, l) => acc + lineTotalCents(l), 0);
  const vat = roundCents((subtotal * vatRate) / 100);
  const irpf = roundCents((subtotal * irpfRate) / 100);
  return { subtotal_cents: subtotal, vat_cents: vat, irpf_cents: irpf, total_cents: subtotal + vat - irpf };
}

/** Siguiente número correlativo: F-2026-0001 / P-2026-0001 (y R-2026-0001 para rectificativas). */
export function nextDocNumber(existing: string[], kind: DocKind, year: number, serie?: "R"): string {
  const prefix = `${serie ?? (kind === "factura" ? "F" : "P")}-${year}-`;
  const max = existing
    .filter((n) => n.startsWith(prefix))
    .map((n) => Number.parseInt(n.slice(prefix.length), 10))
    .filter(Number.isFinite)
    .reduce((a, b) => Math.max(a, b), 0);
  return `${prefix}${String(max + 1).padStart(4, "0")}`;
}

const text = (max: number) => z.string().trim().max(max, { error: `Máximo ${max} caracteres.` });

export const partySchema = z.object({
  name: text(160).min(1, { error: "El nombre es obligatorio." }),
  tax_id: text(30),
  address: text(300),
  email: z.union([z.literal(""), z.email({ error: "Email no válido." }).max(254)]),
});

export const issuerSchema = partySchema.extend(brandSchema.shape);

export const lineSchema = z.object({
  description: text(300).min(1, { error: "Cada línea necesita una descripción." }),
  quantity: z
    .number({ error: "Cantidad no válida." })
    .positive({ error: "La cantidad debe ser mayor que 0." })
    .max(1_000_000),
  unit_price_cents: z
    .number({ error: "Precio no válido." })
    .int()
    .min(-100_000_000)
    .max(100_000_000),
});

export const invoiceInputSchema = z
  .object({
    kind: z.enum(["factura", "presupuesto"]),
    number: text(40).min(1, { error: "El número es obligatorio." }),
    issue_date: z.iso.date({ error: "Fecha no válida." }),
    due_date: z.union([z.literal(""), z.iso.date({ error: "Fecha no válida." })]),
    issuer: issuerSchema,
    client: partySchema,
    lines: z.array(lineSchema).min(1, { error: "Añade al menos una línea." }).max(100),
    tax: z.enum(TAX_KINDS).default("iva"),
    vat_rate: z.coerce.number().refine((v) => [...VAT_RATES, ...IGIC_RATES].includes(v as never), {
      error: "Tipo de IVA no válido.",
    }),
    irpf_rate: z.coerce.number().refine((v) => (IRPF_RATES as readonly number[]).includes(v), {
      error: "Retención no válida.",
    }),
    notes: text(2000),
    /** Factura rectificativa: número y fecha de la factura que corrige. */
    rectifica: z
      .object({ number: text(40).min(1), issue_date: z.iso.date() })
      .nullable()
      .default(null),
  })
  .refine((d) => TAX_RATES[d.tax].includes(d.vat_rate), {
    path: ["vat_rate"],
    error: "Ese tipo no existe para el impuesto elegido.",
  })
  .refine((d) => !d.due_date || d.due_date >= d.issue_date, {
    path: ["due_date"],
    error: "El vencimiento no puede ser anterior a la fecha de emisión.",
  });

export type InvoiceInput = z.infer<typeof invoiceInputSchema>;

export type InvoiceRow = Omit<InvoiceInput, "tax" | "rectifica"> & {
    /** Solo en facturas rectificativas. */
    rectifica?: InvoiceInput["rectifica"];
    /** Falta en los documentos creados antes de añadir el IGIC: usa taxOf(). */
    tax?: TaxKind;
    /** Presupuestos: enlace público, aceptación y factura creada al aceptarlo. */
    public_token?: string | null;
    accepted_at?: string | null;
    accepted_name?: string | null;
    invoice_id?: string | null;
  } &
  Totals & {
    id: string;
    user_id: string;
    status: string;
    created_at: string;
    updated_at?: string;
  };

/**
 * Factura nueva (pendiente) con los datos de un presupuesto. La usan el botón
 * «Convertir en factura» y la aceptación del cliente desde el enlace público.
 */
export function invoiceFromQuote(quote: InvoiceRow, number: string, today: string): Record<string, unknown> {
  return {
    kind: "factura",
    number,
    issue_date: today,
    due_date: null,
    issuer: quote.issuer,
    client: quote.client,
    lines: quote.lines,
    ...(taxOf(quote) === "igic" ? { tax: "igic" as const } : {}),
    vat_rate: quote.vat_rate,
    irpf_rate: quote.irpf_rate,
    notes: quote.notes ? `${quote.notes}\n\nSegún presupuesto ${quote.number}.` : `Según presupuesto ${quote.number}.`,
    subtotal_cents: quote.subtotal_cents,
    vat_cents: quote.vat_cents,
    irpf_cents: quote.irpf_cents,
    total_cents: quote.total_cents,
    status: "pendiente",
    updated_at: new Date().toISOString(),
  };
}
