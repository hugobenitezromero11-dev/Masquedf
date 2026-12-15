import { requireUser } from "@/lib/auth/guards";

export default async function PanelPage() {
  const user = await requireUser("/panel");
  return (
    <main id="contenido" className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-2xl font-bold">Hola, {user.email}</h1>
    </main>
  );
}
