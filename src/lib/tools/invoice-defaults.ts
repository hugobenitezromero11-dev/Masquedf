import { centsToInput } from "@/lib/money";
import { addDays } from "@/lib/time";
import { taxOf, type DocKind, type InvoiceRow, type Issuer, type Party, type TaxKind } from "./invoice";
import { brandOf } from "./invoice-brand";

export type InvoiceFormDefaults = {
  id?: string;
  kind: DocKind;
  number: string;
  issue_date: string;
  due_date: string;
  issuer: Issuer;
  client: Party;
  lines: Array<{ description: string; quantity: string; unit_price: string }>;
  tax: TaxKind;
  vat_rate: number;
  irpf_rate: number;
  notes: string;
  /** Solo en rectificativas: la factura que se corrige. */
  rectifica?: { number: string; issue_date: string } | null;
  /** Campos ocultos extra (p. ej. las horas de un proyecto que se facturan). */
  extra?: Record<string, string>;
};

const emptyParty: Party = { name: "", tax_id: "", address: "", email: "" };

/** Datos del emisor con la marca completada (los documentos antiguos no la tienen). */
export const issuerOf = (p: Partial<Issuer> | null | undefined): Issuer => ({
  name: p?.name ?? "",
  tax_id: p?.tax_id ?? "",
  address: p?.address ?? "",
  email: p?.email ?? "",
  ...brandOf(p),
});

/** Valores para editar un documento existente. */
export function defaultsFromDoc(doc: InvoiceRow): InvoiceFormDefaults {
  return {
    id: doc.id,
    kind: doc.kind,
    number: doc.number,
    issue_date: doc.issue_date,
    due_date: doc.due_date ?? "",
    issuer: issuerOf(doc.issuer),
    client: doc.client,
    lines: doc.lines.map((l) => ({
      description: l.description,
      quantity: String(l.quantity).replace(".", ","),
      unit_price: centsToInput(l.unit_price_cents),
    })),
    tax: taxOf(doc),
    vat_rate: doc.vat_rate,
    irpf_rate: doc.irpf_rate,
    notes: doc.notes,
  };
}

/**
 * Valores para un documento nuevo: número correlativo, fecha de hoy, datos de
 * emisor del último documento y, si se duplica, el contenido del original.
 */
export function defaultsForNew(opts: {
  kind: DocKind;
  number: string;
  today: string;
  last?: InvoiceRow | null;
  copyFrom?: InvoiceRow | null;
  fallbackEmail: string;
  /** Rectificativa de esta factura: copia sus datos y niega sus líneas. */
  rectifies?: InvoiceRow | null;
}): InvoiceFormDefaults {
  const { kind, number, today, last, fallbackEmail, rectifies } = opts;
  const copyFrom = rectifies ?? opts.copyFrom;
  return {
    kind,
    number,
    issue_date: today,
    due_date: addDays(today, 30),
    issuer: issuerOf(copyFrom?.issuer ?? last?.issuer ?? { ...emptyParty, email: fallbackEmail }),
    client: copyFrom?.client ?? emptyParty,
    lines: rectifies
      ? rectifies.lines.map((l) => ({
          description: `Anula: ${l.description}`.slice(0, 300),
          quantity: String(l.quantity).replace(".", ","),
          unit_price: centsToInput(-l.unit_price_cents),
        }))
      : copyFrom
        ? defaultsFromDoc(copyFrom).lines
        : [],
    tax: taxOf(copyFrom ?? last ?? {}),
    vat_rate: copyFrom?.vat_rate ?? last?.vat_rate ?? 21,
    irpf_rate: copyFrom?.irpf_rate ?? last?.irpf_rate ?? 15,
    notes: rectifies ? `Rectifica la factura ${rectifies.number} del ${rectifies.issue_date.split("-").reverse().join("/")}. Motivo: ` : (copyFrom?.notes ?? last?.notes ?? ""),
    rectifica: rectifies ? { number: rectifies.number, issue_date: rectifies.issue_date } : null,
  };
}
