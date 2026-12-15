import type { Metadata } from "next";
import Link from "next/link";
import { DownloadButton } from "@/components/download-button";
import { ActionForm, SelectField, TextAreaField, TextField } from "@/components/forms";
import { InlineAction } from "@/components/inline-action";
import { SubmitButton } from "@/components/submit-button";
import { ButtonLink, Card, cx, EmptyState, inputClass, PageHeader } from "@/components/ui";
import { requireSubscriber } from "@/lib/auth/guards";
import { getRepo } from "@/lib/data/repo";
import { APP_TIMEZONE, formatDateTime, todayISO } from "@/lib/time";
import { buildIcs, type CalendarEvent } from "@/lib/tools/ics";
import {
  allTags,
  DURATION_OPTIONS,
  filterNotes,
  noteToMarkdown,
  notesToMarkdown,
  REMINDER_OPTIONS,
  slugify,
  splitAppointments,
  type Appointment,
  type Note,
} from "@/lib/tools/notes";
import { idSchema } from "@/lib/validation/common";
import { createAppointment, deleteAppointment, deleteNote, saveNote, togglePin } from "./actions";

export const metadata: Metadata = { title: "Notas y citas" };

const dayKey = (iso: string) => todayISO(new Date(iso));
const dayLabel = (day: string) => {
  const today = todayISO();
  const tomorrow = todayISO(new Date(Date.now() + 86400000));
  if (day === today) return "Hoy";
  if (day === tomorrow) return "Mañana";
  const s = new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(
    new Date(`${day}T12:00:00Z`),
  );
  return s.charAt(0).toUpperCase() + s.slice(1);
};
const timeOf = (iso: string) =>
  new Intl.DateTimeFormat("es-ES", { hour: "2-digit", minute: "2-digit", timeZone: APP_TIMEZONE }).format(new Date(iso));

const toEvent = (a: Appointment): CalendarEvent => ({
  uid: a.id,
  title: a.title,
  start: new Date(a.starts_at),
  end: new Date(new Date(a.starts_at).getTime() + a.duration_minutes * 60000),
  location: a.location || undefined,
  description: a.notes || undefined,
  alarmMinutesBefore: a.remind_minutes,
});

export default async function NotasPage({ searchParams }: PageProps<"/panel/notas">) {
  const user = await requireSubscriber("/panel/notas");
  const sp = await searchParams;
  const vista = sp.vista === "citas" ? "citas" : "notas";
  const repo = await getRepo(user.id);

  const tabs = (
    <nav aria-label="Secciones" className="mb-6 flex gap-1 border-b border-slate-200">
      {(["notas", "citas"] as const).map((v) => (
        <Link
          key={v}
          href={v === "notas" ? "/panel/notas" : "/panel/notas?vista=citas"}
          aria-current={vista === v ? "page" : undefined}
          className={cx(
            "-mb-px border-b-2 px-4 py-2 text-sm font-medium",
            vista === v ? "border-brand-600 text-brand-700" : "border-transparent text-slate-600 hover:text-slate-900",
          )}
        >
          {v === "notas" ? "Notas" : "Citas"}
        </Link>
      ))}
    </nav>
  );

  if (vista === "citas") {
    const appts = await repo.list<Appointment>("appointments", { orderBy: "starts_at" });
    const { upcoming, past } = splitAppointments(appts);
    const groups = new Map<string, Appointment[]>();
    for (const a of upcoming) groups.set(dayKey(a.starts_at), [...(groups.get(dayKey(a.starts_at)) ?? []), a]);

    return (
      <>
        <PageHeader
          title="Notas y citas"
          description="Apunta ideas y organiza tus citas con avisos. Añádelas a tu calendario con un clic."
          actions={
            upcoming.length > 0 && (
              <DownloadButton filename="citas.ics" content={buildIcs(upcoming.map(toEvent))} mime="text/calendar">
                Exportar próximas (.ics)
              </DownloadButton>
            )
          }
        />
        {tabs}
        <div className="grid gap-6 lg:grid-cols-5">
          <Card className="h-fit min-w-0 lg:col-span-2">
            <h2 className="font-semibold">Nueva cita</h2>
            <ActionForm action={createAppointment} className="mt-3 space-y-3">
              <TextField name="title" label="Título" placeholder="Reunión con la gestoría" maxLength={200} required />
              <div className="grid grid-cols-2 gap-3">
                <TextField name="starts_at" label="Fecha y hora" type="datetime-local" required className="col-span-2 sm:col-span-1" />
                <SelectField name="duration_minutes" label="Duración" defaultValue="60" options={DURATION_OPTIONS} className="col-span-2 sm:col-span-1" />
              </div>
              <TextField name="location" label="Lugar o enlace (opcional)" maxLength={200} />
              <SelectField name="remind_minutes" label="Aviso" defaultValue="30" options={REMINDER_OPTIONS} hint="Te avisamos en la app mientras la tengas abierta." />
              <TextAreaField name="notes" label="Notas (opcional)" rows={3} maxLength={2000} />
              <SubmitButton pendingText="Guardando…">Añadir cita</SubmitButton>
            </ActionForm>
          </Card>

          <div className="min-w-0 space-y-6 lg:col-span-3">
            {upcoming.length === 0 ? (
              <Card><EmptyState>No tienes citas próximas.</EmptyState></Card>
            ) : (
              [...groups.entries()].map(([day, list]) => (
                <section key={day} aria-labelledby={`d-${day}`}>
                  <h2 id={`d-${day}`} className="mb-2 text-sm font-semibold text-slate-600">{dayLabel(day)}</h2>
                  <ul className="space-y-2">
                    {list.map((a) => (
                      <li key={a.id}>
                        <Card className="flex gap-4 p-4">
                          <div className="w-14 shrink-0 text-center">
                            <p className="text-lg font-bold tabular-nums">{timeOf(a.starts_at)}</p>
                            <p className="text-xs text-slate-500">{DURATION_OPTIONS.find((o) => Number(o.value) === a.duration_minutes)?.label ?? `${a.duration_minutes} min`}</p>
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-medium">{a.title}</p>
                            {a.location && <p className="truncate text-sm text-slate-600">📍 {a.location}</p>}
                            {a.notes && <p className="mt-1 whitespace-pre-line text-sm text-slate-600">{a.notes}</p>}
                            <p className="mt-1 text-xs text-slate-500">
                              {a.remind_minutes === null ? "Sin aviso" : `Aviso: ${REMINDER_OPTIONS.find((o) => o.value === String(a.remind_minutes))?.label.toLowerCase()}`}
                            </p>
                          </div>
                          <div className="flex shrink-0 flex-col items-end gap-2 text-xs">
                            <DownloadButton filename={`${slugify(a.title, "cita")}.ics`} content={buildIcs([toEvent(a)])} mime="text/calendar" variant="ghost" className="px-2 py-1 text-xs" title="Añadir a mi calendario">
                              📅 Calendario
                            </DownloadButton>
                            <InlineAction action={deleteAppointment} fields={{ id: a.id }} label={`Borrar ${a.title}`} confirm={`¿Borrar la cita «${a.title}»?`} className="px-2 text-red-700 hover:underline">
                              Borrar
                            </InlineAction>
                          </div>
                        </Card>
                      </li>
                    ))}
                  </ul>
                </section>
              ))
            )}
            {past.length > 0 && (
              <details className="text-sm">
                <summary className="cursor-pointer text-slate-600">Citas pasadas ({past.length})</summary>
                <ul className="mt-2 divide-y divide-slate-100 rounded-lg border border-slate-200 bg-white">
                  {past.map((a) => (
                    <li key={a.id} className="flex items-center justify-between gap-3 px-3 py-2">
                      <span><span className="text-slate-500">{formatDateTime(a.starts_at)}</span> · {a.title}</span>
                      <InlineAction action={deleteAppointment} fields={{ id: a.id }} label={`Borrar ${a.title}`} className="text-xs text-red-700 hover:underline">Borrar</InlineAction>
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </div>
        </div>
      </>
    );
  }

  const notes = (await repo.list<Note>("notes")).map((n) => ({ ...n, tags: n.tags ?? [] }));
  const q = typeof sp.q === "string" ? sp.q.slice(0, 100) : "";
  const tag = typeof sp.etiqueta === "string" ? sp.etiqueta.slice(0, 30) : undefined;
  const editId = typeof sp.editar === "string" && idSchema.safeParse(sp.editar).success ? sp.editar : null;
  const editing = editId ? notes.find((n) => n.id === editId) : undefined;
  const shown = filterNotes(notes, q, tag);
  const tags = allTags(notes);

  return (
    <>
      <PageHeader
        title="Notas y citas"
        description="Apunta ideas y organiza tus citas con avisos. Añádelas a tu calendario con un clic."
        actions={
          notes.length > 0 && (
            <DownloadButton filename="notas.md" content={notesToMarkdown(filterNotes(notes, ""))} mime="text/markdown">
              Exportar notas (.md)
            </DownloadButton>
          )
        }
      />
      {tabs}
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="h-fit min-w-0 lg:col-span-2" id="editor">
          <h2 className="font-semibold">{editing ? "Editar nota" : "Nueva nota"}</h2>
          <ActionForm key={editing?.id ?? "new"} action={saveNote} className="mt-3 space-y-3">
            <input type="hidden" name="id" value={editing?.id ?? ""} />
            <TextField name="title" label="Título" defaultValue={editing?.title} maxLength={200} />
            <TextAreaField name="body" label="Texto" rows={8} defaultValue={editing?.body} maxLength={20000} />
            <TextField name="tags" label="Etiquetas" hint="Separadas por comas: clientes, ideas" defaultValue={editing?.tags.join(", ")} maxLength={300} />
            <div className="flex gap-2">
              <SubmitButton pendingText="Guardando…">{editing ? "Guardar cambios" : "Crear nota"}</SubmitButton>
              {editing && <ButtonLink href="/panel/notas" variant="ghost">Cancelar</ButtonLink>}
            </div>
          </ActionForm>
          {editId && !editing && <p className="mt-3 text-sm text-red-700">Esa nota ya no existe.</p>}
        </Card>

        <div className="min-w-0 space-y-4 lg:col-span-3">
          <form role="search" className="flex gap-2" action="/panel/notas">
            <label htmlFor="q" className="sr-only">Buscar notas</label>
            <input id="q" name="q" type="search" defaultValue={q} placeholder="Buscar en tus notas…" className={inputClass} maxLength={100} />
            {tag && <input type="hidden" name="etiqueta" value={tag} />}
            <button type="submit" className="rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold hover:bg-slate-100">Buscar</button>
          </form>
          {tags.length > 0 && (
            <ul className="flex flex-wrap gap-2 text-xs" aria-label="Filtrar por etiqueta">
              {tags.map((t) => {
                const active = t.tag === tag;
                const params = new URLSearchParams({ ...(q && { q }), ...(!active && { etiqueta: t.tag }) });
                return (
                  <li key={t.tag}>
                    <Link
                      href={`/panel/notas${params.size ? `?${params}` : ""}`}
                      aria-current={active ? "true" : undefined}
                      className={cx("rounded-full px-3 py-1 ring-1", active ? "bg-brand-600 text-white ring-brand-600" : "bg-white text-slate-700 ring-slate-200 hover:bg-slate-50")}
                    >
                      #{t.tag} <span className={active ? "text-brand-100" : "text-slate-400"}>{t.count}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
          {(q || tag) && (
            <p className="text-sm text-slate-600" aria-live="polite">
              {shown.length} {shown.length === 1 ? "nota encontrada" : "notas encontradas"} ·{" "}
              <Link href="/panel/notas" className="text-brand-700 underline">Quitar filtros</Link>
            </p>
          )}
          {shown.length === 0 ? (
            <Card><EmptyState>{notes.length === 0 ? "Aún no tienes notas. Crea la primera a la izquierda." : "Ninguna nota coincide con la búsqueda."}</EmptyState></Card>
          ) : (
            <ul className="space-y-3">
              {shown.map((n) => (
                <li key={n.id}>
                  <Card className={cx("p-4", n.pinned && "ring-2 ring-amber-300")}>
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-semibold">{n.pinned && <span className="sr-only">Fijada: </span>}{n.title || "Sin título"}</h3>
                      <InlineAction action={togglePin} fields={{ id: n.id }} label={n.pinned ? "Desfijar nota" : "Fijar nota arriba"} pressed={n.pinned} className={cx("rounded px-1 text-lg leading-none", n.pinned ? "text-amber-500" : "text-slate-300 hover:text-slate-500")}>
                        ★
                      </InlineAction>
                    </div>
                    {n.body && <p className="mt-1 line-clamp-6 whitespace-pre-line text-sm text-slate-700">{n.body}</p>}
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex flex-wrap gap-1">
                        {n.tags.map((t) => (
                          <Link key={t} href={`/panel/notas?etiqueta=${encodeURIComponent(t)}`} className="rounded bg-slate-100 px-2 py-0.5 text-slate-600 hover:bg-slate-200">#{t}</Link>
                        ))}
                        <span className="text-slate-400">· {formatDateTime(n.updated_at)}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Link href={`/panel/notas?editar=${n.id}#editor`} className="text-brand-700 hover:underline">Editar</Link>
                        <DownloadButton filename={`${slugify(n.title)}.md`} content={noteToMarkdown(n)} mime="text/markdown" variant="ghost" className="px-1 py-0 text-xs">.md</DownloadButton>
                        <InlineAction action={deleteNote} fields={{ id: n.id }} label={`Borrar ${n.title || "nota"}`} confirm="¿Borrar esta nota?" className="text-red-700 hover:underline">Borrar</InlineAction>
                      </div>
                    </div>
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}
