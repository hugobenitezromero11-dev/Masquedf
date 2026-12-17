"use client";

import { enableVerifactu } from "@/app/(private)/panel/facturas/actions";
import { ActionForm, CheckboxField } from "@/components/forms";
import { SubmitButton } from "@/components/submit-button";

export function VerifactuActivationForm({ productor }: { productor: string }) {
  return (
    <ActionForm action={enableVerifactu} className="mt-3 space-y-3">
      <CheckboxField
        name="ok"
        label={
          <>
            He dado <strong>apoderamiento</strong> a {productor} en la sede electrónica de la AEAT para presentar mis registros de
            facturación, y entiendo que desde ahora <strong>mis facturas no se podrán editar ni borrar</strong> (se corrigen con
            facturas rectificativas) y que VERI*FACTU no se puede desactivar durante el año.
          </>
        }
      />
      <SubmitButton pendingText="Activando…">Activar VERI*FACTU</SubmitButton>
    </ActionForm>
  );
}
