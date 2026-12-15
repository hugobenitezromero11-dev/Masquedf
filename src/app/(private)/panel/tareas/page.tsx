import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm, SelectField, TextAreaField, TextField } from "@/components/forms";
import { DownloadButton } from "@/components/download-button";
import { InlineAction } from "@/components/inline-action";
import { SubmitButton } from "@/components/submit-button";
import { Card, cx, EmptyState, PageHeader } from "@/components/ui";
import { requireSubscriber } from "@/lib/auth/guards";
import { getRepo } from "@/lib/data/repo";
import { formatDate, formatDateTime, todayISO } from "@/lib/time";
import { bestStreak, currentStreak, lastNDays } from "@/lib/tools/habits";
import { buildIcs } from "@/lib/tools/ics";
import { createHabit, createTask, deleteHabit, deleteTask, toggleHabitDay, toggleTask } from "./actions";

export const metadata: Metadata = { title: "Tareas y hábitos" };

type Task = {
  id: string;
  title: string;
  notes: string;
  due_date: string | null;
  remind_at: string | null;
  priority: "baja" | "media" | "alta";
  done: boolean;
  created_at: string;
};
type Habit = { id: string; name: string; created_at: string };
type HabitLog = { id: string; habit_id: string; day: string };

const PRIORITY_ORDER = { alta: 0, media: 1, baja: 2 };
const PRIORITY_STYLE = {
  alta: "bg-red-50 text-red-800 ring-red-200",
  media: "bg-amber-50 text-amber-900 ring-amber-200",
  baja: "bg-slate-50 text-slate-700 ring-slate-200",
};

function taskIcs(t: Task): string {
  const start = t.remind_at ? new Date(t.remind_at) : new Date(`${t.due_date}T00:00:00Z`);
  return buildIcs([
    {
      uid: `tarea-${t.id}`,
      title: t.title,
      start,
      allDay: !t.remind_at,
      description: t.notes || undefined,
      alarmMinutesBefore: t.remind_at ? 0 : null,
    },
  ]);
}

export default async function TasksPage({ searchParams }: PageProps<"/panel/tareas">) {
  const user = await requireSubscriber("/panel/tareas");
  const sp = await searchParams;
  const showDone = sp.ver === "hechas";
  const repo = await getRepo(user.id);
  const today = todayISO();
  const week = lastNDays(today, 7);

  const [tasks, habits, logs] = await Promise.all([
    repo.list<Task>("tasks", { filters: [{ column: "done", op: "eq", value: showDone }] }),
    repo.list<Habit>("habits", { orderBy: "created_at" }),
    repo.list<HabitLog>("habit_logs", { filters: [{ column: "day", op: "gte", value: lastNDays(today, 400)[0] }] }),
  ]);

  tasks.sort((a, b) => {
    const da = a.due_date ?? "9999";
    const db = b.due_date ?? "9999";
    return da.localeCompare(db) || PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
  });

  const logsByHabit = new Map<string, string[]>();
  for (const l of logs) logsByHabit.set(l.habit_id, [...(logsByHabit.get(l.habit_id) ?? []), l.day]);
  const weekdayFmt = new Intl.DateTimeFormat("es-ES", { weekday: "short", timeZone: "UTC" });

  return (
    <>
      <PageHeader title="Tareas y hábitos" description="Organiza tu día y construye rutinas." />

      <div className="grid gap-6 xl:grid-cols-5">
        <section aria-labelledby="tareas-titulo" className="min-w-0 space-y-4 xl:col-span-3">
          <h2 id="tareas-titulo" className="text-lg font-semibold">Tareas</h2>
          <Card>
            <ActionForm action={createTask} className="grid gap-3 sm:grid-cols-6">
              <TextField name="title" label="Nueva tarea" placeholder="Llamar a la gestoría" className="sm:col-span-6" maxLength={200} required />
              <TextField name="due_date" label="Fecha límite" type="date" className="sm:col-span-2" />
              <SelectField
                name="priority"
                label="Prioridad"
                defaultValue="media"
                className="sm:col-span-2"
                options={[
                  { value: "alta", label: "Alta" },
                  { value: "media", label: "Media" },
                  { value: "baja", label: "Baja" },
                ]}
              />
              <TextField name="remind_at" label="Recordarme" type="datetime-local" className="sm:col-span-2" hint="Hora de España" />
              <TextAreaField name="notes" label="Notas (opcional)" rows={2} className="sm:col-span-6" maxLength={2000} />
              <div className="sm:col-span-6">
                <SubmitButton pendingText="Añadiendo…">Añadir tarea</SubmitButton>
              </div>
            </ActionForm>
          </Card>

          <div className="flex gap-2 text-sm" role="group" aria-label="Filtrar tareas">
            <Link href="/panel/tareas" aria-current={!showDone ? "page" : undefined} className={cx("rounded-full px-3 py-1", !showDone ? "bg-brand-600 text-white" : "bg-white ring-1 ring-slate-200")}>
              Pendientes
            </Link>
            <Link href="/panel/tareas?ver=hechas" aria-current={showDone ? "page" : undefined} className={cx("rounded-full px-3 py-1", showDone ? "bg-brand-600 text-white" : "bg-white ring-1 ring-slate-200")}>
              Completadas
            </Link>
          </div>

          {tasks.length === 0 ? (
            <EmptyState>{showDone ? "Aún no has completado ninguna tarea." : "No tienes tareas pendientes. ¡Bien hecho!"}</EmptyState>
          ) : (
            <ul className="space-y-2">
              {tasks.map((t) => {
                const overdue = !t.done && t.due_date && t.due_date < today;
                const dueToday = !t.done && t.due_date === today;
                return (
                  <li key={t.id} className="flex items-start gap-3 rounded-lg border border-slate-200 bg-white p-3">
                    <InlineAction
                      action={toggleTask}
                      fields={{ id: t.id }}
                      label={t.done ? `Marcar "${t.title}" como pendiente` : `Completar "${t.title}"`}
                      pressed={t.done}
                      className={cx(
                        "mt-0.5 grid h-6 w-6 place-items-center rounded-full border-2",
                        t.done ? "border-emerald-600 bg-emerald-600 text-white" : "border-slate-300 hover:border-brand-500",
                      )}
                    >
                      {t.done ? "✓" : ""}
                    </InlineAction>
                    <div className="min-w-0 flex-1">
                      <p className={cx("font-medium", t.done && "text-slate-500 line-through")}>{t.title}</p>
                      {t.notes && <p className="mt-0.5 whitespace-pre-wrap text-sm text-slate-600">{t.notes}</p>}
                      <div className="mt-1 flex flex-wrap gap-2 text-xs">
                        <span className={cx("rounded px-1.5 py-0.5 ring-1", PRIORITY_STYLE[t.priority])}>Prioridad {t.priority}</span>
                        {t.due_date && (
                          <span className={cx("rounded px-1.5 py-0.5 ring-1", overdue ? "bg-red-50 text-red-800 ring-red-200" : dueToday ? "bg-amber-50 text-amber-900 ring-amber-200" : "bg-slate-50 text-slate-700 ring-slate-200")}>
                            {overdue ? "Vencida · " : dueToday ? "Hoy · " : ""}
                            {formatDate(t.due_date)}
                          </span>
                        )}
                        {t.remind_at && <span className="rounded bg-sky-50 px-1.5 py-0.5 text-sky-900 ring-1 ring-sky-200">🔔 {formatDateTime(t.remind_at)}</span>}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      {(t.due_date || t.remind_at) && (
                        <DownloadButton filename={`tarea-${t.id.slice(0, 8)}.ics`} content={taskIcs(t)} mime="text/calendar" variant="ghost" className="px-2 py-1 text-xs" title="Añadir a mi calendario">
                          .ics
                        </DownloadButton>
                      )}
                      <InlineAction action={deleteTask} fields={{ id: t.id }} label={`Borrar "${t.title}"`} confirm="¿Borrar esta tarea?" variant="ghost" className="px-2 py-1 text-xs text-red-700">
                        Borrar
                      </InlineAction>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section aria-labelledby="habitos-titulo" className="min-w-0 space-y-4 xl:col-span-2">
          <h2 id="habitos-titulo" className="text-lg font-semibold">Hábitos</h2>
          <Card>
            <ActionForm action={createHabit} className="flex items-end gap-2">
              <TextField name="name" label="Nuevo hábito" placeholder="Revisar el correo a las 9" className="flex-1" maxLength={100} />
              <SubmitButton pendingText="…">Añadir</SubmitButton>
            </ActionForm>
          </Card>
          {habits.length === 0 ? (
            <EmptyState>Añade un hábito y márcalo cada día para crear tu racha.</EmptyState>
          ) : (
            <Card className="relative overflow-x-auto p-0">
              <table className="w-full text-sm">
                <caption className="sr-only">Hábitos de los últimos 7 días</caption>
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500">
                    <th scope="col" className="px-3 py-2 text-left font-medium">Hábito</th>
                    {week.map((d) => (
                      <th key={d} scope="col" className={cx("px-1 py-2 font-medium", d === today && "text-brand-700")}>
                        {weekdayFmt.format(new Date(`${d}T00:00:00Z`)).slice(0, 2)}
                        <span className="block">{d.slice(8)}</span>
                      </th>
                    ))}
                    <th scope="col" className="px-2 py-2 font-medium">Racha</th>
                    <th scope="col"><span className="sr-only">Acciones</span></th>
                  </tr>
                </thead>
                <tbody>
                  {habits.map((h) => {
                    const days = logsByHabit.get(h.id) ?? [];
                    const set = new Set(days);
                    return (
                      <tr key={h.id} className="border-b border-slate-100 last:border-0">
                        <th scope="row" className="px-3 py-2 text-left font-medium">{h.name}</th>
                        {week.map((d) => (
                          <td key={d} className="px-1 py-2 text-center">
                            <InlineAction
                              action={toggleHabitDay}
                              fields={{ habit_id: h.id, day: d }}
                              label={`${h.name}, ${formatDate(d)}: ${set.has(d) ? "hecho" : "sin hacer"}`}
                              pressed={set.has(d)}
                              className={cx("h-7 w-7 rounded-md border", set.has(d) ? "border-emerald-600 bg-emerald-500 text-white" : "border-slate-300 bg-white hover:border-brand-500")}
                            >
                              {set.has(d) ? "✓" : ""}
                            </InlineAction>
                          </td>
                        ))}
                        <td className="px-2 py-2 text-center" title={`Mejor racha: ${bestStreak(days)} días`}>
                          <span className="font-semibold">{currentStreak(days, today)}</span>
                          <span className="block text-[10px] text-slate-500">máx. {bestStreak(days)}</span>
                        </td>
                        <td className="px-2">
                          <InlineAction action={deleteHabit} fields={{ id: h.id }} label={`Borrar hábito "${h.name}"`} confirm="¿Borrar este hábito y su historial?" className="text-xs text-red-700 hover:underline">
                            ✕
                          </InlineAction>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </Card>
          )}
        </section>
      </div>
    </>
  );
}
