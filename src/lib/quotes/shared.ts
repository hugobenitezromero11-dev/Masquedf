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
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { todayISO } from "@/lib/time";
import { invoiceFromQuote, nextDocNumber, type InvoiceRow } from "@/lib/tools/invoice";
import { comprobarAntesDeEmitir, trasEmitir } from "@/lib/verifactu/hooks";
import { PUBLIC_TOKEN_RE } from "./token";

/**
 * Presupuestos compartidos por enlace: el cliente los ve sin cuenta, los
 * descarga en PDF y los acepta con un clic. El enlace es un secreto de 192
 * bits; solo da acceso a ese presupuesto y solo mientras el emisor lo comparta
 * y tenga la suscripción activa.
 */

export type QuoteState = "pendiente" | "aceptado" | "rechazado" | "caducado";

export function quoteState(q: Pick<InvoiceRow, "status" | "due_date">, today = todayISO()): QuoteState {
  if (q.status === "aceptado" || q.status === "rechazado") return q.status;
  return q.due_date && q.due_date < today ? "caducado" : "pendiente";
}

async function findShared(token: string, kind: InvoiceRow["kind"]): Promise<InvoiceRow | null> {
  if (!PUBLIC_TOKEN_RE.test(token)) return null;
  let doc: InvoiceRow | null = null;
  if (authMode() === "supabase") {
    const { data, error } = await createSupabaseAdminClient()
      .from("invoices")
      .select("*")
      .eq("public_token", token)
      .eq("kind", kind)
      .maybeSingle();
    if (error) {
      console.error(`[${kind}]`, error.message);
      return null;
    }
    doc = (data as InvoiceRow | null) ?? null;
  } else if (authMode() === "mock") {
    doc = (mockCollection("invoices").find((r) => r.public_token === token && r.kind === kind) as InvoiceRow | undefined) ?? null;
    if (doc) doc = structuredClone(doc);
  }
  if (!doc) return null;
  // Si el emisor ya no tiene suscripción, el enlace deja de funcionar.
  const sub = await getSubscriptionStore().getByUserId(doc.user_id);
  return hasActiveAccess(sub) ? doc : null;
}

/** Presupuesto compartido con ese enlace, o null. */
export const findSharedQuote = (token: string) => findShared(token, "presupuesto");

/** Factura compartida con ese enlace (para verla y pagarla), o null si está anulada. */
export async function findSharedInvoice(token: string): Promise<InvoiceRow | null> {
  const doc = await findShared(token, "factura");
  return doc && doc.status !== "anulada" ? doc : null;
}

/** Marca el presupuesto como aceptado solo si seguía pendiente (evita dobles clics). */
async function claim(quote: InvoiceRow, name: string): Promise<boolean> {
  const values = { status: "aceptado", accepted_at: new Date().toISOString(), accepted_name: name || null, updated_at: new Date().toISOString() };
  if (authMode() === "supabase") {
    const { data, error } = await createSupabaseAdminClient()
      .from("invoices")
      .update(values)
      .eq("id", quote.id)
      .eq("user_id", quote.user_id)
      .eq("status", "pendiente")
      .select("id");
    if (error) throw new Error(`[presupuesto] ${error.message}`);
    return (data ?? []).length === 1;
  }
  return mockWrite((db) => {
    const row = (db.collections.invoices ?? []).find((r) => r.id === quote.id && r.user_id === quote.user_id);
    if (!row || row.status !== "pendiente") return false;
    Object.assign(row, values);
    return true;
  });
}

export async function ownerEmail(userId: string): Promise<string | null> {
  if (authMode() === "supabase") {
    const { data } = await createSupabaseAdminClient().from("profiles").select("email").eq("id", userId).maybeSingle();
    return (data?.email as string | undefined) || null;
  }
  return (mockCollection("users").find((u) => u.id === userId)?.email as string | undefined) ?? null;
}

export type AcceptResult = { ok: true } | { ok: false; error: string };

/**
 * El cliente acepta: el presupuesto pasa a «Aceptado», se crea la factura
 * (pendiente) y se avisa al emisor por email.
 */
export async function acceptSharedQuote(token: string, name: string): Promise<AcceptResult> {
  const quote = await findSharedQuote(token);
  if (!quote) return { ok: false, error: "Este presupuesto ya no está disponible." };
  const state = quoteState(quote);
  if (state === "aceptado") return { ok: true };
  if (state === "rechazado") return { ok: false, error: "Este presupuesto ya no está vigente. Pide uno nuevo a quien te lo envió." };
  if (state === "caducado") return { ok: false, error: "Este presupuesto ha caducado. Pide uno actualizado a quien te lo envió." };
  if (!(await claim(quote, name))) return { ok: true };

  const repo = getSystemRepo(quote.user_id);
  const today = todayISO();
  let invoice: InvoiceRow | null = null;
  // Con VERI*FACTU, si faltan datos (p. ej. el NIF) la factura la crea luego el emisor.
  const problema = await comprobarAntesDeEmitir(quote.user_id, { ...quote, kind: "factura", rectifica: null });
  // Dos intentos por si justo a la vez se crea otra factura con el mismo número.
  for (let attempt = 0; attempt < 2 && !invoice && !problema; attempt++) {
    try {
      const numbers = (await repo.list<Pick<InvoiceRow, "number">>("invoices")).map((d) => d.number);
      invoice = await repo.insert<InvoiceRow>("invoices", invoiceFromQuote(quote, nextDocNumber(numbers, "factura", Number(today.slice(0, 4))), today));
    } catch (err) {
      console.error("[presupuesto] no se pudo crear la factura:", err);
    }
  }
  if (invoice) {
    await afterInvoiceCreated(repo, invoice);
    try {
      await trasEmitir(quote.user_id, invoice);
    } catch (err) {
      console.error("[presupuesto] VERI*FACTU:", err);
    }
    try {
      await repo.update("invoices", quote.id, { invoice_id: invoice.id });
    } catch (err) {
      console.error("[presupuesto] no se pudo enlazar la factura:", err);
    }
  }
  await notifyOwner(quote, name, invoice).catch((err) => console.error("[presupuesto] aviso:", err));
  return { ok: true };
}

async function notifyOwner(quote: InvoiceRow, name: string, invoice: InvoiceRow | null) {
  if (!canSendEmail()) return;
  const to = await ownerEmail(quote.user_id);
  if (!to) return;
  const base = appUrl();
  const who = escapeHtml(name ? `${name} (${quote.client.name})` : quote.client.name || "Tu cliente");
  const total = formatCents(quote.total_cents);
  const { subject, html, text } = renderNotice({
    base,
    subject: `✅ ${quote.client.name || "Tu cliente"} ha aceptado el presupuesto ${quote.number}`,
    pre: `Presupuesto de ${total} aceptado.`,
    title: "¡Presupuesto aceptado! 🎉",
    paras: [
      `<strong>${who}</strong> acaba de aceptar tu presupuesto <strong>${escapeHtml(quote.number)}</strong> por <strong>${escapeHtml(total)}</strong>.`,
      invoice
        ? `Ya tienes preparada la factura <strong>${escapeHtml(invoice.number)}</strong> con los mismos conceptos. Revísala y envíasela cuando hagas el trabajo.`
        : "Entra en Masquedf para convertirlo en factura cuando quieras.",
    ],
    btn: invoice ? "Ver la factura" : "Ver el presupuesto",
    url: `${base}/panel/facturas/${invoice?.id ?? quote.id}`,
  });
  await sendEmail({ to: [to], subject, html, text, tag: "presupuesto_aceptado", idempotencyKey: `presupuesto-aceptado-${quote.id}` });
}
