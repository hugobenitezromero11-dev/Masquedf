import type { MetadataRoute } from "next";
import { appUrl } from "@/lib/env";

// Zonas privadas o sin valor para buscadores.
const PRIVATE = ["/panel", "/cuenta", "/estadisticas", "/suscribirse", "/api/", "/auth/", "/prueba", "/nueva-contrasena", "/presupuesto/", "/factura/", "/equipo/", "/opinar"];

/**
 * Robots de buscadores con IA (ChatGPT, Perplexity, Claude, Gemini, Copilot…).
 * Se les da permiso explícito para que puedan leer y citar las páginas públicas.
 */
const AI_BOTS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "PerplexityBot",
  "Perplexity-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "Google-Extended",
  "Applebot-Extended",
  "Bingbot",
  "DuckAssistBot",
  "MistralAI-User",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE },
      { userAgent: AI_BOTS, allow: "/", disallow: PRIVATE },
    ],
    sitemap: `${appUrl()}/sitemap.xml`,
  };
}
