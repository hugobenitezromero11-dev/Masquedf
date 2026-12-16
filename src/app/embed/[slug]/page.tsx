import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EMBEDDABLE, FREE_TOOLS_PATH, freeTool, type FreeToolSlug } from "@/lib/free-tools";
import { appUrl } from "@/lib/env";
import { ToolWidget } from "@/components/free-tools/tool-widget";

export function generateStaticParams() {
  return Object.keys(EMBEDDABLE).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/embed/[slug]">): Promise<Metadata> {
  const tool = freeTool((await params).slug);
  if (!tool) return {};
  return {
    title: tool.name,
    // La versión para insertar no compite en Google con la página original.
    robots: { index: false, follow: true },
    alternates: { canonical: `${FREE_TOOLS_PATH}/${tool.slug}` },
  };
}

/**
 * Calculadora para insertar en otras webs (gestorías, blogs…) con un iframe.
 * Sin cabecera ni pie de la web; con un enlace a Masquedf.
 */
export default async function EmbedPage({ params }: PageProps<"/embed/[slug]">) {
  const tool = freeTool((await params).slug);
  if (!tool || !(tool.slug in EMBEDDABLE)) notFound();
  const url = `${appUrl()}${FREE_TOOLS_PATH}/${tool.slug}?utm_source=embed&utm_medium=iframe`;
  return (
    <main data-embed className="min-h-full bg-white p-3 sm:p-5">
      <h1 className="mb-4 flex items-center gap-2 font-display text-lg font-bold text-slate-900">
        <span aria-hidden="true">{tool.emoji}</span> {tool.name}
      </h1>
      <ToolWidget slug={tool.slug as FreeToolSlug} bare />
      <p className="mt-4 border-t border-slate-100 pt-3 text-center text-xs text-slate-500">
        <a href={url} target="_blank" rel="noopener" className="font-semibold text-brand-700 hover:underline">
          {tool.name}
        </a>{" "}
        gratis de{" "}
        <a href={`${appUrl()}/?utm_source=embed&utm_medium=iframe`} target="_blank" rel="noopener" className="font-semibold text-brand-700 hover:underline">
          Masquedf
        </a>{" "}
        · herramientas para autónomos
      </p>
    </main>
  );
}
