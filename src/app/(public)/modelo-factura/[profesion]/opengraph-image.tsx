import { PROFESSIONS, profession } from "@/lib/invoice-professions";
import { ogCard, OG_SIZE } from "@/lib/og/card";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Modelo de factura gratis de Masquedf";

export function generateStaticParams() {
  return PROFESSIONS.map((p) => ({ profesion: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ profesion: string }> }) {
  const p = profession((await params).profesion);
  return ogCard({
    kicker: "Modelo de factura gratis",
    title: p ? `Factura para ${p.plural}` : "Modelos de factura",
    chips: ["Gratis", "PDF", p ? (p.vat ? `IVA ${p.vat} %` : "Exenta de IVA") : "Sin registro"],
  });
}
