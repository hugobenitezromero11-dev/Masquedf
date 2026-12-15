"use client";

import { useActionState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { initialActionResult, type ActionResult } from "@/lib/action-result";
import { buttonVariants, cx, Spinner, type ButtonVariant } from "./ui";

type Action = (prev: ActionResult, fd: FormData) => Promise<ActionResult>;

function Btn({
  children,
  label,
  variant,
  className,
  pressed,
}: {
  children: ReactNode;
  label: string;
  variant?: ButtonVariant | "bare";
  className?: string;
  pressed?: boolean;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      aria-busy={pending}
      disabled={pending}
      className={cx(variant && variant !== "bare" ? buttonVariants[variant] : "", className)}
    >
      {pending ? <Spinner /> : children}
    </button>
  );
}

/**
 * Botón que ejecuta una Server Action con campos ocultos (marcar, borrar…).
 * Muestra estado de carga y el error si falla.
 */
export function InlineAction({
  action,
  fields,
  label,
  children,
  confirm,
  variant = "bare",
  className,
  pressed,
}: {
  action: Action;
  fields: Record<string, string>;
  label: string;
  children: ReactNode;
  confirm?: string;
  variant?: ButtonVariant | "bare";
  className?: string;
  pressed?: boolean;
}) {
  const [state, formAction] = useActionState(action, initialActionResult);
  return (
    <form
      action={formAction}
      className="inline-flex flex-col"
      onSubmit={(e) => {
        if (confirm && !window.confirm(confirm)) e.preventDefault();
      }}
    >
      {Object.entries(fields).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <Btn label={label} variant={variant} className={className} pressed={pressed}>
        {children}
      </Btn>
      {state.error && (
        <span role="alert" className="mt-1 text-xs text-red-600">
          {state.error}
        </span>
      )}
    </form>
  );
}
