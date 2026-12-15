import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth-forms";
import { Card } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth/service";
import { safeNextPath } from "@/lib/validation/auth";
import { loginAction } from "../actions";

export const metadata: Metadata = { title: "Entrar" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const sp = await searchParams;
  const next = safeNextPath(sp.next);
  if (await getCurrentUser()) redirect(next);
  return (
    <Card>
      <h1 className="text-xl font-bold">Entrar en {BRAND.name}</h1>
      <p className="mb-6 mt-1 text-sm text-slate-600">
        ¿No tienes cuenta?{" "}
        <Link href="/registro" className="text-brand-700 underline">Regístrate</Link>
      </p>
      <LoginForm action={loginAction} next={next} />
    </Card>
  );
}
