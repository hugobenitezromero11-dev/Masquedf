import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { BRAND } from "@/lib/brand";
import { formatPlanPrice, getPlanPrice } from "@/lib/billing/price";
import { TRIAL_DAYS } from "@/lib/billing/trial";
import { appUrl } from "@/lib/env";
import { IA_MODEL, iaConfigured } from "@/lib/ia/server";
import { envioDisponible } from "@/lib/verifactu/sender";
import { botSystem, fallbackReply, wantsHuman, type BotFacts, type Incoming } from "./core";

/**
 * Bot de WhatsApp Business con la WhatsApp Cloud API de Meta. Responde con
 * Claude usando los datos reales de Masquedf. Variables (secretos del Worker):
 *  WHATSAPP_TOKEN            token de acceso permanente (usuario del sistema)
 *  WHATSAPP_PHONE_NUMBER_ID  id del número en Meta
 *  WHATSAPP_VERIFY_TOKEN     texto que eliges para verificar el webhook
 *  WHATSAPP_APP_SECRET       secreto de la app de Meta (firma de los webhooks)
 *  WHATSAPP_BOT=off          para apagarlo sin quitar nada
 */

const GRAPH = "https://graph.facebook.com/v23.0";
const env = (k: string) => process.env[k]?.trim() ?? "";

export const whatsappConfigured = () => Boolean(env("WHATSAPP_TOKEN") && env("WHATSAPP_PHONE_NUMBER_ID") && env("WHATSAPP_APP_SECRET") && env("WHATSAPP_VERIFY_TOKEN"));
export const botOn = () => env("WHATSAPP_BOT") !== "off";
export const verifyToken = () => env("WHATSAPP_VERIFY_TOKEN");
export const appSecret = () => env("WHATSAPP_APP_SECRET");

/* Memoria corta por instancia: evita duplicados, guarda las últimas frases y
   calla al bot cuando alguien pide una persona. */
const seen = new Set<string>();
const history = new Map<string, { at: number; msgs: { role: "user" | "assistant"; content: string }[] }>();
const mutedUntil = new Map<string, number>();
const daily = new Map<string, { day: string; n: number }>();
const MAX_DIA = 30;

async function facts(): Promise<BotFacts> {
  const price = await getPlanPrice().catch(() => null);
  return { price: price ? formatPlanPrice(price) : "4,99 €/mes con IVA", trialDays: TRIAL_DAYS, verifactuListo: envioDisponible(), email: BRAND.email, url: appUrl() };
}

async function graph(path: string, body: unknown) {
  try {
    const res = await fetch(`${GRAPH}/${env("WHATSAPP_PHONE_NUMBER_ID")}/${path}`, {
      method: "POST",
      headers: { authorization: `Bearer ${env("WHATSAPP_TOKEN")}`, "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) console.error("[whatsapp]", path, res.status, (await res.text()).slice(0, 300));
  } catch (err) {
    console.error("[whatsapp]", path, (err as Error).message);
  }
}

const sendText = (to: string, body: string) => graph("messages", { messaging_product: "whatsapp", to, type: "text", text: { body: body.slice(0, 4000), preview_url: true } });
const markRead = (id: string) => graph("messages", { messaging_product: "whatsapp", status: "read", message_id: id });

let client: Anthropic | null = null;

async function aiReply(from: string, text: string, f: BotFacts): Promise<string> {
  if (!iaConfigured()) return fallbackReply(text, f);
  const h = history.get(from);
  const prev = h && Date.now() - h.at < 6 * 3600_000 ? h.msgs : [];
  const msgs = [...prev, { role: "user" as const, content: text.slice(0, 2000) }].slice(-8);
  try {
    client ??= new Anthropic({ maxRetries: 1, timeout: 30_000 });
    const r = await client.messages.create({ model: IA_MODEL, max_tokens: 400, output_config: { effort: "low" }, system: botSystem(f), messages: msgs });
    const reply = r.content.map((b) => (b.type === "text" ? b.text : "")).join("").trim();
    if (!reply || r.stop_reason === "refusal") return fallbackReply(text, f);
    history.set(from, { at: Date.now(), msgs: [...msgs, { role: "assistant" as const, content: reply }].slice(-8) });
    return reply;
  } catch (err) {
    console.error("[whatsapp] IA:", (err as Error).message);
    return fallbackReply(text, f);
  }
}

/** Procesa los mensajes de un webhook y contesta. */
export async function handleIncoming(list: Incoming[]): Promise<void> {
  if (!botOn()) return;
  const f = await facts();
  const day = new Date().toISOString().slice(0, 10);
  for (const m of list) {
    if (seen.has(m.id)) continue;
    seen.add(m.id);
    if (seen.size > 5000) seen.clear();
    await markRead(m.id);
    if ((mutedUntil.get(m.from) ?? 0) > Date.now()) continue;
    const d = daily.get(m.from);
    const n = d?.day === day ? d.n : 0;
    if (n >= MAX_DIA) continue;
    daily.set(m.from, { day, n: n + 1 });

    if (!m.text) {
      await sendText(m.from, "¡Gracias! Por ahora solo puedo leer mensajes de texto. Escríbeme tu duda y te ayudo 🙂");
      continue;
    }
    if (wantsHuman(m.text)) {
      mutedUntil.set(m.from, Date.now() + 12 * 3600_000);
      await sendText(m.from, "¡Claro! Le paso tu mensaje a una persona del equipo y te responde por aquí lo antes posible 🙌");
      continue;
    }
    await sendText(m.from, await aiReply(m.from, m.text, f));
  }
}
