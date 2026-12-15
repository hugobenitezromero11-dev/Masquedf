"use client";

import Link from "next/link";
import { useActionState } from "react";
import { initialActionResult, type ActionResult } from "@/lib/action-result";
import { Alert, Field, inputClass } from "./ui";
import { SubmitButton } from "./submit-button";

type Action = (prev: ActionResult, fd: FormData) => Promise<ActionResult>;

function fieldProps(state: ActionResult, name: string) {
  const err = state.fieldErrors?.[name];
  return {
    id: name,
    name,
    "aria-invalid": err ? true : undefined,
    "aria-describedby": err ? `${name}-error` : undefined,
    className: inputClass,
    defaultValue: state.values?.[name],
  };
}

export function LoginForm({ action, next }: { action: Action; next?: string }) {
  const [state, formAction] = useActionState(action, initialActionResult);
  return (
    <form action={formAction} className="space-y-4" noValidate>
      {state.error && <Alert kind="error">{state.error}</Alert>}
      <input type="hidden" name="next" value={next ?? "/panel"} />
      <Field label="Email" htmlFor="email" error={state.fieldErrors?.email}>
        <input {...fieldProps(state, "email")} type="email" autoComplete="email" required />
      </Field>
      <Field label="Contraseña" htmlFor="password" error={state.fieldErrors?.password}>
        <input {...fieldProps(state, "password")} type="password" autoComplete="current-password" required />
      </Field>
      <SubmitButton className="w-full" pendingText="Entrando…">Entrar</SubmitButton>
      <p className="text-center text-sm">
        <Link href="/recuperar" className="text-brand-700 underline">¿Has olvidado tu contraseña?</Link>
      </p>
    </form>
  );
}

export function RegisterForm({ action }: { action: Action }) {
  const [state, formAction] = useActionState(action, initialActionResult);
  if (state.ok && state.message) {
    return <Alert kind="success" title="Revisa tu email">{state.message}</Alert>;
  }
  return (
    <form action={formAction} className="space-y-4" noValidate>
      {state.error && <Alert kind="error">{state.error}</Alert>}
      <Field label="Email" htmlFor="email" error={state.fieldErrors?.email}>
        <input {...fieldProps(state, "email")} type="email" autoComplete="email" required />
      </Field>
      <Field label="Contraseña" htmlFor="password" error={state.fieldErrors?.password} hint="Mínimo 8 caracteres.">
        <input {...fieldProps(state, "password")} type="password" autoComplete="new-password" minLength={8} required />
      </Field>
      <Field label="Repite la contraseña" htmlFor="confirm" error={state.fieldErrors?.confirm}>
        <input {...fieldProps(state, "confirm")} type="password" autoComplete="new-password" required />
      </Field>
      <div>
        <label className="flex items-start gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            name="terms"
            className="mt-1 h-4 w-4"
            aria-invalid={state.fieldErrors?.terms ? true : undefined}
            aria-describedby={state.fieldErrors?.terms ? "terms-error" : undefined}
          />
          <span>
            He leído y acepto los{" "}
            <Link href="/terminos" className="text-brand-700 underline" target="_blank">términos de uso</Link>{" "}
            y la{" "}
            <Link href="/privacidad" className="text-brand-700 underline" target="_blank">política de privacidad</Link>.
          </span>
        </label>
        {state.fieldErrors?.terms && (
          <p id="terms-error" role="alert" className="mt-1 text-xs text-red-600">{state.fieldErrors.terms}</p>
        )}
      </div>
      <SubmitButton className="w-full" pendingText="Creando cuenta…">Crear cuenta</SubmitButton>
    </form>
  );
}

export function RecoverForm({ action }: { action: Action }) {
  const [state, formAction] = useActionState(action, initialActionResult);
  if (state.ok && state.message) return <Alert kind="success">{state.message}</Alert>;
  return (
    <form action={formAction} className="space-y-4" noValidate>
      {state.error && <Alert kind="error">{state.error}</Alert>}
      <Field label="Email" htmlFor="email" error={state.fieldErrors?.email}>
        <input {...fieldProps(state, "email")} type="email" autoComplete="email" required />
      </Field>
      <SubmitButton className="w-full" pendingText="Enviando…">Enviar enlace</SubmitButton>
    </form>
  );
}

export function NewPasswordForm({ action }: { action: Action }) {
  const [state, formAction] = useActionState(action, initialActionResult);
  return (
    <form action={formAction} className="space-y-4" noValidate>
      {state.error && <Alert kind="error">{state.error}</Alert>}
      <Field label="Nueva contraseña" htmlFor="password" error={state.fieldErrors?.password} hint="Mínimo 8 caracteres.">
        <input {...fieldProps(state, "password")} type="password" autoComplete="new-password" required />
      </Field>
      <Field label="Repite la contraseña" htmlFor="confirm" error={state.fieldErrors?.confirm}>
        <input {...fieldProps(state, "confirm")} type="password" autoComplete="new-password" required />
      </Field>
      <SubmitButton className="w-full" pendingText="Guardando…">Guardar contraseña</SubmitButton>
    </form>
  );
}
