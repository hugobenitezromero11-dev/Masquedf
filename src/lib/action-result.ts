import type { z } from "zod";

/** Resultado estándar de las Server Actions usadas con useActionState. */
export type ActionResult = {
  ok: boolean;
  message?: string;
  error?: string;
  fieldErrors?: Record<string, string | undefined>;
  /** Valores enviados (no sensibles) para repoblar el formulario tras un error. */
  values?: Record<string, string>;
  /** Solo servidor: ruta a la que redirigir tras una acción correcta. */
  redirectTo?: string;
};

export const initialActionResult: ActionResult = { ok: false };

export function fromZodError(error: z.ZodError, values?: Record<string, string>): ActionResult {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_";
    if (!fieldErrors[key]) fieldErrors[key] = issue.message;
  }
  return {
    ok: false,
    error: "Revisa los campos marcados.",
    fieldErrors,
    values,
  };
}

/** Extrae campos de texto de un FormData para repoblar formularios. */
export function pickValues(fd: FormData, keys: string[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const k of keys) {
    const v = fd.get(k);
    if (typeof v === "string") out[k] = v.slice(0, 5000);
  }
  return out;
}
