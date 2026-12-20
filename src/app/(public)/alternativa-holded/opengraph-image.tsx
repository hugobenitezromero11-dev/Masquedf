import { ogCard, OG_SIZE } from "@/lib/og/card";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "La alternativa a Holded para autónomos";

export default async function Image() {
  return ogCard({
    kicker: "Comparativa",
    title: "La alternativa a Holded para autónomos",
    chips: ["4,99 €/mes", "IVA incluido", "Sin permanencia"],
  });
}
