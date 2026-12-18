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
      <p className="mt-6 rounded-xl bg-slate-50 px-4 py-3 text-center text-sm text-slate-600 ring-1 ring-slate-200">
        ¿Solo necesitas una factura suelta?{" "}
        <Link href="/herramientas-gratis/generador-facturas" data-track="Factura gratis (registro)" className="font-semibold text-brand-700 underline">
          Hazla gratis sin registrarte
        </Link>{" "}
        (con marca de agua).
      </p>
    </Card>
  );
}
