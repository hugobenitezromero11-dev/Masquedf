import { z } from "zod";
import { isISODate, zonedLocalToUtc } from "@/lib/time";

export const idSchema = z.uuid({ error: "Identificador no válido." });

export const optionalDate = z
  .string()
  .trim()
  .refine((s) => s === "" || isISODate(s), { error: "Fecha no válida." })
  .transform((s) => (s === "" ? null : s));

/** Valor de un input datetime-local (hora de España) → ISO UTC o null. */
export const optionalLocalDateTime = z
  .string()
  .trim()
  .refine((s) => s === "" || zonedLocalToUtc(s) !== null, { error: "Fecha y hora no válidas." })
  .transform((s) => (s === "" ? null : zonedLocalToUtc(s)!.toISOString()));

export const requiredLocalDateTime = z
  .string()
  .trim()
  .min(1, { error: "Indica fecha y hora." })
  .refine((s) => zonedLocalToUtc(s) !== null, { error: "Fecha y hora no válidas." })
  .transform((s) => zonedLocalToUtc(s)!.toISOString());

export const str = (max: number) =>
  z
    .string()
    .trim()
    .max(max, { error: `Máximo ${max} caracteres.` });
