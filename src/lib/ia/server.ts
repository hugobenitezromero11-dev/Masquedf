import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { authMode } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { mockCollection, mockWrite } from "@/lib/mock/db";
import { madridDay } from "@/lib/analytics/events";
import { FISCAL_RULES } from "./fiscal-context";
import { LIMITE_DIA, LIMITE_MES, type ChatMessage } from "./shared";
import { normalizePaper, PAPER_PROMPT, PAPER_SCHEMA } from "./paper";
import { PAPER_EXAMPLES, type PaperResult, type PaperType } from "./paper-shared";
import { normalizeScan, sampleScan, SCAN_PROMPT, SCAN_SCHEMA, type ScanType, type ScannedExpense } from "./expense-scan";

export const IA_MODEL = "claude-haiku-5-5";

/** ¿Hay clave de Anthropic configurada en el servidor? */
export function iaConfigured(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY?.trim());
}

/** Modo de prueba: respuestas simuladas, sin gastar nada. */
export function iaSimulated(): boolean {
  return !iaConfigured() && authMode() === "mock";
}

const SYSTEM = `Eres el asistente de Masquedf, una app española para organizar el trabajo y el día a día (tareas, facturas, finanzas, notas, citas y utilidades).
Responde siempre en español de España, con un tono cercano, claro y práctico, salvo que te pidan otro idioma.
Sé breve: ve al grano y evita introducciones y despedidas innecesarias. Si te piden un texto (email, mensaje, publicación), entrégalo listo para copiar.
Usa formato sencillo: párrafos cortos, listas con "- " o "1. " y **negrita** solo para lo importante. No uses tablas ni encabezados largos.
Cuando des pasos o tareas, ponlas en una lista, una por línea, para que la persona pueda añadirlas a sus tareas con un botón.
En temas de salud, legales o de impuestos, da orientación general y recomienda consultar con un profesional cuando haga falta.
No inventes datos concretos (precios, leyes, fechas) si no estás seguro: dilo.`;

let client: Anthropic | null = null;
function getClient(): Anthropic {
  client ??= new Anthropic({ maxRetries: 1, timeout: 60_000 });
  return client;
}

/* ---------------- Topes de uso ---------------- */

export type Quota = { ok: boolean; dia: number; mes: number };

type MockUsage = { user_id: string; dia: string; mensajes: number; tokens_entrada: number; tokens_salida: number };

export async function reserveMessage(userId: string): Promise<Quota> {
  if (authMode() === "supabase") {
    const { data, error } = await createSupabaseAdminClient().rpc("ia_reservar", {
      p_user: userId,
      p_max_dia: LIMITE_DIA,
      p_max_mes: LIMITE_MES,
    });
    if (error) throw new Error(`[ia] no se pudo reservar: ${error.message}`);
    return data as Quota;
  }
  const today = madridDay(new Date());
  const month = today.slice(0, 7);
  let result: Quota = { ok: false, dia: 0, mes: 0 };
  mockWrite(() => {
    const rows = mockCollection("ai_usage") as unknown as MockUsage[];
    const mine = rows.filter((r) => r.user_id === userId);
    const dia = mine.find((r) => r.dia === today)?.mensajes ?? 0;
    const mes = mine.filter((r) => r.dia.startsWith(month)).reduce((a, r) => a + r.mensajes, 0);
    if (dia >= LIMITE_DIA || mes >= LIMITE_MES) {
      result = { ok: false, dia, mes };
      return;
    }
    const row = mine.find((r) => r.dia === today);
    if (row) row.mensajes += 1;
    else rows.push({ user_id: userId, dia: today, mensajes: 1, tokens_entrada: 0, tokens_salida: 0 });
    result = { ok: true, dia: dia + 1, mes: mes + 1 };
  });
  return result;
}

export async function recordUsage(userId: string, input: number, output: number, refund: boolean): Promise<void> {
  try {
    if (authMode() === "supabase") {
      const { error } = await createSupabaseAdminClient().rpc("ia_anotar", {
        p_user: userId,
        p_entrada: input,
        p_salida: output,
        p_devolver: refund,
      });
      if (error) console.error("[ia] no se pudo anotar el uso:", error.message);
      return;
    }
    const today = madridDay(new Date());
    mockWrite(() => {
      const row = (mockCollection("ai_usage") as unknown as MockUsage[]).find((r) => r.user_id === userId && r.dia === today);
      if (!row) return;
      row.tokens_entrada += input;
      row.tokens_salida += output;
      if (refund) row.mensajes = Math.max(0, row.mensajes - 1);
    });
  } catch (err) {
    console.error("[ia] uso:", err);
  }
}

/** Mensajes usados hoy y este mes por una persona. */
export async function currentUsage(userId: string): Promise<{ dia: number; mes: number }> {
  const today = madridDay(new Date());
  const monthStart = `${today.slice(0, 7)}-01`;
  if (authMode() === "supabase") {
    const { data, error } = await createSupabaseAdminClient()
      .from("ai_usage")
      .select("dia, mensajes")
      .eq("user_id", userId)
      .gte("dia", monthStart);
    if (error || !data) return { dia: 0, mes: 0 };
    return {
      dia: data.find((r) => r.dia === today)?.mensajes ?? 0,
      mes: data.reduce((a, r) => a + (r.mensajes as number), 0),
    };
  }
  const rows = (mockCollection("ai_usage") as unknown as MockUsage[]).filter((r) => r.user_id === userId && r.dia >= monthStart);
  return { dia: rows.find((r) => r.dia === today)?.mensajes ?? 0, mes: rows.reduce((a, r) => a + r.mensajes, 0) };
}

export type IaSummary = { mensajes: number; personas: number; tokensEntrada: number; tokensSalida: number };

export async function iaSummary(dias: number): Promise<IaSummary> {
  if (authMode() === "supabase") {
    const { data, error } = await createSupabaseAdminClient().rpc("ia_resumen", { p_dias: dias });
    if (error) return { mensajes: 0, personas: 0, tokensEntrada: 0, tokensSalida: 0 };
    return data as IaSummary;
  }
  const from = madridDay(new Date(Date.now() - (dias - 1) * 86400000));
  const rows = (mockCollection("ai_usage") as unknown as MockUsage[]).filter((r) => r.dia >= from);
  return {
    mensajes: rows.reduce((a, r) => a + r.mensajes, 0),
    personas: new Set(rows.filter((r) => r.mensajes > 0).map((r) => r.user_id)).size,
    tokensEntrada: rows.reduce((a, r) => a + r.tokens_entrada, 0),
    tokensSalida: rows.reduce((a, r) => a + r.tokens_salida, 0),
  };
}

/** Coste aproximado en dólares de Claude Haiku 5.5 ($0,10 / $0,50 por millón de tokens). */
export function iaCostUsd(s: Pick<IaSummary, "tokensEntrada" | "tokensSalida">): number {
  return (s.tokensEntrada * 0.1 + s.tokensSalida * 0.5) / 1_000_000;
}

/* ---------------- Respuesta en streaming ---------------- */

export type StreamResult = { input: number; output: number; failed: boolean };

/**
 * Pide la respuesta a Claude y va llamando a `onText` con cada trozo.
 * Ajustes para gastar poco: Haiku 5.5, esfuerzo bajo y respuesta acotada.
 */
export async function streamAnswer(messages: ChatMessage[], onText: (t: string) => void, context?: string): Promise<StreamResult> {
  if (iaSimulated()) return simulate(messages, onText, context);

  const stream = getClient().messages.stream({
    model: IA_MODEL,
    max_tokens: 2000,
    output_config: { effort: "low" },
    // Con «Con mis datos», el resumen de facturas y gastos va como segundo bloque del sistema.
    system: context ? [{ type: "text", text: SYSTEM }, { type: "text", text: `${FISCAL_RULES}${context}` }] : SYSTEM,
    messages: messages.map((m) => ({ role: m.role, content: m.content })),
  });
  try {
    for await (const event of stream) {
      if (event.type === "content_block_delta" && event.delta.type === "text_delta") onText(event.delta.text);
    }
    const final = await stream.finalMessage();
    if (final.stop_reason === "refusal") {
      onText("\n\nLo siento, con eso no puedo ayudarte. Prueba a preguntarlo de otra forma.");
    } else if (final.stop_reason === "max_tokens") {
      onText("\n\n…(respuesta recortada; pídeme que continúe si la necesitas entera)");
    }
    return { input: final.usage.input_tokens, output: final.usage.output_tokens, failed: false };
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) {
      console.error("[ia] límite de Anthropic alcanzado");
      onText("\n\nAhora mismo hay mucha demanda. Inténtalo de nuevo en un minuto.");
    } else if (err instanceof Anthropic.AuthenticationError) {
      console.error("[ia] clave de Anthropic no válida");
      onText("\n\nEl asistente no está disponible en este momento.");
    } else if (err instanceof Anthropic.APIConnectionError) {
      console.error("[ia] sin conexión con Anthropic");
      onText("\n\nNo he podido conectar. Inténtalo de nuevo en unos segundos.");
    } else if (err instanceof Anthropic.APIError) {
      console.error("[ia] error de la API:", err.status, err.message);
      onText("\n\nHa habido un problema al responder. Inténtalo de nuevo.");
    } else {
      throw err;
    }
    return { input: 0, output: 0, failed: true };
  }
}

async function simulate(messages: ChatMessage[], onText: (t: string) => void, context?: string): Promise<StreamResult> {
  const last = messages[messages.length - 1].content;
  const reply = context
    ? `**Modo de prueba** — respuesta simulada con tus datos.

${context.split("\n").slice(0, 8).join("\n")}

*Información orientativa: confírmala con tu gestoría.*`
    : `**Modo de prueba** — esta respuesta es simulada (no hay clave de IA configurada).

Me has escrito: «${last.slice(0, 120)}${last.length > 120 ? "…" : ""}»

Así quedaría un plan de ejemplo:
- Revisar el correo y contestar lo urgente
- Enviar la factura pendiente
- Llamar al proveedor
- Preparar la publicación de Instagram`;
  for (const word of reply.split(/(?<= )/)) {
    onText(word);
    await new Promise((r) => setTimeout(r, 12));
  }
  return { input: 0, output: 0, failed: false };
}

/* ---------------- Gastos con una foto ---------------- */

export type ScanResult = { expense: ScannedExpense | null; input: number; output: number };

/**
 * Lee un tique o una factura (foto o PDF) y devuelve los datos del gasto.
 * El archivo no se guarda en ningún sitio: solo se envía para leerlo.
 */
export async function extractExpense(file: { type: ScanType; base64: string }, today: string): Promise<ScanResult> {
  if (iaSimulated()) {
    await new Promise((r) => setTimeout(r, 600));
    return { expense: sampleScan(today), input: 0, output: 0 };
  }
  const media: Anthropic.ContentBlockParam =
    file.type === "application/pdf"
      ? { type: "document", source: { type: "base64", media_type: "application/pdf", data: file.base64 } }
      : { type: "image", source: { type: "base64", media_type: file.type, data: file.base64 } };
  const res = await getClient().messages.create({
    model: IA_MODEL,
    max_tokens: 2000,
    output_config: { effort: "low", format: { type: "json_schema", schema: SCAN_SCHEMA } },
    messages: [{ role: "user", content: [media, { type: "text", text: `${SCAN_PROMPT}\nHoy es ${today}.` }] }],
  });
  const usage = { input: res.usage.input_tokens, output: res.usage.output_tokens };
  if (res.stop_reason === "refusal" || res.stop_reason === "max_tokens") return { expense: null, ...usage };
  const text = res.content.find((b) => b.type === "text")?.text;
  if (!text) return { expense: null, ...usage };
  try {
    return { expense: normalizeScan(JSON.parse(text), today), ...usage };
  } catch {
    return { expense: null, ...usage };
  }
}

/* ---------------- Foto a un papel ---------------- */

/** Lee cualquier documento (foto o PDF) y lo explica. El archivo no se guarda: solo se envía para leerlo. */
export async function readPaper(file: { type: PaperType; base64: string }, today: string): Promise<{ paper: PaperResult | null; input: number; output: number }> {
  if (iaSimulated()) {
    await new Promise((r) => setTimeout(r, 600));
    return { paper: { ...PAPER_EXAMPLES[0].result, tipo: "Modo de prueba" }, input: 0, output: 0 };
  }
  const media: Anthropic.ContentBlockParam =
    file.type === "application/pdf"
      ? { type: "document", source: { type: "base64", media_type: "application/pdf", data: file.base64 } }
      : { type: "image", source: { type: "base64", media_type: file.type, data: file.base64 } };
  const res = await getClient().messages.create({
    model: IA_MODEL,
    max_tokens: 2500,
    output_config: { effort: "low", format: { type: "json_schema", schema: PAPER_SCHEMA } },
    system: PAPER_PROMPT,
    messages: [{ role: "user", content: [media, { type: "text", text: `Explica este documento. Hoy es ${today}.` }] }],
  });
  const usage = { input: res.usage.input_tokens, output: res.usage.output_tokens };
  if (res.stop_reason === "refusal" || res.stop_reason === "max_tokens") return { paper: null, ...usage };
  const text = res.content.find((b) => b.type === "text")?.text;
  if (!text) return { paper: null, ...usage };
  try {
    return { paper: normalizePaper(JSON.parse(text)), ...usage };
  } catch {
    return { paper: null, ...usage };
  }
}
