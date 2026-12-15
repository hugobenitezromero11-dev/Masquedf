import "server-only";
import { revalidatePath } from "next/cache";
import { redirect, unstable_rethrow } from "next/navigation";
import type { z } from "zod";
import { fromZodError, type ActionResult } from "@/lib/action-result";
import { requireSubscriber } from "@/lib/auth/guards";
import { getRepo, type Repo } from "@/lib/data/repo";
import type { User } from "@/lib/auth/service";

export const GENERIC_ERROR = "No se ha podido guardar. Inténtalo de nuevo en unos segundos.";

/** Valores de texto del formulario para repoblarlo si hay error. */
export function formValues(fd: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of fd.entries()) {
    if (typeof v === "string" && !k.startsWith("$ACTION") && k.length < 100) out[k] = v.slice(0, 20000);
  }
  return out;
}

/**
 * Envoltorio común para las Server Actions de la herramienta:
 *  1. comprueba sesión y suscripción activa en el servidor,
 *  2. valida la entrada con Zod,
 *  3. ejecuta la operación y revalida las rutas afectadas.
 */
export async function subscriberAction<S extends z.ZodType>(
  fd: FormData,
  schema: S,
  input: unknown,
  run: (data: z.infer<S>, ctx: { user: User; repo: Repo }) => Promise<ActionResult | void>,
  revalidate: string[] = [],
): Promise<ActionResult> {
  const user = await requireSubscriber();
  const parsed = schema.safeParse(input);
  if (!parsed.success) return fromZodError(parsed.error, formValues(fd));
  let res: ActionResult | void;
  try {
    const repo = await getRepo(user.id);
    res = await run(parsed.data, { user, repo });
  } catch (err) {
    unstable_rethrow(err);
    console.error("[action]", err);
    return { ok: false, error: GENERIC_ERROR, values: formValues(fd) };
  }
  revalidate.forEach((p) => revalidatePath(p));
  if (res?.ok !== false && res?.redirectTo) redirect(res.redirectTo);
  if (res && res.ok === false && !res.values) res.values = formValues(fd);
  return res ?? { ok: true };
}
