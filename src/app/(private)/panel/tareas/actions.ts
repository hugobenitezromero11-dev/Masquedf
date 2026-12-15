"use server";

import { z } from "zod";
import type { ActionResult } from "@/lib/action-result";
import { subscriberAction } from "@/lib/server/action-helpers";
import { idSchema, optionalDate, optionalLocalDateTime, str } from "@/lib/validation/common";
import { isISODate, todayISO, addDays } from "@/lib/time";

const PATHS = ["/panel/tareas", "/panel"];

const taskSchema = z.object({
  title: str(200).min(1, { error: "Escribe la tarea." }),
  notes: str(2000),
  due_date: optionalDate,
  remind_at: optionalLocalDateTime,
  priority: z.enum(["baja", "media", "alta"], { error: "Prioridad no válida." }),
});

export async function createTask(_: ActionResult, fd: FormData) {
  return subscriberAction(
    fd,
    taskSchema,
    {
      title: fd.get("title") ?? "",
      notes: fd.get("notes") ?? "",
      due_date: fd.get("due_date") ?? "",
      remind_at: fd.get("remind_at") ?? "",
      priority: fd.get("priority") ?? "media",
    },
    async (data, { repo }) => {
      await repo.insert("tasks", { ...data, done: false, done_at: null });
      return { ok: true, message: "Tarea añadida." };
    },
    PATHS,
  );
}

export async function toggleTask(_: ActionResult, fd: FormData) {
  return subscriberAction(fd, z.object({ id: idSchema }), { id: fd.get("id") }, async ({ id }, { repo }) => {
    const task = await repo.get<{ done: boolean }>("tasks", id);
    if (!task) return { ok: false, error: "La tarea no existe." };
    await repo.update("tasks", id, { done: !task.done, done_at: task.done ? null : new Date().toISOString() });
  }, PATHS);
}

export async function deleteTask(_: ActionResult, fd: FormData) {
  return subscriberAction(fd, z.object({ id: idSchema }), { id: fd.get("id") }, async ({ id }, { repo }) => {
    await repo.remove("tasks", id);
  }, PATHS);
}

export async function createHabit(_: ActionResult, fd: FormData) {
  return subscriberAction(
    fd,
    z.object({ name: str(100).min(1, { error: "Escribe el hábito." }) }),
    { name: fd.get("name") ?? "" },
    async (data, { repo }) => {
      const existing = await repo.list("habits");
      if (existing.length >= 30) return { ok: false, error: "Máximo 30 hábitos." };
      await repo.insert("habits", data);
      return { ok: true, message: "Hábito añadido." };
    },
    PATHS,
  );
}

export async function toggleHabitDay(_: ActionResult, fd: FormData) {
  const schema = z.object({
    habit_id: idSchema,
    day: z
      .string()
      .refine(isISODate, { error: "Fecha no válida." })
      // Solo se pueden marcar los últimos 7 días, nunca el futuro.
      .refine((d) => d <= todayISO() && d >= addDays(todayISO(), -6), { error: "Día fuera de rango." }),
  });
  return subscriberAction(
    fd,
    schema,
    { habit_id: fd.get("habit_id"), day: fd.get("day") },
    async ({ habit_id, day }, { repo }) => {
      const habit = await repo.get("habits", habit_id);
      if (!habit) return { ok: false, error: "El hábito no existe." };
      const logs = await repo.list<{ id: string }>("habit_logs", {
        filters: [
          { column: "habit_id", op: "eq", value: habit_id },
          { column: "day", op: "eq", value: day },
        ],
      });
      if (logs.length) await repo.removeWhere("habit_logs", [
        { column: "habit_id", op: "eq", value: habit_id },
        { column: "day", op: "eq", value: day },
      ]);
      else await repo.insert("habit_logs", { habit_id, day });
    },
    PATHS,
  );
}

export async function deleteHabit(_: ActionResult, fd: FormData) {
  return subscriberAction(fd, z.object({ id: idSchema }), { id: fd.get("id") }, async ({ id }, { repo }) => {
    await repo.removeWhere("habit_logs", [{ column: "habit_id", op: "eq", value: id }]);
    await repo.remove("habits", id);
  }, PATHS);
}
