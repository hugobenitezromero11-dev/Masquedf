"use server";

import { z } from "zod";
import type { ActionResult } from "@/lib/action-result";
import { subscriberAction } from "@/lib/server/action-helpers";
import { extractListItems, titleFrom } from "@/lib/ia/shared";

const textSchema = z.object({
  text: z
    .string()
    .transform((t) => t.replace(/\r\n?/g, "\n").trim())
    .pipe(z.string().min(1, { error: "No hay nada que guardar." }).max(20000)),
});

/** Guarda una respuesta del asistente como nota. */
export async function saveAnswerAsNote(_: ActionResult, fd: FormData) {
  return subscriberAction(
    fd,
    textSchema,
    { text: fd.get("text") ?? "" },
    async ({ text }, { repo }) => {
      if ((await repo.list("notes")).length >= 2000) return { ok: false, error: "Has llegado al máximo de 2000 notas." };
      await repo.insert("notes", {
        title: titleFrom(text),
        body: text,
        tags: ["asistente"],
        pinned: false,
        updated_at: new Date().toISOString(),
      });
      return { ok: true, message: "Guardado en Notas." };
    },
    ["/panel/notas", "/panel"],
  );
}

/** Convierte la lista de una respuesta en tareas. */
export async function addAnswerAsTasks(_: ActionResult, fd: FormData) {
  return subscriberAction(
    fd,
    textSchema,
    { text: fd.get("text") ?? "" },
    async ({ text }, { repo }) => {
      const items = extractListItems(text);
      if (items.length === 0) return { ok: false, error: "Esta respuesta no tiene una lista que convertir en tareas." };
      const open = await repo.list("tasks", { filters: [{ column: "done", op: "eq", value: false }] });
      if (open.length + items.length > 1000) return { ok: false, error: "Tienes demasiadas tareas pendientes." };
      for (const title of items) {
        await repo.insert("tasks", { title, notes: "", due_date: null, remind_at: null, priority: "media", done: false, done_at: null });
      }
      return { ok: true, message: items.length === 1 ? "1 tarea añadida." : `${items.length} tareas añadidas.` };
    },
    ["/panel/tareas", "/panel"],
  );
}
