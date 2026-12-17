import type { Metadata } from "next";
import { AssistantChat } from "@/components/assistant/chat";
import { requireSubscriber } from "@/lib/auth/guards";
import { currentUsage, iaConfigured, iaSimulated } from "@/lib/ia/server";
import { PRESETS } from "@/lib/ia/shared";
import { LIMITE_DIA, LIMITE_MES } from "@/lib/ia/shared";

export const metadata: Metadata = { title: "Asistente IA" };

export default async function AsistentePage() {
  const user = await requireSubscriber("/panel/asistente");
  const usage = await currentUsage(user.id);
  const left = Math.max(0, Math.min(LIMITE_DIA - usage.dia, LIMITE_MES - usage.mes));
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
          Asistente IA <span className="align-middle text-base font-semibold text-fuchsia-600">✨ incluido</span>
        </h1>
        <p className="mt-1 text-slate-600">
          Pregúntale por tus números («¿cuánto IVA llevo?», «¿quién me debe dinero?») o pídele emails, resúmenes e ideas… y guárdalo en tus notas o tareas con un toque.
        </p>
      </div>
      {iaConfigured() || iaSimulated() ? (
        <AssistantChat initialLeft={left} />
      ) : (
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-fuchsia-500 text-xl text-white shadow-lg shadow-brand-500/30">✨</span>
            <div>
              <p className="font-display text-lg font-bold text-slate-900">Muy pronto disponible</p>
              <p className="text-sm text-slate-600">Estamos activando el asistente. Esto es lo que podrás hacer:</p>
            </div>
          </div>
          <ul className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {PRESETS.map((p) => (
              <li key={p.label} className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50/60 px-3 py-2.5 text-sm font-medium text-slate-600">
                <span aria-hidden="true" className="text-lg">{p.emoji}</span>
                {p.label}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
