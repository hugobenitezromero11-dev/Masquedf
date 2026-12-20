"use server";

import { z } from "zod";
import type { ActionResult } from "@/lib/action-result";
import { STAGE_IDS, type Lead } from "@/lib/crm/core";
import { parseAmountToCents } from "@/lib/money";
import { subscriberAction } from "@/lib/server/action-helpers";
import { idSchema, optionalDate, str } from "@/lib/validation/common";

const PATHS = ["/panel/crm", "/panel"];

const leadSchema = z.object({
  name: str(160).min(1, { error: "Escribe el nombre del contacto." }),
  company: str(160),
  email: z.union([z.literal(""), z.email({ error: "Email no válido." }).max(254)]),
  phone: str(40),
  value: z.string().trim().refine((s) => s === "" || parseAmountToCents(s) !== null, { error: "Importe no válido." }),
  next_date: optionalDate,
  notes: str(2000),
});

export async function createLead(_: ActionResult, fd: FormData) {
  return subscriberAction(
    fd,
    leadSchema,
    {
      name: fd.get("name") ?? "",
      company: fd.get("company") ?? "",
      email: ((fd.get("email") as string | null) ?? "").trim(),
      phone: fd.get("phone") ?? "",
      value: fd.get("value") ?? "",
      next_date: fd.get("next_date") ?? "",
      notes: fd.get("notes") ?? "",
    },
    async ({ value, ...data }, { repo }) => {
      const existing = await repo.list<Lead>("crm_leads");
      if (existing.length >= 2000) return { ok: false, error: "Máximo 2.000 contactos." };
      const now = new Date().toISOString();
      await repo.insert("crm_leads", { ...data, stage: "nuevo", value_cents: value ? (parseAmountToCents(value) ?? 0) : 0, updated_at: now });
      return { ok: true, message: "Contacto añadido." };
    },
    PATHS,
  );
}

export async function moveLead(_: ActionResult, fd: FormData) {
  const schema = z.object({ id: idSchema, stage: z.enum(STAGE_IDS) });
  return subscriberAction(fd, schema, { id: fd.get("id"), stage: fd.get("stage") }, async ({ id, stage }, { repo }) => {
    const updated = await repo.update("crm_leads", id, { stage, updated_at: new Date().toISOString() });
    if (!updated) return { ok: false, error: "El contacto no existe." };
  }, PATHS);
}

export async function deleteLead(_: ActionResult, fd: FormData) {
  return subscriberAction(fd, z.object({ id: idSchema }), { id: fd.get("id") }, async ({ id }, { repo }) => {
    await repo.remove("crm_leads", id);
  }, PATHS);
}
