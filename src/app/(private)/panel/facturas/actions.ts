"use server";

import { z } from "zod";
import type { ActionResult } from "@/lib/action-result";
import { subscriberAction } from "@/lib/server/action-helpers";
import { idSchema } from "@/lib/validation/common";
import { parseAmountToCents } from "@/lib/money";
import { todayISO } from "@/lib/time";
import {
  computeTotals,
  invoiceInputSchema,
  nextDocNumber,
  STATUSES,
  taxOf,
  type InvoiceRow,
} from "@/lib/tools/invoice";

const PATHS = ["/panel/facturas", "/panel"];

function parseQuantity(s: unknown): number {
  const v = typeof s === "string" ? s.trim().replace(",", ".") : "";
  return /^\d+(\.\d{1,3})?$/.test(v) ? Number(v) : Number.NaN;
}

/** Las líneas llegan como JSON desde el formulario y se validan aquí. */
function parseLines(raw: FormDataEntryValue | null): unknown {
  if (typeof raw !== "string" || raw.length > 100_000) return [];
  try {
    const arr = JSON.parse(raw) as unknown;
    if (!Array.isArray(arr)) return [];
    return arr.slice(0, 101).map((l: Record<string, unknown>) => ({
      description: typeof l?.description === "string" ? l.description : "",
      quantity: parseQuantity(l?.quantity),
      unit_price_cents: parseAmountToCents(typeof l?.unit_price === "string" ? l.unit_price : "") ?? Number.NaN,
    }));
  } catch {
    return [];
  }
}

function invoiceInput(fd: FormData) {
  const party = (p: string) => ({
    name: fd.get(`${p}.name`) ?? "",
    tax_id: fd.get(`${p}.tax_id`) ?? "",
    address: fd.get(`${p}.address`) ?? "",
    email: (fd.get(`${p}.email`) as string | null)?.trim() ?? "",
  });
  return {
    kind: fd.get("kind"),
    number: fd.get("number") ?? "",
    issue_date: fd.get("issue_date") ?? "",
    due_date: fd.get("due_date") ?? "",
    issuer: {
      ...party("issuer"),
      ...Object.fromEntries(
        ["trade_name", "phone", "website", "iban", "logo", "color", "template", "footer"].map((k) => [
          k,
          (fd.get(`issuer.${k}`) as string | null) ?? undefined,
        ]),
      ),
    },
    client: party("client"),
    lines: parseLines(fd.get("lines")),
    tax: fd.get("tax") ?? "iva",
    vat_rate: fd.get("vat_rate"),
    irpf_rate: fd.get("irpf_rate"),
    notes: fd.get("notes") ?? "",
  };
}

export async function saveInvoice(_: ActionResult, fd: FormData) {
  const editingId = fd.get("id");
  return subscriberAction(fd, invoiceInputSchema, invoiceInput(fd), async (data, { repo }) => {
    const all = await repo.list<Pick<InvoiceRow, "id" | "number">>("invoices");
    if (all.some((d) => d.number === data.number && d.id !== editingId)) {
      return { ok: false, error: "Ya existe un documento con ese número.", fieldErrors: { number: "Número repetido." } };
    }
    const totals = computeTotals(data.lines, data.vat_rate, data.irpf_rate);
    const { tax, ...rest } = data;
    const row = { ...rest, due_date: data.due_date || null, ...totals, updated_at: new Date().toISOString() };
    if (typeof editingId === "string" && editingId) {
      const id = idSchema.parse(editingId);
      const existing = await repo.get<InvoiceRow>("invoices", id);
      if (!existing) return { ok: false, error: "El documento no existe." };
      // La columna «tax» solo se escribe si hace falta: así las facturas con IVA
      // siguen guardándose aunque la migración del IGIC aún no esté aplicada.
      if (tax === "igic" || "tax" in existing) Object.assign(row, { tax });
      const updated = await repo.update<InvoiceRow>("invoices", id, row);
      if (!updated) return { ok: false, error: "El documento no existe." };
      return { ok: true, redirectTo: `/panel/facturas/${id}` };
    }
    const created = await repo.insert<InvoiceRow>("invoices", { ...row, ...(tax === "igic" ? { tax } : {}), status: "pendiente" });
    return { ok: true, redirectTo: `/panel/facturas/${created.id}` };
  }, PATHS);
}

export async function setInvoiceStatus(_: ActionResult, fd: FormData) {
  const schema = z.object({ id: idSchema, status: z.string() });
  return subscriberAction(fd, schema, { id: fd.get("id"), status: fd.get("status") }, async ({ id, status }, { repo }) => {
    const doc = await repo.get<InvoiceRow>("invoices", id);
    if (!doc) return { ok: false, error: "El documento no existe." };
    if (!STATUSES[doc.kind].includes(status)) return { ok: false, error: "Estado no válido." };
    await repo.update("invoices", id, { status, updated_at: new Date().toISOString() });
  }, PATHS);
}

export async function deleteInvoice(_: ActionResult, fd: FormData) {
  return subscriberAction(fd, z.object({ id: idSchema }), { id: fd.get("id") }, async ({ id }, { repo }) => {
    await repo.remove("invoices", id);
    return { ok: true, redirectTo: "/panel/facturas" };
  }, PATHS);
}

/** Crea una factura nueva a partir de un presupuesto. */
export async function convertQuoteToInvoice(_: ActionResult, fd: FormData) {
  return subscriberAction(fd, z.object({ id: idSchema }), { id: fd.get("id") }, async ({ id }, { repo }) => {
    const quote = await repo.get<InvoiceRow>("invoices", id);
    if (!quote || quote.kind !== "presupuesto") return { ok: false, error: "Presupuesto no encontrado." };
    const all = await repo.list<Pick<InvoiceRow, "number">>("invoices");
    const today = todayISO();
    const number = nextDocNumber(all.map((d) => d.number), "factura", Number(today.slice(0, 4)));
    const created = await repo.insert<InvoiceRow>("invoices", {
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
    });
    if (quote.status === "pendiente") await repo.update("invoices", id, { status: "aceptado" });
    return { ok: true, redirectTo: `/panel/facturas/${created.id}` };
  }, PATHS);
}
