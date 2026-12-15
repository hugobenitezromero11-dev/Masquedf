/** Pestañas de Utilidades (módulo compartido por servidor y cliente). */
export const UTILITY_TABS = [
  { id: "qr", label: "Código QR", emoji: "▦", text: "Wifi, web, contacto, WhatsApp", color: "from-slate-700 to-slate-900" },
  { id: "imagenes", label: "Optimizar imágenes", emoji: "🖼", text: "Comprimir, redimensionar, quitar GPS", color: "from-sky-500 to-cyan-400" },
  { id: "audio", label: "Audio y MP3", emoji: "🎧", text: "Saca el MP3 de un vídeo · grabadora", color: "from-rose-500 to-fuchsia-500" },
  { id: "claves", label: "Contraseñas", emoji: "🔐", text: "Seguras y fáciles de recordar", color: "from-emerald-500 to-teal-400" },
  { id: "gastos", label: "Dividir gastos", emoji: "🧮", text: "Viajes, cenas, piso compartido", color: "from-amber-500 to-orange-400" },
] as const;
export type UtilityTab = (typeof UTILITY_TABS)[number]["id"];
