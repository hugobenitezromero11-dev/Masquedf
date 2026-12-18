/** Vídeo «Masquedf en 1 minuto» (portada y /masquedf-en-1-minuto). */
export const MINUTE_VIDEO = {
  src: "/video/masquedf-1-minuto.mp4",
  poster: "/video/masquedf-1-minuto-poster.jpg",
  seconds: 65,
};

/** Capítulos del vídeo (segundo en que empieza cada función). */
export const CHAPTERS = [
  { t: 7, emoji: "🚀", name: "Primeros pasos" },
  { t: 12.3, emoji: "🧾", name: "Tu primera factura" },
  { t: 19.2, emoji: "✅", name: "VERI*FACTU y QR" },
  { t: 24.1, emoji: "🤝", name: "Presupuesto aceptado" },
  { t: 28.7, emoji: "📸", name: "Gastos con una foto" },
  { t: 35.7, emoji: "📊", name: "Finanzas e IVA" },
  { t: 40.6, emoji: "📦", name: "Envío a tu gestoría" },
  { t: 45.1, emoji: "✨", name: "Asistente con IA" },
  { t: 50.9, emoji: "🧰", name: "Y mucho más" },
] as const;
