import { BRAND } from "@/lib/brand";
import { ogCard, OG_SIZE } from "@/lib/og/card";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = `${BRAND.name} frente a Holded y Quipu`;

export default async function Image() {
  return ogCard({
    kicker: "Comparativa",
    title: `${BRAND.name} frente a Holded y Quipu`,
    chips: ["4,99 €/mes", "IVA incluido", "Sin permanencia"],
  });
}
