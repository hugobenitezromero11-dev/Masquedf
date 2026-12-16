import { GUIDES, guide } from "@/lib/guides";
import { ogCard, OG_SIZE } from "@/lib/og/card";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Guía para autónomos de Masquedf";

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const g = guide((await params).slug);
  return ogCard({
    kicker: "Guía para autónomos",
    title: g?.title ?? "Guías para autónomos",
    chips: ["Actualizada", `${g?.minutes ?? 5} min de lectura`, "Sin tecnicismos"],
  });
}
