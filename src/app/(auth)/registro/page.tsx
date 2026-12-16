import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/auth-forms";
import { Card } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth/service";
import { registerAction } from "../actions";

export const metadata: Metadata = { title: "Crear cuenta" };

export default async function RegisterPage({ searchParams }: PageProps<"/registro">) {
  if (await getCurrentUser()) redirect("/panel");
  const invited = (await searchParams).invitado === "1";
  return (
    <Card>
      {invited && (
        <p className="mb-4 rounded-xl bg-violet-50 px-4 py-3 text-sm font-medium text-violet-900 ring-1 ring-violet-200">
          🎁 Te ha invitado un amigo. Crea tu cuenta y prueba Masquedf 3 días gratis.
        </p>
      )}
      <h1 className="text-xl font-bold">Crea tu cuenta</h1>
      <p className="mb-6 mt-1 text-sm text-slate-600">
        ¿Ya tienes cuenta?{" "}
        <Link href="/login" className="text-brand-700 underline">Entra</Link>
      </p>
      <RegisterForm action={registerAction} />
    </Card>
  );
}
