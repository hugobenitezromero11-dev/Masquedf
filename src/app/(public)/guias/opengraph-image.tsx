import { ogCard, OG_SIZE } from "@/lib/og/card";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Guías para autónomos de Masquedf";

export default async function Image() {
  return ogCard({ kicker: "Guías", title: "Guías para autónomos: impuestos, facturas y trámites", chips: ["Verifactu", "Modelo 303", "Gastos deducibles"] });
}
