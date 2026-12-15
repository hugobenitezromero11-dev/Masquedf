import type { Metadata } from "next";
import { NewPasswordForm } from "@/components/auth-forms";
import { Card } from "@/components/ui";
import { requireUser } from "@/lib/auth/guards";
import { newPasswordAction } from "../actions";

export const metadata: Metadata = { title: "Nueva contraseña" };

export default async function NewPasswordPage() {
  await requireUser("/nueva-contrasena");
  return (
    <Card>
      <h1 className="mb-6 text-xl font-bold">Elige una contraseña nueva</h1>
      <NewPasswordForm action={newPasswordAction} />
    </Card>
  );
}
