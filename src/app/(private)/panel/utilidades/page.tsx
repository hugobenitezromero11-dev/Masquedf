import type { Metadata } from "next";
import { requireSubscriber } from "@/lib/auth/guards";
import { ToolHeader } from "@/components/panel/tool-header";
import { Utilities } from "@/components/utilities/utilities";
import { UTILITY_TABS, type UtilityTab } from "@/components/utilities/tabs";

export const metadata: Metadata = { title: "Utilidades" };

export default async function UtilitiesPage({ searchParams }: PageProps<"/panel/utilidades">) {
  await requireSubscriber("/panel/utilidades");
  const h = (await searchParams).h;
  const initial = (UTILITY_TABS.find((t) => t.id === h)?.id ?? "qr") as UtilityTab;
  return (
    <>
      <ToolHeader
        title="Utilidades"
        description="Herramientas del día a día para cualquiera: códigos QR, fotos más ligeras, el MP3 de tus vídeos, contraseñas seguras y cuentas claras entre amigos."
        accent="from-sky-500 to-rose-500"
      />
      <Utilities initial={initial} />
    </>
  );
}
