import type { Metadata } from "next";
import { requireSubscriber } from "@/lib/auth/guards";
import { ToolHeader } from "@/components/panel/tool-header";
import { VoiceStudio } from "@/components/voice/voice-studio";

export const metadata: Metadata = { title: "Voz a texto" };

export default async function VoicePage() {
  await requireSubscriber("/panel/voz");
  return (
    <>
      <ToolHeader
        title="Voz a texto"
        description="Dicta correos, notas o presupuestos y conviértelos en texto. También puedes escuchar cualquier texto en voz alta."
        accent="from-fuchsia-500 to-sky-400"
      />
      <VoiceStudio />
    </>
  );
}
