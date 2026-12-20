/**
 * Plantillas de los emails automáticos (mismo diseño que los de Supabase Auth:
 * supabase/email-templates/generar.py). HTML con tablas para que se vea bien
 * en Gmail, Outlook y Apple Mail.
 */

export type TaxKind = `impuestos_${number}_${1 | 2 | 3 | 4}`;
export type EmailKind = "bienvenida" | "consejos" | "recordatorio" | "fin_prueba" | "cancelado" | TaxKind;
/** Emails que se mandan una sola vez a cada usuario (el de impuestos va aparte: taxCampaign). */
export const EMAIL_KINDS: EmailKind[] = ["bienvenida", "consejos", "recordatorio", "fin_prueba", "cancelado"];

import { filingDeadline } from "@/lib/tools/fiscal";

const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
/** «2027-02-01» → «1 de febrero». */
const dayMonth = (iso: string) => `${Number(iso.slice(8, 10))} de ${MONTHS[Number(iso.slice(5, 7)) - 1]}`;

/**
 * Campaña de recordatorio de impuestos que toca hoy, si hay alguna: del día 8 al 17
 * de abril, julio y octubre, y del 18 al 27 de enero (para el cuarto trimestre del año anterior).
 */
export function taxCampaign(now: Date): { kind: TaxKind; year: number; quarter: 1 | 2 | 3 | 4 } | null {
  const m = now.getUTCMonth() + 1;
  const d = now.getUTCDate();
  const y = now.getUTCFullYear();
  if (m === 1 && d >= 18 && d <= 27) return { kind: `impuestos_${y - 1}_4`, year: y - 1, quarter: 4 };
  const q = ({ 4: 1, 7: 2, 10: 3 } as Record<number, 1 | 2 | 3>)[m];
  if (q && d >= 8 && d <= 17) return { kind: `impuestos_${y}_${q}`, year: y, quarter: q };
  return null;
}

export function parseTaxKind(kind: string): { year: number; quarter: 1 | 2 | 3 | 4 } | null {
  const m = /^impuestos_(\d{4})_([1-4])$/.exec(kind);
  return m ? { year: Number(m[1]), quarter: Number(m[2]) as 1 | 2 | 3 | 4 } : null;
}

export type EmailExtra = { facturas?: number; tareas?: number; notas?: number; movimientos?: number; fin?: string | null };
export type RenderedEmail = { subject: string; html: string; text: string };

const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function layout(o: { base: string; pre: string; title: string; paras: string[]; btn: string; url: string; unsubscribe?: string; extra?: string; note?: string }) {
  const body = o.paras.map((p) => `<p style="margin:0 0 14px;font-size:16px;line-height:1.6;color:#374151">${p}</p>`).join("");
  const note = o.note
    ? `<tr><td style="padding:18px 40px 0"><p style="margin:0;padding:14px 16px;background:#f5f3ff;border-radius:10px;font-size:13px;line-height:1.5;color:#4c1d95">${o.note}</p></td></tr>`
    : "";
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${o.title}</title></head>
<body style="margin:0;padding:0;background:#f4f4f7">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${o.pre}&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f4f4f7" style="background:#f4f4f7"><tr><td align="center" style="padding:32px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;font-family:${FONT}">
<tr><td style="padding:0 8px 22px"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td style="vertical-align:middle"><img src="${o.base}/email/logo.png" width="40" height="40" alt="Masquedf" style="display:block;border:0;border-radius:10px"></td>
<td style="vertical-align:middle;padding-left:12px;font-size:21px;font-weight:800;letter-spacing:-0.3px;color:#1e1b4b">Masquedf</td></tr></table></td></tr>
<tr><td bgcolor="#ffffff" style="background:#ffffff;border-radius:18px;box-shadow:0 1px 3px rgba(17,24,39,0.06)">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
<tr><td height="6" style="height:6px;line-height:6px;font-size:0;border-radius:18px 18px 0 0;background:#6366f1;background-image:linear-gradient(90deg,#6366f1,#7c3aed,#c026d3)">&nbsp;</td></tr>
<tr><td style="padding:36px 40px 4px"><h1 style="margin:0 0 16px;font-size:24px;line-height:1.3;font-weight:800;color:#111827">${o.title}</h1>${body}${o.extra ?? ""}
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:26px 0 8px"><tr><td align="center" bgcolor="#4f46e5" style="border-radius:12px;background:#4f46e5;background-image:linear-gradient(135deg,#6366f1 0%,#4f46e5 50%,#a21caf 100%)">
<a href="${o.url}" target="_blank" style="display:inline-block;padding:15px 30px;font-family:${FONT};font-size:16px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:12px">${o.btn}</a></td></tr></table></td></tr>
${note}
<tr><td style="padding:28px 40px 34px"><p style="margin:0;font-size:14px;line-height:1.6;color:#374151">Un saludo,<br><strong>El equipo de Masquedf</strong></p></td></tr>
</table></td></tr>
<tr><td align="center" style="padding:26px 20px 0;font-size:12px;line-height:1.7;color:#9ca3af">
<strong style="color:#6b7280">Masquedf</strong> · tu oficina de autónomo en un solo sitio<br>Málaga, España<br>
<a href="${o.base}" style="color:#6366f1;text-decoration:none">masquedf.es</a> &nbsp;·&nbsp; <a href="${o.base}/contacto" style="color:#6366f1;text-decoration:none">Contacto</a> &nbsp;·&nbsp; <a href="${o.base}/privacidad" style="color:#6366f1;text-decoration:none">Privacidad</a><br>
<span style="color:#b0b4bd">${o.unsubscribe ? `Recibes este correo porque tienes una cuenta en Masquedf. <a href="${o.unsubscribe}" style="color:#9ca3af;text-decoration:underline">No quiero recibir más emails como este</a>.` : "Recibes este aviso porque usas Masquedf."}</span></td></tr>
</table></td></tr></table></body></html>`;
}

function stat(n: number, label: string) {
  return `<td align="center" style="padding:12px 6px;background:#f5f3ff;border-radius:12px"><div style="font-size:24px;font-weight:800;color:#4f46e5">${n}</div><div style="font-size:12px;color:#6b7280">${label}</div></td>`;
}

const plain = (s: string) => s.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");

export function renderEmail(kind: EmailKind, o: { base: string; unsubscribe: string; extra?: EmailExtra }): RenderedEmail {
  const { base, unsubscribe } = o;
  let subject: string, pre: string, title: string, paras: string[], btn: string, url: string, extra = "", note: string | undefined;
  switch (kind) {
    case "bienvenida":
      subject = "Bienvenido a Masquedf: así le sacas partido";
      pre = "Tres cosas que puedes hacer hoy mismo.";
      title = "¡Ya estás dentro! 👋";
      paras = [
        "Gracias por unirte a Masquedf. Para que empieces con buen pie, tres cosas que puedes hacer en 5 minutos:",
        "🧾 <strong>Haz tu primera factura</strong> con tu logo y descárgala en PDF.<br>✨ <strong>Pídele algo al asistente con IA</strong>: un email a un cliente, un presupuesto, un resumen…<br>✅ <strong>Apunta tus tareas</strong> de la semana y recibe recordatorios.",
        "Tienes <strong>3 días de prueba gratis</strong> con acceso a todo. Hoy no se te cobra nada y puedes cancelar cuando quieras.",
      ];
      btn = "Entrar en Masquedf";
      url = `${base}/panel`;
      note = "🎁 Invita a 3 amigos y llévate un 50 % de descuento en tu suscripción. Tu enlace está en «Mi cuenta».";
      break;
    case "consejos":
      subject = "3 trucos de Masquedf que te ahorran horas";
      pre = "Gastos con una foto, presupuestos que se aceptan solos y la gestoría en un clic.";
      title = "Lo que más tiempo ahorra 💡";
      paras = [
        "Ahora que ya conoces Masquedf, estas son las tres funciones que más tiempo ahorran a otros autónomos:",
        "📸 <strong>Gastos con una foto</strong>: haz una foto al ticket y se rellenan solos el proveedor, la fecha, la base y el IVA.<br>📝 <strong>Presupuestos con un clic</strong>: mándale el enlace a tu cliente, lo acepta desde el móvil y lo conviertes en factura.<br>📦 <strong>Envío a la gestoría</strong>: todas las facturas y gastos del trimestre en un ZIP con el resumen del 303 y el 130.",
        "🆕 Y lo último: <strong>facturas recurrentes</strong> que se emiten solas cada mes, un <strong>enlace de pago</strong> para que tu cliente pague con un botón y la <strong>hucha de impuestos</strong>, que te dice cuánto apartar para el IVA y el IRPF.",
        "Y todas tus facturas llevan el QR de VERI*FACTU, listas para la nueva normativa.",
      ];
      btn = "Probarlo ahora";
      url = `${base}/panel`;
      break;
    case "recordatorio":
      subject = "Tu prueba gratis de Masquedf te está esperando";
      pre = "3 días gratis con todas las herramientas.";
      title = "Aún no has empezado tu prueba gratis";
      paras = [
        "Creaste tu cuenta en Masquedf pero todavía no has activado tu <strong>prueba gratis de 3 días</strong>.",
        "Con ella tienes todo en un solo sitio: facturas con tu logo, gastos e ingresos, tareas, notas y citas, conversor de archivos, voz a texto y un asistente con IA que te escribe los emails.",
        "No se te cobra nada durante la prueba y puedes cancelar en un clic.",
      ];
      btn = "Empezar mi prueba gratis";
      url = `${base}/suscribirse`;
      break;
    case "fin_prueba": {
      const e = o.extra ?? {};
      const done = (e.facturas ?? 0) + (e.tareas ?? 0) + (e.notas ?? 0) + (e.movimientos ?? 0);
      subject = "Tu prueba gratis de Masquedf termina mañana";
      pre = "Esto es lo que has hecho estos días.";
      title = "Tu prueba gratis termina mañana";
      paras = done
        ? ["Esto es lo que ya tienes en Masquedf:"]
        : ["Aún estás a tiempo de probarlo todo: haz una factura, apunta tus tareas o pídele algo al asistente con IA."];
      if (done)
        extra = `<table role="presentation" width="100%" cellpadding="0" cellspacing="8" border="0" style="margin:4px 0 14px"><tr>${stat(e.facturas ?? 0, "facturas")}${stat(e.tareas ?? 0, "tareas")}${stat(e.notas ?? 0, "notas")}${stat(e.movimientos ?? 0, "movimientos")}</tr></table>`;
      paras.push(
        "Si no haces nada, tu suscripción continúa automáticamente y lo conservas todo. Si prefieres no seguir, puedes cancelar desde «Mi cuenta» antes de que acabe la prueba y no se te cobrará nada.",
      );
      btn = "Ir a mi cuenta";
      url = `${base}/cuenta`;
      break;
    }
    case "cancelado":
      subject = "Te echamos de menos en Masquedf";
      pre = "Hemos añadido novedades desde que te fuiste.";
      title = "¿Le damos otra oportunidad?";
      paras = [
        "Hace un mes que cancelaste tu suscripción. Desde entonces hemos seguido mejorando Masquedf: facturas recurrentes que se emiten solas, enlace de pago para que tus clientes paguen con un botón, la hucha de impuestos y facturas preparadas para VERI*FACTU.",
        "Si quieres volver, tu cuenta sigue ahí. Y si algo no te convenció, nos ayudaría mucho saberlo: responde desde masquedf.es/contacto.",
      ];
      btn = "Volver a Masquedf";
      url = `${base}/suscribirse`;
      break;
    default: {
      const t = parseTaxKind(kind);
      if (!t) throw new Error(`Email desconocido: ${kind}`);
      const iso = filingDeadline({ year: t.year, q: t.quarter });
      const deadline = dayMonth(iso);
      const year = Number(iso.slice(0, 4));
      subject = `Recordatorio: el ${deadline} acaba el plazo del ${t.quarter}T`;
      pre = `Modelos 303 y 130 del ${t.quarter}.º trimestre de ${t.year}.`;
      title = `Se acerca el plazo de tus impuestos 🗓️`;
      paras = [
        `El <strong>${deadline} de ${year}</strong> termina el plazo para presentar los impuestos del <strong>${t.quarter}.º trimestre de ${t.year}</strong>: el modelo 303 (IVA) y, si te toca, el 130 (IRPF).${t.quarter === 4 ? " En enero también toca el resumen anual del IVA (modelo 390)." : ""}`,
        "En Masquedf tienes el resumen del trimestre calculado con tus facturas y gastos, y la <strong>hucha de impuestos</strong> de tu panel te dice cuánto te tocará pagar. Puedes mandárselo todo a tu gestoría en un ZIP con un clic.",
        `¿Aún no lo tienes claro? Calcula tu resultado gratis con la <a href="${base}/herramientas-gratis/calculadora-modelo-303" style="color:#4f46e5">calculadora del 303</a> y la <a href="${base}/herramientas-gratis/calculadora-modelo-130" style="color:#4f46e5">del 130</a>.`,
      ];
      btn = "Ver mi trimestre";
      url = `${base}/panel`;
      note = "Si domicilias el pago, el plazo termina unos días antes.";
      break;
    }
  }
  const html = layout({ base, pre, title, paras, btn, url, unsubscribe: esc(unsubscribe), extra, note });
  const text = [title, "", ...paras.map((p) => plain(p.replace(/<br>/g, "\n"))), "", `${btn}: ${url}`, "", `Darte de baja de estos emails: ${unsubscribe}`].join("\n");
  return { subject, html, text };
}

/**
 * Avisos puntuales (un presupuesto aceptado…). Mismo diseño que los
 * automáticos; el texto llega ya escapado por quien llama (usa esc()).
 */
export function renderNotice(o: { base: string; subject: string; pre: string; title: string; paras: string[]; btn: string; url: string; note?: string }): RenderedEmail {
  const html = layout({ base: o.base, pre: o.pre, title: o.title, paras: o.paras, btn: o.btn, url: o.url, note: o.note });
  const text = [plain(o.title), "", ...o.paras.map((p) => plain(p.replace(/<br>/g, "\n"))), "", `${o.btn}: ${o.url}`].join("\n");
  return { subject: o.subject, html, text };
}

export { esc as escapeHtml };
