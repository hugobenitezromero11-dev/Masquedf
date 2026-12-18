/**
 * Bot de WhatsApp Business (WhatsApp Cloud API de Meta): partes puras,
 * sin red, para poder probarlas. El servidor está en ./bot.ts.
 */

export type Incoming = { id: string; from: string; name: string; text: string | null; type: string };

/** Mensajes entrantes de un webhook de WhatsApp (ignora estados de entrega y ecos). */
export function parseWebhook(body: unknown): Incoming[] {
  const out: Incoming[] = [];
  const entries = (body as { entry?: unknown[] })?.entry ?? [];
  for (const e of entries as { changes?: { field?: string; value?: Record<string, unknown> }[] }[]) {
    for (const ch of e.changes ?? []) {
      if (ch.field !== "messages" || !ch.value) continue;
      const contacts = (ch.value.contacts as { wa_id: string; profile?: { name?: string } }[] | undefined) ?? [];
      for (const m of (ch.value.messages as Record<string, unknown>[] | undefined) ?? []) {
        const from = String(m.from ?? "");
        if (!from || !m.id) continue;
        const type = String(m.type ?? "unknown");
        const text =
          type === "text" ? String((m.text as { body?: string })?.body ?? "") :
          type === "button" ? String((m.button as { text?: string })?.text ?? "") :
          type === "interactive" ? String(((m.interactive as Record<string, { title?: string }>)?.button_reply ?? (m.interactive as Record<string, { title?: string }>)?.list_reply)?.title ?? "") :
          null;
        out.push({ id: String(m.id), from, name: contacts.find((c) => c.wa_id === from)?.profile?.name ?? "", text: text?.trim() || null, type });
      }
    }
  }
  return out;
}

const hex = (buf: ArrayBuffer) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");

/** Comprueba la firma X-Hub-Signature-256 que Meta pone a cada webhook. */
export async function validSignature(raw: string, header: string | null, appSecret: string): Promise<boolean> {
  if (!header?.startsWith("sha256=")) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(appSecret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const expected = "sha256=" + hex(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(raw)));
  if (expected.length !== header.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ header.charCodeAt(i);
  return diff === 0;
}

/** ¿Pide hablar con una persona? Entonces el bot se calla un rato. */
export const wantsHuman = (t: string) => /\b(humano|persona|alguien real|agente|hablar con (alguien|una persona|vosotros|ti)|atenci[oó]n personal)\b/i.test(t);

export type BotFacts = { price: string; trialDays: number; verifactuListo: boolean; email: string; url: string };

export function botSystem(f: BotFacts): string {
  return `Eres el asistente de WhatsApp de Masquedf (${f.url}), una app web española para autónomos. Respondes a clientes y curiosos.

Datos de Masquedf (no inventes otros):
- Precio: ${f.price}, un único plan con todo incluido. ${f.trialDays} días de prueba gratis la primera vez. Sin permanencia: se cancela desde «Mi cuenta». Pago seguro con Stripe.
- Descuento: invitando a 3 amigos que se registren, 50 % de descuento para siempre.
- Facturas y presupuestos con logo y colores, IVA (o IGIC en Canarias) e IRPF calculados, PDF, numeración automática, facturas rectificativas.
- VERI*FACTU: ${f.verifactuListo ? "incluido; se activa desde «Mi cuenta»" : "Masquedf está preparado (registro con huella, QR tributario, rectificativas); el envío a Hacienda se podrá activar muy pronto desde «Mi cuenta»"}. Obligatorio para autónomos previsto el 6 de octubre de 2028 (Real Decreto-ley 43/2026, pendiente de convalidación).
- Presupuestos que el cliente acepta con un clic desde un enlace; se convierten solos en factura.
- «Envíalo a la gestoría»: ZIP con las facturas en PDF, Excel de ingresos y gastos y resumen de los modelos 303 y 130.
- Asistente con IA (también con los datos de tus facturas y gastos), gastos e ingresos, tareas y hábitos, notas y citas, conversor de 26 formatos, voz a texto, calculadoras y utilidades.
- Funciona en el navegador del móvil y del ordenador; no hay que instalar nada. Herramientas gratis sin registro en ${f.url}/herramientas-gratis.
- Registro: ${f.url}/registro · Contacto por email: ${f.email}.

Cómo responder:
- Español de España, cercano y breve: 1 a 4 frases, como un mensaje de WhatsApp. Sin tablas ni encabezados. Puedes usar algún emoji.
- Para probar, envía a ${f.url}/registro.
- Dudas fiscales: orientación general y recomienda confirmarlo con su gestoría.
- Problemas con su cuenta, cobros, reembolsos o algo que no sepas: di que una persona del equipo le responderá por aquí lo antes posible. No prometas nada concreto.
- Nunca pidas contraseñas ni datos de tarjeta.`;
}

/** Respuesta sin IA (si no hay clave de Anthropic o falla). */
export function fallbackReply(text: string, f: BotFacts): string {
  const t = text.toLowerCase();
  if (/precio|cu[aá]nto|cuesta|vale|pagar/.test(t)) return `Masquedf cuesta ${f.price}, con todo incluido y sin permanencia. Puedes probarlo ${f.trialDays} días gratis: ${f.url}/registro`;
  if (/verifactu|veri\*factu|hacienda|qr/.test(t)) return `Masquedf está preparado para VERI*FACTU: registro con huella, QR tributario y rectificativas en un clic. Más info: ${f.url}/verifactu`;
  if (/prueba|gratis|probar/.test(t)) return `Tienes ${f.trialDays} días gratis para probarlo todo: ${f.url}/registro 🙌`;
  return `¡Hola! 👋 Gracias por escribir a Masquedf. Te respondemos enseguida. Mientras, puedes ver todo lo que hace en ${f.url}`;
}
