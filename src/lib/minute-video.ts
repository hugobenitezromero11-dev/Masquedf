/** Vídeo «Masquedf en 1 minuto» (portada y /masquedf-en-1-minuto). */
export const MINUTE_VIDEO = {
  src: "/video/masquedf-1-minuto.mp4",
  poster: "/video/masquedf-1-minuto-poster.jpg",
  /** Para la etiqueta <video> (más ligera); el JPG queda para redes y Google. */
  posterWeb: "/video/masquedf-1-minuto-poster.webp",
  seconds: 65,
};

/** Capítulos del vídeo (segundo en que empieza cada función). */
export const CHAPTERS = [
  { t: 7, tone: "violet" as const, name: "Primeros pasos" },
  { t: 12.3, tone: "indigo" as const, name: "Tu primera factura" },
  { t: 19.2, tone: "emerald" as const, name: "VERI*FACTU y QR" },
  { t: 24.1, tone: "amber" as const, name: "Presupuesto aceptado" },
  { t: 28.7, tone: "pink" as const, name: "Gastos con una foto" },
  { t: 35.7, tone: "sky" as const, name: "Finanzas e IVA" },
  { t: 40.6, tone: "teal" as const, name: "Envío a tu gestoría" },
  { t: 45.1, tone: "fuchsia" as const, name: "Asistente con IA" },
  { t: 50.9, tone: "rose" as const, name: "Y mucho más" },
] as const;
