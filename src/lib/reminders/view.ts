import "server-only";
import type { Repo } from "@/lib/data/repo";
import type { InvoiceReminder } from "./core";

/**
 * Recordatorios de impago del usuario. Si la tabla aún no existe (migración sin
 * aplicar) devuelve null y la interfaz oculta la función en vez de fallar.
 */
export async function listReminders(repo: Repo): Promise<InvoiceReminder[] | null> {
  try {
    return await repo.list<InvoiceReminder>("invoice_reminders");
  } catch (err) {
    console.error("[impagos]", err);
    return null;
  }
}
