"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionResult } from "@/lib/action-result";
import { acceptSharedQuote } from "@/lib/quotes/shared";

const schema = z.object({
  token: z.string().max(64),
  name: z.string().trim().max(120, { error: "Máximo 120 caracteres." }),
  ok: z.literal("on", { error: "Marca la casilla para confirmar que lo aceptas." }),
});

/** El cliente acepta el presupuesto desde el enlace (sin cuenta). */
export async function acceptQuote(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const parsed = schema.safeParse({ token: fd.get("token") ?? "", name: fd.get("name") ?? "", ok: fd.get("ok") ?? undefined });
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Revisa los datos." };
  try {
    const res = await acceptSharedQuote(parsed.data.token, parsed.data.name);
    if (!res.ok) return { ok: false, error: res.error };
  } catch (err) {
    console.error("[presupuesto]", err);
    return { ok: false, error: "No se ha podido aceptar. Inténtalo de nuevo en unos segundos." };
  }
  revalidatePath(`/presupuesto/${parsed.data.token}`);
  return { ok: true, message: "¡Presupuesto aceptado! Hemos avisado a quien te lo envió." };
}
