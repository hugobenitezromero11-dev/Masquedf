"use server";

import { z } from "zod";
import type { ActionResult } from "@/lib/action-result";
import { subscriberAction } from "@/lib/server/action-helpers";
import { idSchema } from "@/lib/validation/common";
import { parseAmountToCents } from "@/lib/money";
import { todayISO } from "@/lib/time";
import { canSendEmail, logSend, recentSends, sendEmail } from "@/lib/emails/transactional";
import type { Transaction } from "@/lib/tools/finance";
import { parseQuarter, quarterLabel } from "@/lib/tools/fiscal";
import { gestoriaEmailText } from "@/lib/tools/gestoria";
import { buildQuarterZip } from "@/lib/tools/gestoria-zip";
import { qrUrlsDeUsuario } from "@/lib/verifactu/view";
import { newPublicToken } from "@/lib/quotes/token";
import { nextAfter, type RecurringInvoice } from "@/lib/recurring/core";
import { MAX_REMINDERS, nextReminderDate, type InvoiceReminder } from "@/lib/reminders/core";
import { cannotRemind, remindNow } from "@/lib/reminders/run";
import type { Repo } from "@/lib/data/repo";
import { activarVerifactu } from "@/lib/verifactu/store";
import { afterInvoiceCreated } from "@/lib/invoices/side-effects";
import { comprobarAntesDeEmitir, estaRegistrada, MSG_INALTERABLE, trasAnular, trasEmitir } from "@/lib/verifactu/hooks";
import {
  computeTotals,
  invoiceFromQuote,
  invoiceInputSchema,
  nextDocNumber,
  STATUSES,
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
        ["trade_name", "phone", "website", "iban", "pay_url", "logo", "color", "template", "footer"].map((k) => [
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
    rectifica: fd.get("rectifica.number") ? { number: fd.get("rectifica.number"), issue_date: fd.get("rectifica.issue_date") ?? "" } : null,
  };
}

export async function saveInvoice(_: ActionResult, fd: FormData) {
  const editingId = fd.get("id");
  return subscriberAction(fd, invoiceInputSchema, invoiceInput(fd), async (data, { user, repo }) => {
    const all = await repo.list<Pick<InvoiceRow, "id" | "number">>("invoices");
    if (all.some((d) => d.number === data.number && d.id !== editingId)) {
      return { ok: false, error: "Ya existe un documento con ese número.", fieldErrors: { number: "Número repetido." } };
    }
    const totals = computeTotals(data.lines, data.vat_rate, data.irpf_rate);
    const { tax, rectifica, ...rest } = data;
    const row = { ...rest, ...(rectifica ? { rectifica } : {}), due_date: data.due_date || null, ...totals, updated_at: new Date().toISOString() };
    if (typeof editingId === "string" && editingId) {
      const id = idSchema.parse(editingId);
      const existing = await repo.get<InvoiceRow>("invoices", id);
      if (!existing) return { ok: false, error: "El documento no existe." };
      if (existing.kind === "factura" && (await estaRegistrada(user.id, id))) return { ok: false, error: MSG_INALTERABLE };
      // La columna «tax» solo se escribe si hace falta: así las facturas con IVA
      // siguen guardándose aunque la migración del IGIC aún no esté aplicada.
      if (tax === "igic" || "tax" in existing) Object.assign(row, { tax });
      const updated = await repo.update<InvoiceRow>("invoices", id, row);
      if (!updated) return { ok: false, error: "El documento no existe." };
      return { ok: true, redirectTo: `/panel/facturas/${id}` };
    }
    const problema = await comprobarAntesDeEmitir(user.id, { ...data, ...totals });
    if (problema) return { ok: false, error: problema };
    const created = await repo.insert<InvoiceRow>("invoices", { ...row, ...(tax === "igic" ? { tax } : {}), status: "pendiente" });
    await trasEmitir(user.id, created);
    await afterInvoiceCreated(repo, created, String(fd.get("time_entries") ?? ""), String(fd.get("lead_id") ?? ""));
    // Desde «Primeros pasos»: la ficha muestra la celebración y lo siguiente que hacer.
    const primera = fd.get("onboarding") === "1" ? "?primera=1" : "";
    return { ok: true, redirectTo: `/panel/facturas/${created.id}${primera}` };
  }, PATHS);
}

export async function setInvoiceStatus(_: ActionResult, fd: FormData) {
  const schema = z.object({ id: idSchema, status: z.string() });
  return subscriberAction(fd, schema, { id: fd.get("id"), status: fd.get("status") }, async ({ id, status }, { user, repo }) => {
    const doc = await repo.get<InvoiceRow>("invoices", id);
    if (!doc) return { ok: false, error: "El documento no existe." };
    if (!STATUSES[doc.kind].includes(status)) return { ok: false, error: "Estado no válido." };
    const registrada = doc.kind === "factura" && (await estaRegistrada(user.id, id));
    if (registrada && doc.status === "anulada") return { ok: false, error: "Esta factura está anulada en VERI*FACTU: no se puede reactivar. Emite una nueva." };
    await repo.update("invoices", id, { status, updated_at: new Date().toISOString() });
    if (registrada && status === "anulada") await trasAnular(user.id, doc);
  }, PATHS);
}

export async function deleteInvoice(_: ActionResult, fd: FormData) {
  return subscriberAction(fd, z.object({ id: idSchema }), { id: fd.get("id") }, async ({ id }, { user, repo }) => {
    if (await estaRegistrada(user.id, id)) return { ok: false, error: MSG_INALTERABLE };
    await repo.remove("invoices", id);
    return { ok: true, redirectTo: "/panel/facturas" };
  }, PATHS);
}

/** Crea una factura nueva a partir de un presupuesto. */
export async function convertQuoteToInvoice(_: ActionResult, fd: FormData) {
  return subscriberAction(fd, z.object({ id: idSchema }), { id: fd.get("id") }, async ({ id }, { user, repo }) => {
    const quote = await repo.get<InvoiceRow>("invoices", id);
    if (!quote || quote.kind !== "presupuesto") return { ok: false, error: "Presupuesto no encontrado." };
    const all = await repo.list<Pick<InvoiceRow, "number">>("invoices");
    const today = todayISO();
    const number = nextDocNumber(all.map((d) => d.number), "factura", Number(today.slice(0, 4)));
    const problema = await comprobarAntesDeEmitir(user.id, { ...quote, kind: "factura", rectifica: null });
    if (problema) return { ok: false, error: problema };
    const created = await repo.insert<InvoiceRow>("invoices", invoiceFromQuote(quote, number, today));
    await trasEmitir(user.id, created);
    await afterInvoiceCreated(repo, created);
    if (quote.status === "pendiente") await repo.update("invoices", id, { status: "aceptado" });
    // Si la columna existe (migración aplicada), se enlaza el presupuesto con su factura.
    if ("invoice_id" in quote) await repo.update("invoices", id, { invoice_id: created.id });
    return { ok: true, redirectTo: `/panel/facturas/${created.id}` };
  }, PATHS);
}

/* ── Presupuestos con enlace para el cliente ─────────────────────────────── */

/** Crea (o retira) el enlace público de un presupuesto o de una factura. */
export async function shareQuote(_: ActionResult, fd: FormData) {
  const schema = z.object({ id: idSchema, on: z.enum(["1", "0"]) });
  return subscriberAction(fd, schema, { id: fd.get("id"), on: fd.get("on") ?? "1" }, async ({ id, on }, { repo }) => {
    const doc = await repo.get<InvoiceRow>("invoices", id);
    if (!doc) return { ok: false, error: "Documento no encontrado." };
    if (on === "1" && doc.kind === "factura" && doc.status === "anulada") return { ok: false, error: "Esta factura está anulada." };
    if (on === "1" && doc.public_token) return { ok: true };
    const updated = await repo.update<InvoiceRow>("invoices", id, { public_token: on === "1" ? newPublicToken() : null });
    if (!updated) return { ok: false, error: "Documento no encontrado." };
    return { ok: true, message: on === "1" ? "Enlace creado." : "El enlace ya no funciona." };
  }, [...PATHS, `/panel/facturas/${String(fd.get("id"))}`]);
}

/* ── «Envíalo a la gestoría» por email ───────────────────────────────────── */

const MAX_ENVIOS_DIA = 5;
/** Resend admite 40 MB por email; en base64 ocupa un tercio más. */
const MAX_ZIP_BYTES = 25 * 1024 * 1024;

export async function sendToGestoria(_: ActionResult, fd: FormData) {
  const schema = z.object({
    email: z.email({ error: "Escribe el email de tu gestoría." }).max(254),
    t: z.string().refine((v) => parseQuarter(v) !== null, { error: "Trimestre no válido." }),
  });
  return subscriberAction(
    fd,
    schema,
    { email: String(fd.get("email") ?? "").trim().toLowerCase(), t: fd.get("t") ?? "" },
    async ({ email, t }, { user, repo }) => {
      if (!canSendEmail()) return { ok: false, error: "El envío por email no está disponible ahora mismo. Descarga el ZIP y adjúntalo a tu correo." };
      if ((await recentSends(user.id, "gestoria", 24)) >= MAX_ENVIOS_DIA) {
        return { ok: false, error: `Has hecho ${MAX_ENVIOS_DIA} envíos hoy. Mañana podrás enviar más (o descarga el ZIP).` };
      }
      const qt = parseQuarter(t)!;
      const invoices = await repo.list<InvoiceRow>("invoices");
      const qrs = await qrUrlsDeUsuario(user.id, invoices.map((d) => d.id));
      const pack = await buildQuarterZip(invoices, await repo.list<Transaction>("transactions"), qt, qrs);
      if (pack.zip.length > MAX_ZIP_BYTES) return { ok: false, error: "El paquete es demasiado grande para enviarlo por email. Descárgalo y compártelo con tu gestoría." };
      const label = quarterLabel(qt);
      await sendEmail({
        to: [email],
        cc: user.email && user.email !== email ? [user.email] : undefined,
        replyTo: user.email || undefined,
        fromName: pack.who || user.email,
        subject: `Documentación del ${label}${pack.who ? ` · ${pack.who}` : ""}`,
        text: gestoriaEmailText(pack.figures, pack.who, pack.files),
        attachments: [{ filename: pack.filename, content: pack.zip }],
        tag: "gestoria",
      });
      await logSend(user.id, "gestoria", email);
      return { ok: true, message: `Enviado a ${email}.${user.email && user.email !== email ? " Te hemos mandado una copia." : ""}` };
    },
  );
}

/* ── VERI*FACTU ──────────────────────────────────────────────────────────── */

/** Activa VERI*FACTU para el usuario (no se puede desactivar). */
export async function enableVerifactu(_: ActionResult, fd: FormData) {
  const schema = z.object({ ok: z.literal("on", { error: "Marca la casilla para confirmar." }) });
  return subscriberAction(fd, schema, { ok: fd.get("ok") ?? undefined }, async (_d, { user }) => {
    await activarVerifactu(user.id);
    return { ok: true, message: "VERI*FACTU activado: tus próximas facturas se registrarán y enviarán a la AEAT." };
  }, ["/cuenta", "/panel/facturas"]);
}

/* ── Facturas recurrentes ────────────────────────────────────────────────── */

/** Programa que una factura se vuelva a emitir sola cada mes, trimestre o año. */
export async function createRecurring(_: ActionResult, fd: FormData) {
  const today = todayISO();
  const schema = z.object({
    id: idSchema,
    frequency: z.enum(["mensual", "trimestral", "anual"], { error: "Elige cada cuánto." }),
    next_date: z.iso
      .date({ error: "Elige la fecha de la próxima factura." })
      .refine((d) => d > today, { error: "La próxima factura tiene que ser a partir de mañana." })
      .refine((d) => d <= `${Number(today.slice(0, 4)) + 2}${today.slice(4)}`, { error: "Elige una fecha dentro de los próximos dos años." }),
    send_email: z.enum(["1", "0"]).default("0"),
  });
  const input = { id: fd.get("id"), frequency: fd.get("frequency"), next_date: fd.get("next_date"), send_email: fd.get("send_email") === "1" ? "1" : "0" };
  return subscriberAction(fd, schema, input, async ({ id, frequency, next_date, send_email }, { repo }) => {
    const doc = await repo.get<InvoiceRow>("invoices", id);
    if (!doc || doc.kind !== "factura") return { ok: false, error: "Factura no encontrada." };
    if (doc.status === "anulada") return { ok: false, error: "Esta factura está anulada: usa otra como modelo." };
    const existing = await repo.list<{ id: string }>("recurring_invoices", { filters: [{ column: "source_invoice_id", op: "eq", value: id }], limit: 1 });
    if (existing.length) return { ok: true };
    await repo.insert("recurring_invoices", {
      source_invoice_id: id,
      frequency,
      next_date,
      anchor_day: Number(next_date.slice(8, 10)),
      active: true,
      runs: 0,
      send_email: send_email === "1" && Boolean(doc.client.email),
    });
    return { ok: true, message: "Listo: se emitirá sola." };
  }, [...PATHS, `/panel/facturas/${String(fd.get("id"))}`]);
}

/** Pausa, reanuda o borra una factura recurrente. */
export async function updateRecurring(_: ActionResult, fd: FormData) {
  const schema = z.object({ id: idSchema, op: z.enum(["pausar", "reanudar", "borrar", "email_on", "email_off"]), back: z.string().max(80).optional() });
  const back = String(fd.get("back") ?? "");
  return subscriberAction(fd, schema, { id: fd.get("id"), op: fd.get("op"), back: back || undefined }, async ({ id, op }, { repo }) => {
    const row = await repo.get<RecurringInvoice>("recurring_invoices", id);
    if (!row) return { ok: false, error: "No encontrada." };
    if (op === "borrar") {
      await repo.remove("recurring_invoices", id);
      return { ok: true, message: "Ya no se repetirá." };
    }
    if (op === "email_on" || op === "email_off") {
      await repo.update("recurring_invoices", id, { send_email: op === "email_on" });
      return { ok: true };
    }
    const values: Record<string, unknown> = { active: op === "reanudar" };
    // Al reanudar, si la fecha ya pasó, la siguiente es la próxima que toque (sin emitir las atrasadas).
    if (op === "reanudar" && row.next_date <= todayISO()) values.next_date = nextAfter(row.next_date, row.frequency, todayISO(), row.anchor_day);
    await repo.update("recurring_invoices", id, values);
    return { ok: true, message: op === "pausar" ? "Pausada." : "Reanudada." };
  }, [...PATHS, ...(back.startsWith("/panel/facturas/") ? [back] : [])]);
}

/* ── Reclamar facturas impagadas ─────────────────────────────────────────── */

async function reminderOf(repo: Repo, invoiceId: string): Promise<InvoiceReminder | null> {
  const rows = await repo.list<InvoiceReminder>("invoice_reminders", { filters: [{ column: "invoice_id", op: "eq", value: invoiceId }], limit: 1 });
  return rows[0] ?? null;
}

/**
 * Activa, pausa, reanuda o quita los avisos automáticos de una factura, o manda
 * ya el siguiente («ahora»). `id` es el de la factura.
 */
export async function updateReminders(_: ActionResult, fd: FormData) {
  const schema = z.object({ id: idSchema, op: z.enum(["activar", "pausar", "reanudar", "quitar", "ahora"]) });
  const id = String(fd.get("id") ?? "");
  return subscriberAction(fd, schema, { id: fd.get("id"), op: fd.get("op") }, async ({ id, op }, { repo }) => {
    const inv = await repo.get<InvoiceRow>("invoices", id);
    const row = await reminderOf(repo, id);
    if (op === "quitar") {
      if (row) await repo.remove("invoice_reminders", row.id);
      return { ok: true, message: "No se enviarán más avisos." };
    }
    if (op === "pausar") {
      if (row) await repo.update("invoice_reminders", row.id, { active: false });
      return { ok: true, message: "Avisos en pausa." };
    }
    const why = cannotRemind(inv);
    if (why) return { ok: false, error: why };
    const today = todayISO();
    let current = row;
    if (!current) {
      current = await repo.insert<InvoiceReminder>("invoice_reminders", {
        invoice_id: id,
        active: true,
        sent: 0,
        next_date: nextReminderDate(inv!.due_date, 0, today) ?? today,
      });
    } else if (op === "activar" || op === "reanudar") {
      const next = nextReminderDate(inv!.due_date, current.sent, today, current.last_sent_at ? todayISO(new Date(current.last_sent_at)) : null);
      if (!next) return { ok: false, error: "Ya se enviaron los 3 avisos. Descarga la carta de reclamación." };
      await repo.update("invoice_reminders", current.id, { active: true, next_date: next, last_error: null });
    }
    if (op === "ahora") {
      const r = await remindNow(repo, current, inv!);
      if (!r.ok) return { ok: false, error: r.error };
      return { ok: true, message: `Aviso ${r.stage} de ${MAX_REMINDERS} enviado a ${inv!.client.email}.` };
    }
    return { ok: true, message: op === "reanudar" ? "Avisos reanudados." : "Listo: le avisaremos si no paga." };
  }, [...PATHS, `/panel/facturas/${id}`]);
}
