export type Reminder = { id: string; title: string; at: string; kind: "tarea" | "cita"; href: string };

type TaskLike = { id: string; title: string; remind_at: string | null; done: boolean };
type ApptLike = { id: string; title: string; starts_at: string; remind_minutes: number | null };

/** Recordatorios entre `from` y `to` (ISO), ordenados por hora. */
export function collectReminders(tasks: TaskLike[], appts: ApptLike[], from: Date, to: Date): Reminder[] {
  const inRange = (iso: string) => {
    const t = new Date(iso).getTime();
    return t >= from.getTime() && t <= to.getTime();
  };
  const out: Reminder[] = [];
  for (const t of tasks) {
    if (!t.done && t.remind_at && inRange(t.remind_at)) {
      out.push({ id: `t-${t.id}`, title: t.title, at: t.remind_at, kind: "tarea", href: "/panel/tareas" });
    }
  }
  for (const a of appts) {
    if (a.remind_minutes === null || a.remind_minutes === undefined) continue;
    const at = new Date(new Date(a.starts_at).getTime() - a.remind_minutes * 60000).toISOString();
    if (inRange(at)) out.push({ id: `c-${a.id}`, title: a.title, at, kind: "cita", href: "/panel/notas?vista=citas" });
  }
  return out.sort((a, b) => a.at.localeCompare(b.at));
}
