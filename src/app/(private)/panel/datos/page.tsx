import type { Metadata } from "next";
import { DataCleanerForm } from "@/components/data-cleaner-form";
import { PageHeader } from "@/components/ui";
import { requireSubscriber } from "@/lib/auth/guards";
import { cleanData } from "./actions";

export const metadata: Metadata = { title: "Limpiar datos" };

export default async function DatosPage() {
  await requireSubscriber("/panel/datos");
  return (
    <>
      <PageHeader
        title="Limpiar datos"
        description="Ordena listas de contactos y hojas de cálculo: quita duplicados, normaliza emails y teléfonos y conviértelas a CSV, vCard o JSON. También extrae emails y teléfonos de un PDF."
      />
      <DataCleanerForm action={cleanData} />
    </>
  );
}
