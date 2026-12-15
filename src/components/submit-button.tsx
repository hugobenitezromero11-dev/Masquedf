"use client";

import { useFormStatus } from "react-dom";
import type { ComponentProps } from "react";
import { buttonVariants, cx, Spinner, type ButtonVariant } from "./ui";

/** Botón de envío con estado de carga automático (useFormStatus). */
export function SubmitButton({
  children,
  pendingText = "Procesando…",
  variant = "primary",
  className,
  ...props
}: ComponentProps<"button"> & { pendingText?: string; variant?: ButtonVariant }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending || props.disabled}
      aria-busy={pending}
      className={cx(buttonVariants[variant], className)}
      {...props}
    >
      {pending ? (
        <>
          <Spinner />
          <span>{pendingText}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}
