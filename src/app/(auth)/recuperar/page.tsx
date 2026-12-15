import type { Metadata } from "next";
import { RecoverForm } from "@/components/auth-forms";
import { Alert, Card } from "@/components/ui";
import { authMode } from "@/lib/env";
import { recoverAction } from "../actions";

export const metadata: Metadata = { title: "Recuperar contraseña" };

export default function RecoverPage() {
  return (
    <Card>
      <h1 className="text-xl font-bold">Recupera tu contraseña</h1>
      <p className="mb-6 mt-1 text-sm text-slate-600">
        Te enviaremos un enlace para crear una contraseña nueva.
      </p>
      {authMode() === "mock" && (
        <div className="mb-4">
          <Alert kind="warning">En modo de prueba no se envían emails.</Alert>
        </div>
      )}
      <RecoverForm action={recoverAction} />
    </Card>
  );
}
