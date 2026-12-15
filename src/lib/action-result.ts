import type { z } from "zod";

/** Resultado estándar de las Server Actions usadas con useActionState. */
export type ActionResult = {
  ok: boolean;
  message?: string;
  error?: string;
  fieldErrors?: Record<string, string | undefined>;
};

export const initialActionResult: ActionResult = { ok: false };

export function fromZodError(error: z.ZodError): ActionResult {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_";
    if (!fieldErrors[key]) fieldErrors[key] = issue.message;
  }
  return {
    ok: false,
    error: "Revisa los campos marcados.",
    fieldErrors,
  };
}
