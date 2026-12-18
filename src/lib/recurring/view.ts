import "server-only";
import type { Repo } from "@/lib/data/repo";
import type { RecurringInvoice } from "./core";

/**
 * Facturas recurrentes del usuario. Si la tabla aún no existe (migración sin
 * aplicar) devuelve null y la interfaz oculta la función en vez de fallar.
 */
export async function listRecurring(repo: Repo): Promise<RecurringInvoice[] | null> {
  try {
    return await repo.list<RecurringInvoice>("recurring_invoices", { orderBy: "next_date" });
  } catch (err) {
    console.error("[recurrentes]", err);
    return null;
  }
}
