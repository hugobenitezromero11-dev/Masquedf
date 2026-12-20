import type { Metadata } from "next";
import { ActionForm, TextAreaField, TextField } from "@/components/forms";
import { InlineAction } from "@/components/inline-action";
import { CountUp, Rise3D } from "@/components/motion/three-d";
import { SubmitButton } from "@/components/submit-button";
import { Card, cx, PageHeader } from "@/components/ui";
import { requireSubscriber } from "@/lib/auth/guards";
import { nextStage, pipeline, STAGES, type Lead } from "@/lib/crm/core";
import { getRepo } from "@/lib/data/repo";
import { formatCents } from "@/lib/money";
import { formatDate, todayISO } from "@/lib/time";
import { createLead, deleteLead, moveLead } from "./actions";

export const metadata: Metadata = { title: "Clientes (CRM)" };

const NEXT_LABEL: Record<string, string> = {
  nuevo: "Ya le he contactado →",
  contactado: "Presupuesto enviado →",
  propuesta: "¡Ganado! ✓",
};

export default async function CrmPage() {
  const user = await requireSubscriber("/panel/crm");
  const repo = await getRepo(user.id);
  const leads = await repo.list<Lead>("crm_leads", { orderBy: "updated_at", ascending: false });
  const today = todayISO();
  const p = pipeline(leads);
  const due = leads.filter((l) => l.next_date && l.next_date <= today && (l.stage === "nuevo" || l.stage === "contactado" || l.stage === "propuesta"));

  return (
    <>
      <PageHeader title="Clientes (CRM)" description="Sigue a cada posible cliente desde el primer contacto hasta que te contrata." />

      <dl className="mb-6 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
          <dt className="text-xs text-slate-500">En juego</dt>
          <dd className="font-display text-2xl font-bold tabular-nums text-slate-900"><CountUp value={p.openCents} format="eur" /></dd>
        </div>
        <div className="rounded-2xl bg-emerald-50 p-4 ring-1 ring-emerald-100">
          <dt className="text-xs text-emerald-800">Ganado</dt>
          <dd className="font-display text-2xl font-bold tabular-nums text-emerald-900"><CountUp value={p.wonCents} format="eur" /></dd>
        </div>
        <div className="rounded-2xl bg-violet-50 p-4 ring-1 ring-violet-100">
          <dt className="text-xs text-violet-800">Tasa de éxito</dt>
          <dd className="font-display text-2xl font-bold tabular-nums text-violet-900">{p.winRate === null ? "—" : `${p.winRate} %`}</dd>
        </div>
      </dl>

      {due.length > 0 && (
        <div className="mb-6 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200" role="status">
          <strong>🔔 Hoy toca seguimiento:</strong> {due.map((l) => l.name).join(", ")}.
        </div>
      )}

      <Card className="mb-6">
        <h2 className="font-semibold">Nuevo contacto</h2>
        <ActionForm action={createLead} className="mt-3 grid gap-3 sm:grid-cols-6">
          <TextField name="name" label="Nombre" placeholder="Laura Gómez" className="sm:col-span-2" maxLength={160} required />
          <TextField name="company" label="Empresa (opcional)" className="sm:col-span-2" maxLength={160} />
          <TextField name="value" label="Valor estimado (€)" placeholder="600" inputMode="decimal" className="sm:col-span-2" />
          <TextField name="email" label="Email" type="email" className="sm:col-span-2" maxLength={254} />
          <TextField name="phone" label="Teléfono" type="tel" className="sm:col-span-2" maxLength={40} />
          <TextField name="next_date" label="Próximo seguimiento" type="date" className="sm:col-span-2" />
          <TextAreaField name="notes" label="Notas (opcional)" rows={2} className="sm:col-span-6" maxLength={2000} />
          <div className="sm:col-span-6">
            <SubmitButton pendingText="Añadiendo…">Añadir contacto</SubmitButton>
          </div>
        </ActionForm>
      </Card>

      <div className="-mx-4 overflow-x-auto px-4 pb-4">
        <div className="grid min-w-[64rem] grid-cols-5 gap-3">
          {STAGES.map((st) => {
            const col = leads.filter((l) => l.stage === st.id);
            const total = col.reduce((s, l) => s + l.value_cents, 0);
            return (
              <section key={st.id} aria-labelledby={`col-${st.id}`} className="rounded-2xl bg-slate-100/70 p-2">
                <h2 id={`col-${st.id}`} className="flex items-center justify-between gap-2 px-2 py-1 text-sm font-semibold text-slate-800">
                  <span className="flex items-center gap-2">
                    <span aria-hidden="true" className={cx("h-2.5 w-2.5 rounded-full", st.color)} />
                    {st.label} <span className="font-normal text-slate-500">({col.length})</span>
                  </span>
                  {total > 0 && <span className="text-xs font-medium tabular-nums text-slate-500">{formatCents(total)}</span>}
                </h2>
                <ul className="mt-2 space-y-2">
                  {col.map((l, j) => {
                    const next = nextStage(l.stage);
                    const late = l.next_date && l.next_date <= today && next;
                    return (
                      <Rise3D as="li" key={l.id} delay={Math.min(j, 6) * 0.05} className="rounded-xl bg-white p-3 text-sm shadow-sm ring-1 ring-slate-200">
                        <p className="font-semibold text-slate-900">{l.name}</p>
                        {l.company && <p className="text-xs text-slate-500">{l.company}</p>}
                        {l.value_cents > 0 && <p className="mt-1 font-medium tabular-nums text-slate-800">{formatCents(l.value_cents)}</p>}
                        <div className="mt-1 flex flex-wrap gap-x-2 text-xs">
                          {l.email && <a href={`mailto:${l.email}`} className="text-brand-700 underline">Email</a>}
                          {l.phone && <a href={`tel:${l.phone.replace(/\s/g, "")}`} className="text-brand-700 underline">Llamar</a>}
                          {l.phone && (
                            <a href={`https://wa.me/${l.phone.replace(/\D/g, "").replace(/^(?!34)(\d{9})$/, "34$1")}`} target="_blank" rel="noopener noreferrer" className="text-brand-700 underline">
                              WhatsApp
                            </a>
                          )}
                        </div>
                        {l.next_date && next && (
                          <p className={cx("mt-1 inline-block rounded px-1.5 py-0.5 text-xs ring-1", late ? "bg-amber-50 text-amber-900 ring-amber-200" : "bg-slate-50 text-slate-600 ring-slate-200")}>
                            Seguimiento: {formatDate(l.next_date)}
                          </p>
                        )}
                        {l.notes && <p className="mt-1 line-clamp-3 whitespace-pre-wrap text-xs text-slate-600">{l.notes}</p>}
                        <div className="mt-2 flex flex-wrap gap-1">
                          {next && (
                            <InlineAction action={moveLead} fields={{ id: l.id, stage: next }} label={`Mover a ${l.name} a la siguiente etapa`} variant="secondary" className="px-2 py-1 text-xs">
                              {NEXT_LABEL[l.stage]}
                            </InlineAction>
                          )}
                          {(l.stage === "contactado" || l.stage === "nuevo") && (
                            <a
                              href={`/panel/facturas/nueva?tipo=presupuesto&contacto=${l.id}`}
                              className="rounded-xl px-2 py-1 text-xs font-semibold text-brand-700 hover:bg-brand-50"
                            >
                              Hacer presupuesto
                            </a>
                          )}
                          {next && (
                            <InlineAction action={moveLead} fields={{ id: l.id, stage: "perdido" }} label={`Marcar a ${l.name} como perdido`} variant="ghost" className="px-2 py-1 text-xs text-slate-500">
                              Perdido
                            </InlineAction>
                          )}
                          {!next && (
                            <InlineAction action={moveLead} fields={{ id: l.id, stage: "contactado" }} label={`Reabrir ${l.name}`} variant="ghost" className="px-2 py-1 text-xs">
                              Reabrir
                            </InlineAction>
                          )}
                          <InlineAction action={deleteLead} fields={{ id: l.id }} label={`Borrar a ${l.name}`} confirm="¿Borrar este contacto?" variant="ghost" className="px-2 py-1 text-xs text-red-700">
                            Borrar
                          </InlineAction>
                        </div>
                      </Rise3D>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
    </>
  );
}
