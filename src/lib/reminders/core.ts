import { addDays } from "@/lib/time";

/**
 * Reclamar facturas impagadas (lógica pura, sin base de datos): cuándo toca
 * cada aviso y qué dice.
 */

/** Días después del vencimiento en que sale cada aviso. */
export const REMINDER_DAYS = [1, 7, 15] as const;
export const MAX_REMINDERS = REMINDER_DAYS.length;

export type InvoiceReminder = {
  id: string;
  user_id: string;
  invoice_id: string;
  active: boolean;
  /** Avisos ya enviados (0 a 3). */
  sent: number;
  next_date: string;
  last_sent_at: string | null;
  last_error: string | null;
  created_at: string;
};

export const STAGE_LABEL = ["Recordatorio amable", "Segundo aviso", "Último aviso"] as const;

/**
 * Fecha del aviso número `sent + 1`: su día tras el vencimiento, pero nunca
 * antes de hoy (si se activa tarde, sale ya) ni pegado al anterior: entre aviso
 * y aviso pasan al menos los mismos días que en el calendario normal (6 y 8).
 * Si no quedan avisos, null.
 */
export function nextReminderDate(dueDate: string, sent: number, today: string, lastSentDay?: string | null): string | null {
  if (sent >= MAX_REMINDERS) return null;
  let at = addDays(dueDate, REMINDER_DAYS[sent]);
  if (sent > 0 && lastSentDay) {
    const gap = addDays(lastSentDay, REMINDER_DAYS[sent] - REMINDER_DAYS[sent - 1]);
    if (gap > at) at = gap;
  }
  return at > today ? at : today;
}

/** Días que lleva vencida (0 si aún no ha vencido). */
export function daysOverdue(dueDate: string, today: string): number {
  const ms = Date.parse(`${today}T00:00:00Z`) - Date.parse(`${dueDate}T00:00:00Z`);
  return Math.max(0, Math.round(ms / 86_400_000));
}

export type ReminderText = { subject: string; title: string; paras: string[]; btn: string };

/**
 * Texto del aviso `stage` (1, 2 o 3) para el cliente. Recibe los datos ya
 * escapados para HTML. Va de amable a firme, siempre educado.
 */
export function reminderText(stage: number, d: { who: string; client: string; number: string; total: string; due: string; days: number }): ReminderText {
  const hola = `Hola${d.client ? ` ${d.client}` : ""}:`;
  if (stage <= 1) {
    return {
      subject: `Recordatorio: factura ${d.number} pendiente de pago`,
      title: "Un pequeño recordatorio",
      paras: [
        hola,
        `Te escribimos de parte de <strong>${d.who}</strong> para recordarte que la factura <strong>${d.number}</strong> por <strong>${d.total}</strong> venció el ${d.due} y todavía figura como pendiente.`,
        "Seguramente se te ha pasado. Puedes verla y pagarla en un momento desde este enlace:",
      ],
      btn: "Ver y pagar la factura",
    };
  }
  if (stage === 2) {
    return {
      subject: `Segundo aviso: factura ${d.number} vencida hace ${d.days} días`,
      title: "Tu factura sigue pendiente",
      paras: [
        hola,
        `La factura <strong>${d.number}</strong> de <strong>${d.who}</strong>, por <strong>${d.total}</strong>, venció el ${d.due} y lleva <strong>${d.days} días</strong> sin pagarse.`,
        "Te agradeceríamos que la abonaras lo antes posible. Si ya la has pagado o hay algún problema con ella, responde a este email y lo vemos.",
      ],
      btn: "Pagar la factura",
    };
  }
  return {
    subject: `Último aviso: factura ${d.number} pendiente de pago`,
    title: "Último aviso de pago",
    paras: [
      hola,
      `A pesar de los avisos anteriores, la factura <strong>${d.number}</strong> de <strong>${d.who}</strong>, por <strong>${d.total}</strong>, sigue sin pagarse ${d.days} días después de su vencimiento (${d.due}).`,
      "Te pedimos que la abones en los próximos <strong>10 días</strong>. Pasado ese plazo, se iniciará la reclamación formal de la deuda, con los intereses y gastos de cobro que correspondan según la ley.",
      "Si ya la has pagado, ignora este mensaje y disculpa las molestias.",
    ],
    btn: "Pagar ahora",
  };
}
