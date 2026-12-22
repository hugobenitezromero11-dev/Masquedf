import type { Metadata } from "next";
import { requireSubscriber } from "@/lib/auth/guards";
import { ToolHeader } from "@/components/panel/tool-header";
import { PaperReader } from "@/components/paper/paper-reader";

export const metadata: Metadata = { title: "Foto a un papel" };

export default async function PapersPage() {
  await requireSubscriber("/panel/papeles");
  return (
    <>
      <ToolHeader title="Foto a un papel" description="Hazle una foto a una factura, un seguro, una multa o un contrato. Te decimos qué es, qué te juegas y qué hacer." />
      <PaperReader free={false} />
    </>
  );
}
