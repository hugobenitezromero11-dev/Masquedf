"use server";

import { z } from "zod";
import type { ActionResult } from "@/lib/action-result";
import { subscriberAction } from "@/lib/server/action-helpers";
import { DURATION_OPTIONS, parseTags, REMINDER_OPTIONS } from "@/lib/tools/notes";
import { idSchema, requiredLocalDateTime, str } from "@/lib/validation/common";

const PATHS = ["/panel/notas", "/panel"];

const noteSchema = z
  .object({
    id: z.union([idSchema, z.literal("")]),
    title: str(200),
    body: str(20000),
    tags: str(300).transform(parseTags),
  })
  .refine((n) => n.title || n.body, { path: ["title"], error: "Escribe un título o algo de texto." });

export async function saveNote(_: ActionResult, fd: FormData) {
  return subscriberAction(
    fd,
    noteSchema,
    { id: fd.get("id") ?? "", title: fd.get("title") ?? "", body: fd.get("body") ?? "", tags: fd.get("tags") ?? "" },
    async ({ id, ...data }, { repo }) => {
      const now = new Date().toISOString();
      if (id) {
        const row = await repo.update("notes", id, { ...data, updated_at: now });
        if (!row) return { ok: false, error: "La nota no existe." };
        return { ok: true, message: "Nota guardada.", redirectTo: "/panel/notas" };
      }
      if ((await repo.list("notes")).length >= 2000) return { ok: false, error: "Has llegado al máximo de 2000 notas." };
      await repo.insert("notes", { ...data, pinned: false, updated_at: now });
      return { ok: true, message: "Nota creada." };
    },
    PATHS,
  );
}

export async function togglePin(_: ActionResult, fd: FormData) {
  return subscriberAction(fd, z.object({ id: idSchema }), { id: fd.get("id") }, async ({ id }, { repo }) => {
    const n = await repo.get<{ pinned: boolean }>("notes", id);
    if (!n) return { ok: false, error: "La nota no existe." };
    await repo.update("notes", id, { pinned: !n.pinned });
  }, PATHS);
}

export async function deleteNote(_: ActionResult, fd: FormData) {
  return subscriberAction(fd, z.object({ id: idSchema }), { id: fd.get("id") }, async ({ id }, { repo }) => {
    await repo.remove("notes", id);
  }, PATHS);
}

const appointmentSchema = z.object({
  title: str(200).min(1, { error: "Escribe un título." }),
  starts_at: requiredLocalDateTime,
  duration_minutes: z.enum(DURATION_OPTIONS.map((o) => o.value) as [string, ...string[]], { error: "Duración no válida." }).transform(Number),
  location: str(200),
  notes: str(2000),
  remind_minutes: z
    .enum(REMINDER_OPTIONS.map((o) => o.value) as [string, ...string[]], { error: "Aviso no válido." })
    .transform((v) => (v === "" ? null : Number(v))),
});

export async function createAppointment(_: ActionResult, fd: FormData) {
  return subscriberAction(
    fd,
    appointmentSchema,
    {
      title: fd.get("title") ?? "",
      starts_at: fd.get("starts_at") ?? "",
      duration_minutes: fd.get("duration_minutes") ?? "60",
      location: fd.get("location") ?? "",
      notes: fd.get("notes") ?? "",
      remind_minutes: fd.get("remind_minutes") ?? "",
    },
    async (data, { repo }) => {
      await repo.insert("appointments", data);
      return { ok: true, message: "Cita añadida." };
    },
    PATHS,
  );
}

export async function deleteAppointment(_: ActionResult, fd: FormData) {
  return subscriberAction(fd, z.object({ id: idSchema }), { id: fd.get("id") }, async ({ id }, { repo }) => {
    await repo.remove("appointments", id);
  }, PATHS);
}
