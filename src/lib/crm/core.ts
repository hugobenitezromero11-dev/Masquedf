/** CRM sencillo: oportunidades por etapas. */

export const STAGES = [
  { id: "nuevo", label: "Nuevos", color: "bg-sky-500" },
  { id: "contactado", label: "Contactados", color: "bg-violet-500" },
  { id: "propuesta", label: "Presupuesto enviado", color: "bg-amber-500" },
  { id: "ganado", label: "Ganados", color: "bg-emerald-500" },
  { id: "perdido", label: "Perdidos", color: "bg-slate-400" },
] as const;

export type Stage = (typeof STAGES)[number]["id"];
export const STAGE_IDS = STAGES.map((s) => s.id) as [Stage, ...Stage[]];
export const OPEN_STAGES: Stage[] = ["nuevo", "contactado", "propuesta"];

export type Lead = {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  stage: Stage;
  value_cents: number;
  next_date: string | null;
  notes: string;
  created_at: string;
  updated_at: string;
};

/** Etapa siguiente en el embudo (los cerrados no avanzan). */
export function nextStage(stage: Stage): Stage | null {
  const i = OPEN_STAGES.indexOf(stage);
  if (i === -1) return null;
  return i === OPEN_STAGES.length - 1 ? "ganado" : OPEN_STAGES[i + 1];
}

export function pipeline(leads: Pick<Lead, "stage" | "value_cents">[]) {
  const sum = (st: Stage[]) => leads.filter((l) => st.includes(l.stage)).reduce((s, l) => s + l.value_cents, 0);
  const won = leads.filter((l) => l.stage === "ganado").length;
  const lost = leads.filter((l) => l.stage === "perdido").length;
  return {
    openCents: sum(OPEN_STAGES),
    wonCents: sum(["ganado"]),
    winRate: won + lost ? Math.round((won / (won + lost)) * 100) : null,
  };
}
