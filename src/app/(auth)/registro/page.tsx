import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/auth-forms";
import { Card } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth/service";
import { registerAction } from "../actions";

export const metadata: Metadata = { title: "Crear cuenta" };

export default async function RegisterPage() {
  if (await getCurrentUser()) redirect("/panel");
  return (
    <Card>
      <h1 className="text-xl font-bold">Crea tu cuenta</h1>
      <p className="mb-6 mt-1 text-sm text-slate-600">
        ¿Ya tienes cuenta?{" "}
        <Link href="/login" className="text-brand-700 underline">Entra</Link>
      </p>
      <RegisterForm action={registerAction} />
    </Card>
  );
}
