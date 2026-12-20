import "server-only";
import type { Repo } from "@/lib/data/repo";
import { num, stockOutFor, type Product } from "@/lib/inventory/core";
import type { TimeEntry } from "@/lib/projects/core";
import type { InvoiceRow } from "@/lib/tools/invoice";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Tras emitir una factura: marca como facturadas las horas de proyecto que se
 * han cobrado en ella y descuenta del inventario los productos vendidos.
 * Nunca hace fallar la factura (ya está creada): los errores solo se registran.
 */
export async function afterInvoiceCreated(repo: Repo, invoice: InvoiceRow, timeEntryIds = "", leadId = "") {
  if (invoice.kind === "presupuesto") {
    // Presupuesto hecho desde el CRM: el contacto pasa a «Presupuesto enviado».
    if (UUID.test(leadId)) {
      try {
        await repo.update("crm_leads", leadId, { stage: "propuesta", updated_at: new Date().toISOString() });
      } catch (err) {
        console.error("[presupuesto] No se pudo actualizar el CRM", err);
      }
    }
    return;
  }
  if (invoice.kind !== "factura") return;
  try {
    const ids = timeEntryIds.split(",").map((s) => s.trim()).filter((s) => UUID.test(s)).slice(0, 500);
    for (const id of ids) {
      const entry = await repo.get<TimeEntry>("time_entries", id);
      if (entry && !entry.invoice_id) await repo.update("time_entries", id, { invoice_id: invoice.id });
    }
  } catch (err) {
    console.error("[factura] No se pudieron marcar las horas como facturadas", err);
  }
  try {
    const products = await repo.list<Product>("products");
    if (!products.length) return;
    for (const move of stockOutFor(invoice.lines, products)) {
      const p = products.find((x) => x.id === move.product_id)!;
      await repo.insert("stock_moves", { product_id: p.id, qty: move.qty, reason: `Factura ${invoice.number}`, invoice_id: invoice.id });
      await repo.update("products", p.id, { stock: num(p.stock) + move.qty });
    }
  } catch (err) {
    console.error("[factura] No se pudo actualizar el inventario", err);
  }
}
