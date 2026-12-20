"use server";

import { z } from "zod";
import type { ActionResult } from "@/lib/action-result";
import { newPublicToken } from "@/lib/quotes/token";
import { subscriberAction } from "@/lib/server/action-helpers";
import { MAX_TEAM_ACCESSES, type TeamAccess } from "@/lib/team/core";
import { idSchema, str } from "@/lib/validation/common";

const PATHS = ["/panel/equipo"];

const schema = z.object({
  name: str(80).min(1, { error: "Escribe a quién das acceso (por ejemplo, «Gestoría López» o «Marta»)." }),
  role: z.enum(["gestoria", "empleado"], { error: "Elige qué puede hacer." }),
});

export async function createAccess(_: ActionResult, fd: FormData) {
  return subscriberAction(fd, schema, { name: fd.get("name") ?? "", role: fd.get("role") ?? "" }, async (data, { repo }) => {
    const existing = await repo.list<TeamAccess>("team_access");
    if (existing.length >= MAX_TEAM_ACCESSES) return { ok: false, error: `Máximo ${MAX_TEAM_ACCESSES} accesos. Quita alguno que ya no uses.` };
    await repo.insert("team_access", { name: data.name, role: data.role, token: newPublicToken(), last_used_at: null });
    return { ok: true, message: "Acceso creado. Copia el enlace y envíaselo." };
  }, PATHS);
}

/** Quitar el acceso: el enlace deja de funcionar al momento. */
export async function revokeAccess(_: ActionResult, fd: FormData) {
  return subscriberAction(fd, z.object({ id: idSchema }), { id: fd.get("id") }, async ({ id }, { repo }) => {
    await repo.remove("team_access", id);
  }, PATHS);
}

/** Nuevo enlace (el anterior deja de funcionar), por si se ha compartido de más. */
export async function rotateAccess(_: ActionResult, fd: FormData) {
  return subscriberAction(fd, z.object({ id: idSchema }), { id: fd.get("id") }, async ({ id }, { repo }) => {
    const updated = await repo.update("team_access", id, { token: newPublicToken(), last_used_at: null });
    if (!updated) return { ok: false, error: "El acceso no existe." };
    return { ok: true, message: "Enlace cambiado. El anterior ya no funciona." };
  }, PATHS);
}
