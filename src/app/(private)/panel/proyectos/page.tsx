import type { Metadata } from "next";
import { ActionForm, SelectField, TextAreaField, TextField } from "@/components/forms";
import { InlineAction } from "@/components/inline-action";
import { CountUp, Rise3D } from "@/components/motion/three-d";
import { SubmitButton } from "@/components/submit-button";
import { ButtonLink, Card, cx, EmptyState, PageHeader } from "@/components/ui";
import { requireSubscriber } from "@/lib/auth/guards";
import { getRepo } from "@/lib/data/repo";
import { formatCents } from "@/lib/money";
import { formatMinutes, summarize, type Project, type TimeEntry } from "@/lib/projects/core";
import { formatDate, todayISO } from "@/lib/time";
import { addTime, createProject, deleteProject, deleteTime, setProjectStatus } from "./actions";

export const metadata: Metadata = { title: "Proyectos y horas" };

export default async function ProjectsPage({ searchParams }: PageProps<"/panel/proyectos">) {
  const user = await requireSubscriber("/panel/proyectos");
  const sp = await searchParams;
  const showClosed = sp.ver === "cerrados";
  const repo = await getRepo(user.id);
  const [projects, entries] = await Promise.all([
    repo.list<Project>("projects", { orderBy: "created_at", ascending: false }),
    repo.list<TimeEntry>("time_entries", { orderBy: "day", ascending: false }),
  ]);
  const active = projects.filter((p) => p.status === "activo");
  const shown = projects.filter((p) => (showClosed ? p.status === "cerrado" : p.status === "activo"));
  const summaries = new Map(projects.map((p) => [p.id, summarize(p, entries)]));
  const pendingCents = active.reduce((s, p) => s + (summaries.get(p.id)?.unbilledCents ?? 0), 0);
  const pendingMinutes = active.reduce((s, p) => s + (summaries.get(p.id)?.unbilledMinutes ?? 0), 0);
  const today = todayISO();

  return (
    <>
      <PageHeader
        title="Proyectos y horas"
        description="Apunta las horas que dedicas a cada cliente y factúralas con un clic."
      />

      {pendingMinutes > 0 && (
        <div className="mb-6 rounded-2xl bg-gradient-to-r from-brand-600 to-fuchsia-600 p-5 text-white shadow-lg">
          <p className="text-sm opacity-90">Horas pendientes de facturar</p>
          <p className="mt-1 font-display text-3xl font-bold tabular-nums">
            {formatMinutes(pendingMinutes)} · {formatCents(pendingCents)}
          </p>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-5">
        <div className="min-w-0 space-y-4 xl:col-span-2">
          {active.length > 0 && (
            <Card>
              <h2 className="font-semibold">Apuntar horas</h2>
              <ActionForm action={addTime} className="mt-3 grid gap-3 sm:grid-cols-2">
                <SelectField
                  name="project_id"
                  label="Proyecto"
                  className="sm:col-span-2"
                  options={active.map((p) => ({ value: p.id, label: p.client?.name ? `${p.name} · ${p.client.name}` : p.name }))}
                />
                <TextField name="day" label="Día" type="date" defaultValue={today} max={today} required />
                <TextField name="duration" label="Horas" placeholder="1,5 o 1:30" inputMode="decimal" required />
                <TextField name="description" label="Qué has hecho (opcional)" placeholder="Reunión de arranque" className="sm:col-span-2" maxLength={300} />
                <div className="sm:col-span-2">
                  <SubmitButton pendingText="Apuntando…">Apuntar horas</SubmitButton>
                </div>
              </ActionForm>
            </Card>
          )}

          <Card>
            <h2 className="font-semibold">Nuevo proyecto</h2>
            <ActionForm action={createProject} className="mt-3 grid gap-3 sm:grid-cols-2">
              <TextField name="name" label="Nombre del proyecto" placeholder="Web de Estudio Norte" className="sm:col-span-2" maxLength={120} required />
              <TextField name="client_name" label="Cliente" placeholder="Estudio Norte S.L." maxLength={160} />
              <TextField name="client_email" label="Email del cliente" type="email" maxLength={254} />
              <TextField name="rate" label="Tarifa por hora (€)" placeholder="35" inputMode="decimal" hint="Sin IVA" />
              <TextAreaField name="notes" label="Notas (opcional)" rows={2} className="sm:col-span-2" maxLength={2000} />
              <div className="sm:col-span-2">
                <SubmitButton pendingText="Creando…">Crear proyecto</SubmitButton>
              </div>
            </ActionForm>
          </Card>
        </div>

        <section aria-labelledby="proyectos-titulo" className="min-w-0 space-y-4 xl:col-span-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="proyectos-titulo" className="text-lg font-semibold">{showClosed ? "Proyectos cerrados" : "Proyectos activos"}</h2>
            <div className="flex gap-2 text-sm" role="group" aria-label="Filtrar proyectos">
              <a href="/panel/proyectos" aria-current={!showClosed ? "page" : undefined} className={cx("rounded-full px-3 py-1", !showClosed ? "bg-brand-600 text-white" : "bg-white ring-1 ring-slate-200")}>Activos</a>
              <a href="/panel/proyectos?ver=cerrados" aria-current={showClosed ? "page" : undefined} className={cx("rounded-full px-3 py-1", showClosed ? "bg-brand-600 text-white" : "bg-white ring-1 ring-slate-200")}>Cerrados</a>
            </div>
          </div>

          {shown.length === 0 ? (
            <EmptyState>
              {showClosed ? "No tienes proyectos cerrados." : "Crea tu primer proyecto, apunta las horas que le dedicas y factúralas cuando quieras."}
            </EmptyState>
          ) : (
            <ul className="space-y-4">
              {shown.map((p, i) => {
                const s = summaries.get(p.id)!;
                const recent = entries.filter((e) => e.project_id === p.id).slice(0, 8);
                return (
                  <Rise3D as="li" key={p.id} delay={Math.min(i, 6) * 0.06} hover={false}>
                    <Card>
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="font-display text-lg font-bold text-slate-900">{p.name}</h3>
                          <p className="text-sm text-slate-600">
                            {p.client?.name || "Sin cliente"}
                            {p.hourly_rate_cents > 0 && <> · {formatCents(p.hourly_rate_cents)}/h</>}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          <InlineAction
                            action={setProjectStatus}
                            fields={{ id: p.id, status: p.status === "activo" ? "cerrado" : "activo" }}
                            label={p.status === "activo" ? `Cerrar ${p.name}` : `Reabrir ${p.name}`}
                            variant="ghost"
                            className="px-2 py-1 text-xs"
                          >
                            {p.status === "activo" ? "Cerrar" : "Reabrir"}
                          </InlineAction>
                          <InlineAction action={deleteProject} fields={{ id: p.id }} label={`Borrar ${p.name}`} confirm="¿Borrar el proyecto y todas sus horas? Las facturas ya creadas no se borran." variant="ghost" className="px-2 py-1 text-xs text-red-700">
                            Borrar
                          </InlineAction>
                        </div>
                      </div>

                      <dl className="mt-4 grid grid-cols-3 gap-3 text-center">
                        <div className="rounded-xl bg-slate-50 p-3">
                          <dt className="text-xs text-slate-500">Total</dt>
                          <dd className="font-semibold tabular-nums"><CountUp value={s.totalMinutes} format="hours" /></dd>
                        </div>
                        <div className="rounded-xl bg-amber-50 p-3">
                          <dt className="text-xs text-amber-800">Sin facturar</dt>
                          <dd className="font-semibold tabular-nums text-amber-900"><CountUp value={s.unbilledMinutes} format="hours" /></dd>
                        </div>
                        <div className="rounded-xl bg-emerald-50 p-3">
                          <dt className="text-xs text-emerald-800">Por cobrar</dt>
                          <dd className="font-semibold tabular-nums text-emerald-900"><CountUp value={s.unbilledCents} format="eur" /></dd>
                        </div>
                      </dl>

                      {s.unbilled.length > 0 && (
                        <ButtonLink href={`/panel/facturas/nueva?proyecto=${p.id}`} className="mt-4 w-full sm:w-auto">
                          Facturar <CountUp value={s.unbilledMinutes} format="hours" /> · {formatCents(s.unbilledCents)}
                        </ButtonLink>
                      )}
                      {s.unbilled.length > 0 && p.hourly_rate_cents === 0 && (
                        <p className="mt-2 text-xs text-slate-500">Este proyecto no tiene tarifa: pon el precio por hora en la factura.</p>
                      )}

                      {recent.length > 0 && (
                        <ul className="mt-4 divide-y divide-slate-100 text-sm">
                          {recent.map((e) => (
                            <li key={e.id} className="flex items-center justify-between gap-3 py-2">
                              <span className="min-w-0">
                                <span className="text-slate-500">{formatDate(e.day)}</span>{" "}
                                <span className="text-slate-800">{e.description || "Trabajo"}</span>
                              </span>
                              <span className="flex shrink-0 items-center gap-2">
                                <span className="font-medium tabular-nums">{formatMinutes(e.minutes)}</span>
                                {e.invoice_id ? (
                                  <a href={`/panel/facturas/${e.invoice_id}`} className="rounded bg-emerald-50 px-1.5 py-0.5 text-xs text-emerald-800 ring-1 ring-emerald-200">Facturada</a>
                                ) : (
                                  <InlineAction action={deleteTime} fields={{ id: e.id }} label="Borrar estas horas" variant="ghost" className="px-1.5 py-0.5 text-xs text-red-700">
                                    ✕
                                  </InlineAction>
                                )}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </Card>
                  </Rise3D>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
