import type { Metadata } from "next";
import { requireSubscriber } from "@/lib/auth/guards";
import { ToolHeader } from "@/components/panel/tool-header";
import { Calculators } from "@/components/calculators/calculators";

export const metadata: Metadata = { title: "Calculadoras" };

export default async function CalculatorsPage() {
  await requireSubscriber("/panel/calculadoras");
  return (
    <>
      <ToolHeader
        title="Calculadoras"
        description="IVA, facturas con retención, cuánto cobrar por hora, márgenes, plazos de pago y más. Resultados al instante mientras escribes."
        accent="from-amber-500 to-emerald-400"
      />
      <Calculators />
    </>
  );
}
