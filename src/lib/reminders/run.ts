import "server-only";
import { hasActiveAccess } from "@/lib/billing/access";
import { getSubscriptionStore } from "@/lib/billing/store";
import { getSystemRepo, type Repo } from "@/lib/data/repo";
import { escapeHtml, renderNotice } from "@/lib/emails/templates";
import { canSendEmail, sendEmail } from "@/lib/emails/transactional";
import { appUrl, authMode } from "@/lib/env";
import { mockCollection, mockWrite } from "@/lib/mock/db";
import { formatCents } from "@/lib/money";
import { ownerEmail } from "@/lib/quotes/shared";
import { invoiceUrl, newPublicToken } from "@/lib/quotes/token";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { formatDate, todayISO } from "@/lib/time";
import type { InvoiceRow } from "@/lib/tools/invoice";
import { issuerOf } from "@/lib/tools/invoice-defaults";
import { daysOverdue, MAX_REMINDERS, nextReminderDate, reminderText, type InvoiceReminder } from "./core";

/**
 * Envía los recordatorios de pago que tocan hoy. Lo llama el cron del Worker
 * cada hora. Cada fila se «reclama» subiendo su contador `sent` de forma
 * condicional, así dos ejecuciones a la vez no mandan el mismo aviso.
 */

const TABLE = "invoice_reminders";
const MAX_POR_EJECUCION = 200;

async function dueRows(today: string): Promise<InvoiceReminder[]> {
  if (authMode() === "supabase") {
    const { data, error } = await createSupabaseAdminClient()
      .from(TABLE)
      .select("*")
      .eq("active", true)
      .lte("next_date", today)
      .order("next_date")
      .limit(MAX_POR_EJECUCION);
    if (error) throw new Error(`[impagos] ${error.message}`);
    return (data ?? []) as InvoiceReminder[];
  }
  return (mockCollection(TABLE) as unknown as InvoiceReminder[]).filter((r) => r.active && r.next_date <= today).slice(0, MAX_POR_EJECUCION);
}

/** Cambia una fila solo si su contador `sent` sigue siendo `expected`. Devuelve si lo hizo. */
async function patch(row: InvoiceReminder, expected: number, values: Partial<InvoiceReminder>): Promise<boolean> {
  if (authMode() === "supabase") {
    const { data, error } = await createSupabaseAdminClient()
      .from(TABLE)
      .update(values)
      .eq("id", row.id)
      .eq("user_id", row.user_id)
      .eq("sent", expected)
      .select("id");
    if (error) throw new Error(`[impagos] ${error.message}`);
    return (data ?? []).length === 1;
  }
  return mockWrite((db) => {
    const r = (db.collections[TABLE] ?? []).find((x) => x.id === row.id && x.user_id === row.user_id);
    if (!r || r.sent !== expected) return false;
    Object.assign(r, values);
    return true;
  });
}

/** ¿Se puede reclamar esta factura? Devuelve el motivo si no. */
export function cannotRemind(inv: InvoiceRow | null): string | null {
  if (!inv || inv.kind !== "factura") return "La factura ya no existe.";
  if (inv.status !== "pendiente") return inv.status === "pagada" ? "La factura ya está pagada." : "La factura está anulada.";
  if (!inv.due_date) return "La factura no tiene fecha de vencimiento.";
  if (!inv.client?.email) return "Tu cliente no tiene email en esta factura.";
  return null;
}

/**
 * Manda el siguiente aviso de una factura (el cron o el botón «Reclamar ahora»).
 * La fila ya debe estar reclamada (contador subido); aquí solo se envía.
 */
async function deliver(repo: Repo, row: InvoiceReminder, inv: InvoiceRow, stage: number, today: string) {
  let token = inv.public_token;
  if (!token) {
    token = newPublicToken();
    await repo.update<InvoiceRow>("invoices", inv.id, { public_token: token });
  }
  const base = appUrl();
  const issuer = issuerOf(inv.issuer);
  const who = issuer.trade_name || issuer.name || "tu proveedor";
  const t = reminderText(stage, {
    who: escapeHtml(who),
    client: escapeHtml(inv.client.name),
    number: escapeHtml(inv.number),
    total: escapeHtml(formatCents(inv.total_cents)),
    due: escapeHtml(formatDate(inv.due_date)),
    days: daysOverdue(inv.due_date, today),
  });
  const mail = renderNotice({
    base,
    subject: t.subject,
    pre: `Factura ${inv.number} · ${formatCents(inv.total_cents)}`,
    title: t.title,
    paras: t.paras,
    btn: t.btn,
    url: invoiceUrl(base, token),
    note: issuer.email ? `Si tienes cualquier duda, responde a este email y le llegará a ${escapeHtml(who)}.` : undefined,
  });
  await sendEmail({
    to: [inv.client.email],
    replyTo: issuer.email || undefined,
    fromName: who,
    subject: mail.subject,
    html: mail.html,
    text: mail.text,
    tag: "impago_cliente",
    idempotencyKey: `impago-${row.id}-${stage}`,
  });
  if (stage >= MAX_REMINDERS) await notifyOwner(row, inv).catch((err) => console.error("[impagos] aviso:", err));
}

/** Tras el último aviso: se lo contamos al autónomo y le ofrecemos la carta de reclamación. */
async function notifyOwner(row: InvoiceReminder, inv: InvoiceRow) {
  const to = await ownerEmail(row.user_id);
  if (!to) return;
  const base = appUrl();
  const total = formatCents(inv.total_cents);
  const mail = renderNotice({
    base,
    subject: `⚠️ ${inv.client.name || "Tu cliente"} sigue sin pagar la factura ${inv.number}`,
    pre: `${total} pendientes tras 3 avisos.`,
    title: "Hemos enviado el último aviso",
    paras: [
      `Tu cliente <strong>${escapeHtml(inv.client.name || inv.client.email)}</strong> ha recibido 3 avisos y la factura <strong>${escapeHtml(inv.number)}</strong> por <strong>${escapeHtml(total)}</strong> sigue pendiente.`,
      "El último aviso le da 10 días para pagar. Si no lo hace, en la factura tienes una <strong>carta de reclamación</strong> lista para descargar y enviársela (por burofax si quieres que quede constancia).",
      "Si te paga, márcala como pagada y no le llegarán más avisos.",
    ],
    btn: "Ver la factura",
    url: `${base}/panel/facturas/${inv.id}`,
  });
  await sendEmail({ to: [to], subject: mail.subject, html: mail.html, text: mail.text, tag: "impago_autonomo", idempotencyKey: `impago-fin-${row.id}` });
}

/** Sube el contador y fija la fecha del siguiente aviso. Devuelve el número de aviso o null si otro ya lo hizo. */
async function claim(row: InvoiceReminder, inv: InvoiceRow, today: string): Promise<number | null> {
  const stage = row.sent + 1;
  const next = nextReminderDate(inv.due_date, stage, today, today);
  const ok = await patch(row, row.sent, { sent: stage, next_date: next ?? row.next_date, active: next !== null, last_sent_at: new Date().toISOString(), last_error: null });
  return ok ? stage : null;
}

export type RemindersSummary = { enviados: number; omitidos: number; errores: number };

export async function runInvoiceReminders(now = new Date()): Promise<RemindersSummary> {
  const today = todayISO(now);
  const summary: RemindersSummary = { enviados: 0, omitidos: 0, errores: 0 };
  if (!canSendEmail()) return summary;
  for (const row of await dueRows(today)) {
    if (row.sent >= MAX_REMINDERS) {
      await patch(row, row.sent, { active: false }).catch(() => {});
      continue;
    }
    try {
      const sub = await getSubscriptionStore().getByUserId(row.user_id);
      if (!hasActiveAccess(sub)) {
        summary.omitidos++;
        continue;
      }
      const repo = getSystemRepo(row.user_id);
      const inv = await repo.get<InvoiceRow>("invoices", row.invoice_id);
      const why = cannotRemind(inv);
      if (why) {
        await patch(row, row.sent, { active: false, last_error: why });
        summary.omitidos++;
        continue;
      }
      const stage = await claim(row, inv!, today);
      if (!stage) continue;
      try {
        await deliver(repo, row, inv!, stage, today);
        summary.enviados++;
      } catch (err) {
        console.error("[impagos]", row.id, err);
        // Se deshace para reintentarlo en la próxima hora.
        await patch(row, stage, { sent: row.sent, next_date: row.next_date, active: true, last_error: "No se pudo enviar el aviso; se reintentará." }).catch(() => {});
        summary.errores++;
      }
    } catch (err) {
      console.error("[impagos]", row.id, err);
      summary.errores++;
    }
  }
  return summary;
}

/** «Reclamar ahora»: manda ya el siguiente aviso de una factura del usuario. */
export async function remindNow(repo: Repo, row: InvoiceReminder, inv: InvoiceRow): Promise<{ ok: true; stage: number } | { ok: false; error: string }> {
  if (!canSendEmail()) return { ok: false, error: "El envío de emails no está disponible ahora mismo." };
  const why = cannotRemind(inv);
  if (why) return { ok: false, error: why };
  if (row.sent >= MAX_REMINDERS) return { ok: false, error: "Ya se han enviado los 3 avisos. Descarga la carta de reclamación." };
  const today = todayISO();
  const stage = await claim(row, inv, today);
  if (!stage) return { ok: false, error: "Se acaba de enviar un aviso. Prueba en un momento." };
  try {
    await deliver(repo, row, inv, stage, today);
    return { ok: true, stage };
  } catch (err) {
    console.error("[impagos]", row.id, err);
    await patch(row, stage, { sent: row.sent, next_date: row.next_date, active: row.active, last_error: null }).catch(() => {});
    return { ok: false, error: "No se pudo enviar el aviso. Inténtalo de nuevo en unos minutos." };
  }
}
