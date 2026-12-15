import { ogCard, OG_SIZE } from "@/lib/og/card";

export const alt = "Masquedf: tu oficina de autónomo en un solo sitio, con asistente de IA";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogCard({
    kicker: "masquedf.netlify.app",
    title: "Tu oficina de autónomo, en un solo sitio",
    chips: ["4,99 €/mes", "Asistente con IA", "Facturas", "+20 herramientas"],
  });
}
