"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { fromZodError, type ActionResult } from "@/lib/action-result";
import type { Repo } from "@/lib/data/repo";
import { nextStage, type Lead } from "@/lib/crm/core";
import { num, parseQty, type Product } from "@/lib/inventory/core";
import { parseDuration, type Project } from "@/lib/projects/core";
import { formValues, GENERIC_ERROR } from "@/lib/server/action-helpers";
import type { TeamAccess } from "@/lib/team/core";
import { findTeamAccess } from "@/lib/team/shared";
import { isISODate, todayISO } from "@/lib/time";
import { idSchema, optionalDate, str } from "@/lib/validation/common";

/**
 * Acciones de un empleado desde su enlace (sin cuenta). Cada una vuelve a
 * comprobar el enlace, el rol y la suscripción del dueño; el repositorio filtra
 * siempre por el user_id del dueño, así que solo toca sus datos.
 */
async function employeeAction<S extends z.ZodType>(
  fd: FormData,
  schema: S,
  input: unknown,
  run: (data: z.infer<S>, ctx: { access: TeamAccess; repo: Repo }) => Promise<ActionResult>,
): Promise<ActionResult> {
  const token = String(fd.get("token") ?? "");
  const found = await findTeamAccess(token);
  if (!found || found.access.role !== "empleado") return { ok: false, error: "Este enlace ya no funciona. Pide uno nuevo." };
  const parsed = schema.safeParse(input);
  if (!parsed.success) return fromZodError(parsed.error, formValues(fd));
  try {
    const res = await run(parsed.data, found);
    revalidatePath(`/equipo/${token}`);
    return res;
  } catch (err) {
    console.error("[equipo]", err);
    return { ok: false, error: GENERIC_ERROR, values: formValues(fd) };
  }
}

const timeSchema = z.object({
  project_id: idSchema,
  day: z.string().refine(isISODate, { error: "Fecha no válida." }).refine((d) => d <= todayISO(), { error: "No puede ser una fecha futura." }),
  duration: z.string().refine((s) => parseDuration(s) !== null, { error: "Escribe las horas, por ejemplo 1,5 o 1:30." }),
  description: str(300),
});

export async function teamAddTime(_: ActionResult, fd: FormData) {
  return employeeAction(
    fd,
    timeSchema,
    { project_id: fd.get("project_id"), day: fd.get("day") ?? "", duration: fd.get("duration") ?? "", description: fd.get("description") ?? "" },
    async (data, { access, repo }) => {
      const project = await repo.get<Project>("projects", data.project_id);
      if (!project || project.status !== "activo") return { ok: false, error: "El proyecto no existe o está cerrado." };
      await repo.insert("time_entries", {
        project_id: data.project_id,
        day: data.day,
        minutes: parseDuration(data.duration),
        description: data.description,
        invoice_id: null,
        author: access.name,
      });
      return { ok: true, message: "Horas apuntadas. ¡Gracias!" };
    },
  );
}

const leadSchema = z.object({
  name: str(160).min(1, { error: "Escribe el nombre del contacto." }),
  company: str(160),
  email: z.union([z.literal(""), z.email({ error: "Email no válido." }).max(254)]),
  phone: str(40),
  next_date: optionalDate,
  notes: str(2000),
});

export async function teamAddLead(_: ActionResult, fd: FormData) {
  return employeeAction(
    fd,
    leadSchema,
    {
      name: fd.get("name") ?? "",
      company: fd.get("company") ?? "",
      email: ((fd.get("email") as string | null) ?? "").trim(),
      phone: fd.get("phone") ?? "",
      next_date: fd.get("next_date") ?? "",
      notes: fd.get("notes") ?? "",
    },
    async (data, { access, repo }) => {
      const existing = await repo.list<Lead>("crm_leads");
      if (existing.length >= 2000) return { ok: false, error: "Se ha llegado al máximo de contactos." };
      const notes = [data.notes, `Añadido por ${access.name}`].filter(Boolean).join("\n").slice(0, 2000);
      await repo.insert("crm_leads", { ...data, notes, stage: "nuevo", value_cents: 0, updated_at: new Date().toISOString() });
      return { ok: true, message: "Contacto añadido." };
    },
  );
}

export async function teamAdvanceLead(_: ActionResult, fd: FormData) {
  return employeeAction(fd, z.object({ id: idSchema }), { id: fd.get("id") }, async ({ id }, { repo }) => {
    const lead = await repo.get<Lead>("crm_leads", id);
    const next = lead ? nextStage(lead.stage) : null;
    if (!lead || !next) return { ok: false, error: "No se puede mover este contacto." };
    await repo.update("crm_leads", id, { stage: next, updated_at: new Date().toISOString() });
    return { ok: true };
  });
}

const stockSchema = z.object({
  id: idSchema,
  direction: z.enum(["entrada", "salida"]),
  qty: z.string().refine((s) => parseQty(s) !== null, { error: "Escribe una cantidad." }),
  reason: str(150),
});

export async function teamMoveStock(_: ActionResult, fd: FormData) {
  return employeeAction(
    fd,
    stockSchema,
    { id: fd.get("id"), direction: fd.get("direction"), qty: fd.get("qty") ?? "", reason: fd.get("reason") ?? "" },
    async ({ id, direction, qty, reason }, { access, repo }) => {
      const product = await repo.get<Product>("products", id);
      if (!product) return { ok: false, error: "El producto no existe." };
      const delta = (parseQty(qty) ?? 0) * (direction === "salida" ? -1 : 1);
      const why = `${reason || (direction === "entrada" ? "Entrada" : "Salida")} (${access.name})`.slice(0, 200);
      await repo.insert("stock_moves", { product_id: id, qty: delta, reason: why, invoice_id: null });
      await repo.update("products", id, { stock: num(product.stock) + delta });
      return { ok: true, message: direction === "entrada" ? "Entrada registrada." : "Salida registrada." };
    },
  );
}
