import type { Metadata } from "next";
import Link from "next/link";
import { Alert, Card, PageHeader } from "@/components/ui";
import { requireUser } from "@/lib/auth/guards";

export const metadata: Metadata = { title: "Mi cuenta" };

export default async function AccountPage({ searchParams }: PageProps<"/cuenta">) {
  const user = await requireUser("/cuenta");
  const sp = await searchParams;
  return (
    <main id="contenido" className="mx-auto max-w-3xl px-4 py-10">
      <PageHeader title="Mi cuenta" />
      {sp.aviso === "contrasena" && (
        <div className="mb-6"><Alert kind="success">Contraseña actualizada.</Alert></div>
      )}
      <Card>
        <h2 className="font-semibold">Datos de acceso</h2>
        <dl className="mt-3 text-sm">
          <dt className="text-slate-500">Email</dt>
          <dd className="font-medium">{user.email}</dd>
        </dl>
        <Link href="/nueva-contrasena" className="mt-4 inline-block text-sm text-brand-700 underline">
          Cambiar contraseña
        </Link>
      </Card>
    </main>
  );
}
