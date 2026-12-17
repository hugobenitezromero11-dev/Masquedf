import { z } from "zod";

/** Topes por persona (hora de Madrid). Con Claude Haiku 5.5, el peor caso son céntimos al mes. */
export const LIMITE_DIA = 30;
export const LIMITE_MES = 300;
/** Largo máximo de lo que escribe la persona en un mensaje. */
export const MAX_CHARS = 6000;
/** Mensajes previos que se envían como contexto (menos = más barato). */
export const MAX_HISTORIAL = 8;

export const chatSchema = z.object({
  /** «Con mis datos»: el asistente recibe un resumen de facturas y gastos. */
  datos: z.boolean().optional(),
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(12000),
      }),
    )
    .min(1)
    .max(60)
    .refine((m) => m.at(-1)?.role === "user", { error: "El último mensaje debe ser tuyo." })
    .refine((m) => (m.at(-1)?.content.length ?? 0) <= MAX_CHARS, {
      error: `Tu mensaje es demasiado largo (máximo ${MAX_CHARS} caracteres).`,
    }),
});
export type ChatMessage = z.infer<typeof chatSchema>["messages"][number];

/**
 * Recorta la conversación para ahorrar: solo los últimos mensajes, cada uno
 * con un máximo de caracteres, y siempre empezando por un mensaje tuyo.
 */
export function trimHistory(messages: ChatMessage[]): ChatMessage[] {
  let out = messages.slice(-MAX_HISTORIAL).map((m) => ({ ...m, content: m.content.slice(0, 4000) }));
  while (out.length && out[0].role !== "user") out = out.slice(1);
  return out;
}

/** Atajos: rellenan el cuadro de texto con una plantilla para completar. */
export const PRESETS = [
  { emoji: "✉️", label: "Escribir un email", text: "Escribe un email amable y profesional para: " },
  { emoji: "✍️", label: "Corregir y mejorar", text: "Corrige la ortografía y mejora este texto sin cambiar lo que quiere decir:\n\n" },
  { emoji: "📝", label: "Resumir", text: "Resume en pocos puntos claros este texto:\n\n" },
  { emoji: "🧒", label: "Explícamelo fácil", text: "Explícame con palabras sencillas qué significa esto y qué tengo que hacer:\n\n" },
  { emoji: "🌍", label: "Traducir", text: "Traduce al inglés este texto, con un tono natural:\n\n" },
  { emoji: "💬", label: "Responder a un cliente", text: "Ayúdame a responder con educación a este mensaje de un cliente:\n\n" },
  { emoji: "⭐", label: "Responder una reseña", text: "Escribe una respuesta cercana y profesional a esta reseña de mi negocio:\n\n" },
  { emoji: "📱", label: "Ideas para redes", text: "Dame 5 ideas de publicaciones para Instagram o TikTok sobre: " },
  { emoji: "✅", label: "Plan paso a paso", text: "Convierte este objetivo en una lista de pasos concretos (uno por línea): " },
  { emoji: "🍳", label: "Receta con lo que tengo", text: "Dame una receta fácil con estos ingredientes: " },
  { emoji: "🗓️", label: "Organizar mi semana", text: "Ayúdame a organizar mi semana. Esto es lo que tengo que hacer: " },
  { emoji: "🎁", label: "Ideas de regalo", text: "Dame ideas de regalo para (edad, gustos y presupuesto): " },
] as const;

/** Preguntas sobre tus números (con «Con mis datos» activado). */
export const DATA_PRESETS = [
  { emoji: "🧾", label: "¿Cuánto IVA llevo este trimestre?", text: "¿Cuánto IVA llevo este trimestre y cuánto me tocaría pagar en el 303?" },
  { emoji: "💸", label: "¿Quién me debe dinero?", text: "¿Quién me debe dinero? Ordénalo por lo más urgente." },
  { emoji: "📈", label: "¿Gané más que el año pasado?", text: "¿Estoy ganando más que el año pasado a estas alturas?" },
  { emoji: "🏛️", label: "¿Cuánto pagaré del 130?", text: "¿Cuánto me saldría el modelo 130 este trimestre y por qué?" },
  { emoji: "⭐", label: "Mis mejores clientes", text: "¿Cuáles son mis mejores clientes este año?" },
  { emoji: "📅", label: "Mi mejor mes", text: "¿Cuál ha sido mi mejor mes este año y cuál el peor?" },
] as const;

/**
 * Saca los elementos de una lista (viñetas, números o casillas) para
 * convertirlos en tareas. Si no hay lista, no devuelve nada.
 */
export function extractListItems(text: string, max = 20): string[] {
  const items: string[] = [];
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^\s*(?:[-*•]|\d{1,2}[.)]|\[[ xX]?\])\s+(.+)$/);
    if (!m) continue;
    const item = m[1]
      .replace(/^\[[ xX]?\]\s*/, "")
      .replace(/\*\*|__|`/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 200);
    if (item.length >= 2 && !items.includes(item)) items.push(item);
    if (items.length >= max) break;
  }
  return items;
}

/** Primera línea útil, para usarla de título de nota. */
export function titleFrom(text: string): string {
  const first = text
    .split(/\r?\n/)
    .map((l) => l.replace(/^#+\s*|\*\*|__|`/g, "").replace(/^\s*(?:[-*•]|\d{1,2}[.)])\s+/, "").trim())
    .find((l) => l.length > 0);
  if (!first) return "Nota del asistente";
  return first.length > 80 ? `${first.slice(0, 77).trimEnd()}…` : first;
}
