"use client";

import {
  createContext,
  useActionState,
  useContext,
  useEffect,
  useRef,
  type ComponentProps,
  type ReactNode,
} from "react";
import { initialActionResult, type ActionResult } from "@/lib/action-result";
import { Alert, cx, inputClass } from "./ui";

type Action = (prev: ActionResult, fd: FormData) => Promise<ActionResult>;

const FormState = createContext<ActionResult>(initialActionResult);
export const useFormState = () => useContext(FormState);

/**
 * Formulario conectado a una Server Action: muestra errores generales y de
 * campo, conserva lo escrito si hay error y se limpia si todo va bien.
 */
export function ActionForm({
  action,
  children,
  className,
  showSuccess = true,
  onSuccess,
  ...rest
}: Omit<ComponentProps<"form">, "action" | "onSubmit"> & {
  action: Action;
  showSuccess?: boolean;
  onSuccess?: () => void;
}) {
  const [state, formAction] = useActionState(action, initialActionResult);
  const ref = useRef<HTMLFormElement>(null);
  const onSuccessRef = useRef(onSuccess);
  useEffect(() => {
    onSuccessRef.current = onSuccess;
  });
  useEffect(() => {
    if (state.ok) onSuccessRef.current?.();
  }, [state]);
  return (
    <FormState value={state}>
      <form ref={ref} action={formAction} className={className} noValidate {...rest}>
        {state.error && (
          <div className="mb-3">
            <Alert kind="error">{state.error}</Alert>
          </div>
        )}
        {state.ok && state.message && showSuccess && (
          <div className="mb-3">
            <Alert kind="success">{state.message}</Alert>
          </div>
        )}
        {children}
      </form>
    </FormState>
  );
}

function useField(name: string) {
  const state = useFormState();
  const error = state.fieldErrors?.[name];
  const value = state.ok ? undefined : state.values?.[name];
  return {
    error,
    value,
    a11y: {
      id: name,
      name,
      "aria-invalid": error ? (true as const) : undefined,
      "aria-describedby": error ? `${name}-error` : undefined,
    },
  };
}

function FieldShell({
  name,
  label,
  hint,
  error,
  className,
  children,
  srOnlyLabel,
}: {
  name: string;
  label: string;
  hint?: string;
  error?: string;
  className?: string;
  children: ReactNode;
  srOnlyLabel?: boolean;
}) {
  return (
    <div className={cx("space-y-1", className)}>
      <label htmlFor={name} className={cx("block text-sm font-medium text-slate-700", srOnlyLabel && "sr-only")}>
        {label}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-slate-500">{hint}</p>}
      {error && (
        <p id={`${name}-error`} role="alert" className="text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

type Common = { name: string; label: string; hint?: string; className?: string; srOnlyLabel?: boolean };

export function TextField({
  name,
  label,
  hint,
  className,
  srOnlyLabel,
  defaultValue,
  ...input
}: Common & Omit<ComponentProps<"input">, "name" | "id">) {
  const f = useField(name);
  return (
    <FieldShell name={name} label={label} hint={hint} error={f.error} className={className} srOnlyLabel={srOnlyLabel}>
      <input
        {...input}
        {...f.a11y}
        key={f.value === undefined ? "d" : `v-${f.value}`}
        defaultValue={f.value ?? defaultValue}
        className={inputClass}
      />
    </FieldShell>
  );
}

export function TextAreaField({
  name,
  label,
  hint,
  className,
  srOnlyLabel,
  defaultValue,
  ...input
}: Common & Omit<ComponentProps<"textarea">, "name" | "id">) {
  const f = useField(name);
  return (
    <FieldShell name={name} label={label} hint={hint} error={f.error} className={className} srOnlyLabel={srOnlyLabel}>
      <textarea
        {...input}
        {...f.a11y}
        key={f.value === undefined ? "d" : `v-${f.value}`}
        defaultValue={f.value ?? defaultValue}
        className={inputClass}
      />
    </FieldShell>
  );
}

export function SelectField({
  name,
  label,
  hint,
  className,
  srOnlyLabel,
  options,
  defaultValue,
  ...input
}: Common &
  Omit<ComponentProps<"select">, "name" | "id"> & {
    options: ReadonlyArray<{ value: string; label: string }>;
  }) {
  const f = useField(name);
  return (
    <FieldShell name={name} label={label} hint={hint} error={f.error} className={className} srOnlyLabel={srOnlyLabel}>
      <select
        {...input}
        {...f.a11y}
        key={f.value === undefined ? "d" : `v-${f.value}`}
        defaultValue={f.value ?? defaultValue}
        className={inputClass}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}

export function CheckboxField({
  name,
  label,
  defaultChecked,
  className,
}: {
  name: string;
  label: ReactNode;
  defaultChecked?: boolean;
  className?: string;
}) {
  const state = useFormState();
  const checked = state.ok || !state.values ? defaultChecked : state.values[name] === "on";
  const error = state.fieldErrors?.[name];
  return (
    <div className={className}>
      <label className="flex items-start gap-2 text-sm text-slate-700">
        <input
          type="checkbox"
          name={name}
          defaultChecked={checked}
          className="mt-0.5 h-4 w-4 shrink-0"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${name}-error` : undefined}
        />
        <span>{label}</span>
      </label>
      {error && (
        <p id={`${name}-error`} role="alert" className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
