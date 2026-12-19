import type { Block } from "@/lib/convert/blocks";
import { blocksToPdf } from "@/lib/convert/pdf-writer";
import { formatCents } from "@/lib/money";
import { formatDate } from "@/lib/time";
import type { InvoiceRow } from "@/lib/tools/invoice";
import { issuerOf } from "@/lib/tools/invoice-defaults";
import { daysOverdue } from "./core";

/**
 * Carta de reclamación (requerimiento de pago) de una factura vencida, lista
 * para firmar y enviar (por burofax si se quiere constancia). Si el cliente es
 * una empresa o un profesional, cita la Ley 3/2004 de lucha contra la
 * morosidad: intereses de demora (art. 7) y 40 € por costes de cobro (art. 8).
 * A un particular no se le aplica esa ley.
 */
export function claimLetterBlocks(inv: InvoiceRow, opts: { business: boolean; today: string; days?: number }): Block[] {
  const issuer = issuerOf(inv.issuer);
  const who = issuer.trade_name || issuer.name || "—";
  const total = formatCents(inv.total_cents);
  const due = inv.due_date ? formatDate(inv.due_date) : "—";
  const late = inv.due_date ? daysOverdue(inv.due_date, opts.today) : 0;
  const plazo = opts.days ?? 10;
  const line = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join(" · ");

  const blocks: Block[] = [
    { t: "p", text: line(issuer.name || who, issuer.tax_id && `NIF ${issuer.tax_id}`) },
    ...(issuer.address ? [{ t: "p", text: issuer.address.replace(/\r?\n/g, ", ") } as Block] : []),
    ...(issuer.email || issuer.phone ? [{ t: "p", text: line(issuer.email, issuer.phone) } as Block] : []),
    { t: "hr" },
    { t: "p", text: `A la atención de: ${line(inv.client.name || "—", inv.client.tax_id && `NIF/CIF ${inv.client.tax_id}`)}` },
    ...(inv.client.address ? [{ t: "p", text: inv.client.address.replace(/\r?\n/g, ", ") } as Block] : []),
    { t: "p", text: `En ${(issuer.address.split(/\r?\n|,/).pop() ?? "").replace(/\b\d{5}\b/g, "").trim() || "________"}, a ${formatDate(opts.today)}` },
    { t: "h", level: 2, text: "Requerimiento de pago de factura vencida" },
    { t: "p", text: "Muy señores míos:" },
    {
      t: "p",
      text: `Por medio de la presente les comunico que, a fecha de hoy, sigue pendiente de pago la factura que se detalla a continuación, emitida por ${who} por los servicios o productos prestados${late ? `, y que acumula ${late} días de retraso` : ""}:`,
    },
    {
      t: "table",
      rows: [
        ["Factura", "Fecha de emisión", "Vencimiento", "Importe pendiente"],
        [inv.number, formatDate(inv.issue_date), due, total],
      ],
    },
    {
      t: "p",
      text: `Pese a los recordatorios enviados, el importe no ha sido abonado. Por ello, les requiero formalmente para que en el plazo de ${plazo} días naturales desde la recepción de esta carta procedan al pago de ${total}${issuer.iban ? ` mediante transferencia a la cuenta ${issuer.iban}` : ""}${issuer.pay_url ? `${issuer.iban ? " o" : ""} a través del enlace de pago ${issuer.pay_url}` : ""}, indicando en el concepto el número de factura.`,
    },
  ];

  if (opts.business) {
    blocks.push(
      {
        t: "p",
        text: "Les recuerdo que, conforme a la Ley 3/2004, de 29 de diciembre, por la que se establecen medidas de lucha contra la morosidad en las operaciones comerciales, el retraso en el pago devenga automáticamente el interés de demora previsto en su artículo 7 desde el día siguiente al vencimiento, y da derecho a reclamar una indemnización de 40 euros por los costes de cobro, según su artículo 8, sin perjuicio de otros gastos acreditados.",
      },
    );
  }

  blocks.push(
    {
      t: "p",
      text: `De no recibir el pago en el plazo indicado, me veré obligado/a a iniciar las acciones legales oportunas para el cobro de la deuda${opts.business ? ", incluidos los intereses y gastos mencionados" : ""}, entre ellas el procedimiento monitorio, con los costes adicionales que ello pueda suponer.`,
    },
    { t: "p", text: "Si el pago ya se hubiera realizado, les ruego que no tengan en cuenta esta carta y me envíen el justificante." },
    { t: "p", text: "Atentamente," },
    { t: "p", text: " " },
    { t: "p", text: "Firma: ______________________________" },
    { t: "p", text: issuer.name || who },
  );
  return blocks;
}

export async function claimLetterPdf(inv: InvoiceRow, opts: { business: boolean; today: string }): Promise<Uint8Array> {
  return blocksToPdf(claimLetterBlocks(inv, opts), { title: `Requerimiento de pago - Factura ${inv.number}` });
}

export function claimLetterFileName(inv: Pick<InvoiceRow, "number">): string {
  return `Reclamacion factura ${inv.number.replace(/[^\w.-]+/g, "_").slice(0, 60) || "documento"}.pdf`;
}
