/**
 * Utilidades del dictado: órdenes de voz para puntuación («punto», «coma»,
 * «nuevo párrafo»…), mayúsculas automáticas y unión de fragmentos.
 */

export const DICTATION_LANGS = [
  { code: "es-ES", label: "Español (España)" },
  { code: "es-MX", label: "Español (México)" },
  { code: "es-US", label: "Español (EE. UU.)" },
  { code: "ca-ES", label: "Català" },
  { code: "gl-ES", label: "Galego" },
  { code: "eu-ES", label: "Euskara" },
  { code: "en-US", label: "English (US)" },
  { code: "en-GB", label: "English (UK)" },
  { code: "fr-FR", label: "Français" },
  { code: "de-DE", label: "Deutsch" },
  { code: "it-IT", label: "Italiano" },
  { code: "pt-PT", label: "Português" },
] as const;

/** Órdenes en español (de más larga a más corta para que no se pisen). */
const COMMANDS: [RegExp, string][] = [
  [/\s*\b(punto y aparte|nuevo p[aá]rrafo)\b\s*/gi, ".\n\n"],
  [/\s*\b(nueva l[ií]nea|salto de l[ií]nea)\b\s*/gi, "\n"],
  [/\s*\bpunto y seguido\b\s*/gi, ". "],
  [/\s*\bpunto y coma\b\s*/gi, "; "],
  [/\s*\bpuntos suspensivos\b\s*/gi, "... "],
  [/\s*\bdos puntos\b\s*/gi, ": "],
  [/\s*\b(abrir|abre) interrogaci[oó]n\s*/gi, " ¿"],
  [/\s*\b(cerrar|cierra) interrogaci[oó]n\b\s*/gi, "? "],
  [/\s*\b(abrir|abre) exclamaci[oó]n\s*/gi, " ¡"],
  [/\s*\b(cerrar|cierra) exclamaci[oó]n\b\s*/gi, "! "],
  [/\s*\b(abrir|abre) par[eé]ntesis\s*/gi, " ("],
  [/\s*\b(cerrar|cierra) par[eé]ntesis\b\s*/gi, ") "],
  [/\s*\b(abrir|abre) comillas\s*/gi, " «"],
  [/\s*\b(cerrar|cierra) comillas\b\s*/gi, "» "],
  [/\s*\bsigno de interrogaci[oó]n\b\s*/gi, "? "],
  [/\s*\bsigno de exclamaci[oó]n\b\s*/gi, "! "],
  [/\s*\bpunto\b\s*/gi, ". "],
  [/\s*\bcoma\b\s*/gi, ", "],
];

/** Aplica las órdenes de puntuación a un fragmento dictado. */
export function applyCommands(text: string, lang = "es"): string {
  if (!lang.startsWith("es")) return text;
  let t = ` ${text} `;
  for (const [re, rep] of COMMANDS) t = t.replace(re, rep);
  return t.replace(/ {2,}/g, " ").replace(/ +([.,;:!?)»])/g, "$1").replace(/([¿¡(«]) +/g, "$1").replace(/\.{4,}/g, "...").replace(/\.[ \t]+\.(?=\s|$)/g, ".").replace(/^ +| +$/g, "");
}

/** Mayúscula al principio y después de . ! ? o salto de párrafo. */
export function autoCapitalize(text: string): string {
  return text.replace(/(^\s*|[.!?]\s+|\n\s*)([¿¡«("]*)(\p{Ll})/gu, (_, pre: string, open: string, ch: string) => pre + open + ch.toUpperCase());
}

/** Une el texto ya escrito con un fragmento nuevo, cuidando espacios. */
export function joinTranscript(current: string, piece: string): string {
  const p = piece.trim();
  if (!p) return current;
  if (!current) return p;
  if (/[\n(¿¡«]$/.test(current) || /^[.,;:!?)»\n]/.test(p)) return current + p;
  return `${current.replace(/ +$/, "")} ${p}`;
}

/** Texto final de un fragmento: órdenes + mayúsculas, unido al texto previo. */
export function addDictation(current: string, piece: string, lang = "es-ES"): string {
  return autoCapitalize(joinTranscript(current, applyCommands(piece, lang)).replace(/[ \t]+\n/g, "\n"));
}

export function textStats(text: string) {
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  return {
    words,
    chars: text.length,
    // Lectura en voz alta ~150 palabras por minuto.
    minutes: Math.max(words ? 1 : 0, Math.round(words / 150)),
  };
}
