import "server-only";
import { afterInvoiceCreated } from "@/lib/invoices/side-effects";
import { hasActiveAccess } from "@/lib/billing/access";
import { getSubscriptionStore } from "@/lib/billing/store";
import { getSystemRepo } from "@/lib/data/repo";
import { escapeHtml, renderNotice } from "@/lib/emails/templates";
import { canSendEmail, sendEmail } from "@/lib/emails/transactional";
import { appUrl, authMode } from "@/lib/env";
import { mockCollection, mockWrite } from "@/lib/mock/db";
import { formatCents } from "@/lib/money";
import { ownerEmail } from "@/lib/quotes/shared";
import { invoiceUrl, newPublicToken } from "@/lib/quotes/token";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { formatDate, todayISO } from "@/lib/time";
import { nextDocNumber, type InvoiceRow } from "@/lib/tools/invoice";
import { issuerOf } from "@/lib/tools/invoice-defaults";
import { comprobarAntesDeEmitir, trasEmitir } from "@/lib/verifactu/hooks";
import { frequencyLabel, invoiceFromTemplate, nextAfter, type RecurringInvoice } from "./core";

/**
 * Emite las facturas recurrentes que tocan hoy. Lo llama el cron del Worker
 * cada hora. Cada fila se «reclama» avanzando su next_date de forma
 * condicional, así dos ejecuciones a la vez no emiten la misma factura.
 */

const TABLE = "recurring_invoices";
const MAX_POR_EJECUCION = 200;

async function dueRows(today: string): Promise<RecurringInvoice[]> {
  if (authMode() === "supabase") {
    const { data, error } = await createSupabaseAdminClient()
      .from(TABLE)
      .select("*")
      .eq("active", true)
      .lte("next_date", today)
      .order("next_date")
      .limit(MAX_POR_EJECUCION);
    if (error) throw new Error(`[recurrentes] ${error.message}`);
    return (data ?? []) as RecurringInvoice[];
  }
  return (mockCollection(TABLE) as unknown as RecurringInvoice[]).filter((r) => r.active && r.next_date <= today).slice(0, MAX_POR_EJECUCION);
}

/** Cambia una fila solo si su next_date sigue siendo `expected`. Devuelve si lo hizo. */
async function patch(row: RecurringInvoice, expected: string, values: Partial<RecurringInvoice>): Promise<boolean> {
  if (authMode() === "supabase") {
    const { data, error } = await createSupabaseAdminClient()
      .from(TABLE)
      .update(values)
      .eq("id", row.id)
      .eq("user_id", row.user_id)
      .eq("next_date", expected)
      .select("id");
    if (error) throw new Error(`[recurrentes] ${error.message}`);
    return (data ?? []).length === 1;
  }
  return mockWrite((db) => {
    const r = (db.collections[TABLE] ?? []).find((x) => x.id === row.id && x.user_id === row.user_id);
    if (!r || r.next_date !== expected) return false;
    Object.assign(r, values);
    return true;
  });
}

export type RecurringSummary = { emitidas: number; omitidas: number; errores: number };

export async function runRecurringInvoices(now = new Date()): Promise<RecurringSummary> {
  const today = todayISO(now);
  const summary: RecurringSummary = { emitidas: 0, omitidas: 0, errores: 0 };
  for (const row of await dueRows(today)) {
    const next = nextAfter(row.next_date, row.frequency, today, row.anchor_day);
    // Reclamar: si otra ejecución ya la avanzó, no se hace nada.
    if (!(await patch(row, row.next_date, { next_date: next }))) continue;
    const at = new Date().toISOString();
    try {
      const sub = await getSubscriptionStore().getByUserId(row.user_id);
      if (!hasActiveAccess(sub)) {
        await patch(row, next, { last_run_at: at, last_error: "No se emitió: la suscripción no estaba activa." });
        summary.omitidas++;
        continue;
      }
      const repo = getSystemRepo(row.user_id);
      const src = await repo.get<InvoiceRow>("invoices", row.source_invoice_id);
      if (!src || src.kind !== "factura") {
        await patch(row, next, { active: false, last_run_at: at, last_error: "La factura plantilla ya no existe." });
        summary.omitidas++;
        continue;
      }
      const draft = invoiceFromTemplate(src, "", today);
      const problema = await comprobarAntesDeEmitir(row.user_id, { ...(draft as unknown as InvoiceRow), rectifica: null });
      if (problema) {
        // Se reintenta en la próxima hora cuando el usuario complete sus datos.
        await patch(row, next, { next_date: row.next_date, last_run_at: at, last_error: problema.slice(0, 500) });
        summary.errores++;
        continue;
      }
      let created: InvoiceRow | null = null;
      for (let attempt = 0; attempt < 2 && !created; attempt++) {
        try {
          const numbers = (await repo.list<Pick<InvoiceRow, "number">>("invoices")).map((d) => d.number);
          const number = nextDocNumber(numbers, "factura", Number(today.slice(0, 4)));
          created = await repo.insert<InvoiceRow>("invoices", {
            ...invoiceFromTemplate(src, number, today),
            ...(row.send_email && src.client.email ? { public_token: newPublicToken() } : {}),
          });
        } catch (err) {
          if (attempt === 1) throw err;
        }
      }
      if (!created) throw new Error("No se pudo crear la factura.");
      await afterInvoiceCreated(repo, created);
      try {
        await trasEmitir(row.user_id, created);
      } catch (err) {
        console.error("[recurrentes] VERI*FACTU:", err);
      }
      await patch(row, next, { runs: (row.runs ?? 0) + 1, last_invoice_id: created.id, last_run_at: at, last_error: null });
      summary.emitidas++;
      await notify(row, created, next).catch((err) => console.error("[recurrentes] aviso:", err));
    } catch (err) {
      console.error("[recurrentes]", row.id, err);
      // Se deja para la próxima hora.
      await patch(row, next, { next_date: row.next_date, last_run_at: at, last_error: "Error al emitir; se reintentará." }).catch(() => {});
      summary.errores++;
    }
  }
  return summary;
}

/** Aviso al autónomo y, si lo pidió, la factura a su cliente con el enlace para verla y pagarla. */
async function notify(row: RecurringInvoice, inv: InvoiceRow, next: string) {
  if (!canSendEmail()) return;
  const base = appUrl();
  const total = formatCents(inv.total_cents);
  const issuer = issuerOf(inv.issuer);
  const who = issuer.trade_name || issuer.name;
  const toClient = row.send_email && inv.client.email && inv.public_token;

  if (toClient) {
    const link = invoiceUrl(base, inv.public_token!);
    const mail = renderNotice({
      base,
      subject: `Factura ${inv.number} de ${who}`,
      pre: `Factura de ${total}.`,
      title: `Factura ${inv.number}`,
      paras: [
        `Hola${inv.client.name ? ` ${escapeHtml(inv.client.name)}` : ""}:`,
        `<strong>${escapeHtml(who)}</strong> te envía la factura <strong>${escapeHtml(inv.number)}</strong> por <strong>${escapeHtml(total)}</strong>${inv.due_date ? `, con vencimiento el ${escapeHtml(formatDate(inv.due_date))}` : ""}.`,
        "Puedes verla, descargarla en PDF y pagarla desde este enlace:",
      ],
      btn: "Ver y pagar la factura",
      url: link,
      note: issuer.email ? `Si tienes cualquier duda, responde a este email y le llegará a ${escapeHtml(who)}.` : undefined,
    });
    await sendEmail({
      to: [inv.client.email],
      replyTo: issuer.email || undefined,
      fromName: who,
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
      tag: "factura_recurrente_cliente",
      idempotencyKey: `recurrente-cliente-${inv.id}`,
    });
  }

  const to = await ownerEmail(row.user_id);
  if (!to) return;
  const mail = renderNotice({
    base,
    subject: `🔁 Factura ${inv.number} emitida automáticamente`,
    pre: `${total} a ${inv.client.name}.`,
    title: "Factura recurrente emitida",
    paras: [
      `Hemos emitido la factura <strong>${escapeHtml(inv.number)}</strong> a <strong>${escapeHtml(inv.client.name)}</strong> por <strong>${escapeHtml(total)}</strong>.`,
      toClient ? "Se la hemos enviado a tu cliente con el enlace para pagarla." : "Recuerda enviársela a tu cliente.",
      `Próxima emisión (${escapeHtml(frequencyLabel(row.frequency).toLowerCase())}): ${escapeHtml(formatDate(next))}.`,
    ],
    btn: "Ver la factura",
    url: `${base}/panel/facturas/${inv.id}`,
  });
  await sendEmail({ to: [to], subject: mail.subject, html: mail.html, text: mail.text, tag: "factura_recurrente", idempotencyKey: `recurrente-${inv.id}` });
}
