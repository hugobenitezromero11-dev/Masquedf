"use server";

import { z } from "zod";
import type { ActionResult } from "@/lib/action-result";
import { parseAmountToCents } from "@/lib/money";
import { parseDuration, type Project, type TimeEntry } from "@/lib/projects/core";
import { subscriberAction } from "@/lib/server/action-helpers";
import { isISODate, todayISO } from "@/lib/time";
import { idSchema, str } from "@/lib/validation/common";

const PATHS = ["/panel/proyectos", "/panel"];

const projectSchema = z.object({
  name: str(120).min(1, { error: "Ponle un nombre al proyecto." }),
  client_name: str(160),
  client_email: z.union([z.literal(""), z.email({ error: "Email no válido." }).max(254)]),
  rate: z.string().trim().refine((s) => s === "" || parseAmountToCents(s) !== null, { error: "Tarifa no válida." }),
  notes: str(2000),
});

export async function createProject(_: ActionResult, fd: FormData) {
  return subscriberAction(
    fd,
    projectSchema,
    {
      name: fd.get("name") ?? "",
      client_name: fd.get("client_name") ?? "",
      client_email: ((fd.get("client_email") as string | null) ?? "").trim(),
      rate: fd.get("rate") ?? "",
      notes: fd.get("notes") ?? "",
    },
    async (data, { repo }) => {
      const existing = await repo.list<Project>("projects");
      if (existing.length >= 200) return { ok: false, error: "Máximo 200 proyectos." };
      await repo.insert("projects", {
        name: data.name,
        client: { name: data.client_name, email: data.client_email, tax_id: "", address: "" },
        hourly_rate_cents: data.rate ? (parseAmountToCents(data.rate) ?? 0) : 0,
        status: "activo",
        notes: data.notes,
      });
      return { ok: true, message: "Proyecto creado." };
    },
    PATHS,
  );
}

export async function setProjectStatus(_: ActionResult, fd: FormData) {
  const schema = z.object({ id: idSchema, status: z.enum(["activo", "cerrado"]) });
  return subscriberAction(fd, schema, { id: fd.get("id"), status: fd.get("status") }, async ({ id, status }, { repo }) => {
    const updated = await repo.update("projects", id, { status });
    if (!updated) return { ok: false, error: "El proyecto no existe." };
  }, PATHS);
}

export async function deleteProject(_: ActionResult, fd: FormData) {
  return subscriberAction(fd, z.object({ id: idSchema }), { id: fd.get("id") }, async ({ id }, { repo }) => {
    await repo.removeWhere("time_entries", [{ column: "project_id", op: "eq", value: id }]);
    await repo.remove("projects", id);
  }, PATHS);
}

const timeSchema = z.object({
  project_id: idSchema,
  day: z.string().refine(isISODate, { error: "Fecha no válida." }).refine((d) => d <= todayISO(), { error: "No puede ser una fecha futura." }),
  duration: z.string().refine((s) => parseDuration(s) !== null, { error: "Escribe las horas, por ejemplo 1,5 o 1:30." }),
  description: str(300),
});

export async function addTime(_: ActionResult, fd: FormData) {
  return subscriberAction(
    fd,
    timeSchema,
    { project_id: fd.get("project_id"), day: fd.get("day") ?? "", duration: fd.get("duration") ?? "", description: fd.get("description") ?? "" },
    async (data, { repo }) => {
      const project = await repo.get<Project>("projects", data.project_id);
      if (!project) return { ok: false, error: "El proyecto no existe." };
      await repo.insert("time_entries", {
        project_id: data.project_id,
        day: data.day,
        minutes: parseDuration(data.duration),
        description: data.description,
        invoice_id: null,
      });
      return { ok: true, message: "Horas apuntadas." };
    },
    PATHS,
  );
}

export async function deleteTime(_: ActionResult, fd: FormData) {
  return subscriberAction(fd, z.object({ id: idSchema }), { id: fd.get("id") }, async ({ id }, { repo }) => {
    const entry = await repo.get<TimeEntry>("time_entries", id);
    if (!entry) return { ok: false, error: "El registro no existe." };
    if (entry.invoice_id) return { ok: false, error: "Estas horas ya están facturadas." };
    await repo.remove("time_entries", id);
  }, PATHS);
}
