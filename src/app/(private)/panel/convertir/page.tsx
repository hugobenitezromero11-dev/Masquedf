import type { Metadata } from "next";
import { requireSubscriber } from "@/lib/auth/guards";
import { Converter } from "@/components/converter/converter";
import { ToolHeader } from "@/components/panel/tool-header";

export const metadata: Metadata = { title: "Conversor de archivos" };

export default async function ConvertPage() {
  await requireSubscriber("/panel/convertir");
  return (
    <>
      <ToolHeader
        title="Conversor de archivos"
        description="PDF, Word, Excel, LibreOffice, CSV, libros EPUB, fotos e iconos. Tus archivos se convierten en tu propio dispositivo: no se suben a ningún servidor."
        accent="from-brand-500 to-fuchsia-500"
      />
      <Converter />
    </>
  );
}
