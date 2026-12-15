import { FREE_TOOLS, freeTool } from "@/lib/free-tools";
import { ogCard, OG_SIZE } from "@/lib/og/card";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Herramienta gratis de Masquedf";

export function generateStaticParams() {
  return FREE_TOOLS.map((t) => ({ slug: t.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const tool = freeTool((await params).slug);
  return ogCard({
    kicker: "Herramienta gratis",
    title: tool?.h1 ?? "Herramientas gratis",
    chips: ["Gratis", "Sin registro", "En el móvil"],
  });
}
