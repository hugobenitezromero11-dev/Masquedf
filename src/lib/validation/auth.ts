import { z } from "zod";

export const emailSchema = z
  .string({ error: "Introduce tu email." })
  .trim()
  .toLowerCase()
  .min(1, { error: "Introduce tu email." })
  .max(254, { error: "El email es demasiado largo." })
  .pipe(z.email({ error: "El email no es válido." }));

export const passwordSchema = z
  .string({ error: "Introduce una contraseña." })
  .min(8, { error: "La contraseña debe tener al menos 8 caracteres." })
  .max(72, { error: "La contraseña no puede superar 72 caracteres." });

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, { error: "Introduce tu contraseña." }).max(72),
});

export const registerSchema = z
  .object({
    email: emailSchema,
    password: passwordSchema,
    confirm: z.string(),
    terms: z.literal("on", {
      error: "Debes aceptar los términos de uso y la política de privacidad.",
    }),
  })
  .refine((d) => d.password === d.confirm, {
    path: ["confirm"],
    error: "Las contraseñas no coinciden.",
  });

export const recoverSchema = z.object({ email: emailSchema });

export const newPasswordSchema = z
  .object({ password: passwordSchema, confirm: z.string() })
  .refine((d) => d.password === d.confirm, {
    path: ["confirm"],
    error: "Las contraseñas no coinciden.",
  });

/** Evita redirecciones abiertas: solo rutas internas. */
export function safeNextPath(next: unknown, fallback = "/panel"): string {
  if (typeof next !== "string") return fallback;
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  if (/[\r\n]/.test(next)) return fallback;
  return next;
}
