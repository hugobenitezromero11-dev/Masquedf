import { Title3D } from "@/components/motion/title-3d";
import type { ReactNode } from "react";

export const LEGAL_UPDATED = "15 de diciembre de 2026";

/** Contenedor común de los textos legales (marcados como borrador). */
export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      <p className="mb-4 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
        Borrador pendiente de revisión legal.
      </p>
      <Title3D as="h1" className="text-3xl font-bold tracking-tight">{title}</Title3D>
      <p className="mt-2 text-sm text-slate-500">Última actualización: {LEGAL_UPDATED}</p>
      <div className="legal mt-8 space-y-4 text-[15px] leading-relaxed text-slate-700 [&_a]:text-brand-700 [&_a]:underline [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-slate-900 [&_li]:ml-5 [&_ul]:list-disc [&_ul]:space-y-1">
        {children}
      </div>
    </article>
  );
}
