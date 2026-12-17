import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { estaRegistrada } from "@/lib/verifactu/hooks";
import { InvoiceForm } from "@/components/invoice-form";
import { PageHeader } from "@/components/ui";
import { requireSubscriber } from "@/lib/auth/guards";
import { getRepo } from "@/lib/data/repo";
import type { InvoiceRow } from "@/lib/tools/invoice";
import { defaultsFromDoc } from "@/lib/tools/invoice-defaults";
import { idSchema } from "@/lib/validation/common";
import { saveInvoice } from "../../actions";

export const metadata: Metadata = { title: "Editar documento" };

export default async function EditInvoicePage({ params }: PageProps<"/panel/facturas/[id]/editar">) {
  const { id } = await params;
  const user = await requireSubscriber(`/panel/facturas/${id}/editar`);
  const parsed = idSchema.safeParse(id);
  if (!parsed.success) notFound();
  const doc = await (await getRepo(user.id)).get<InvoiceRow>("invoices", parsed.data);
  if (!doc) notFound();
  // Las facturas registradas en VERI*FACTU son inalterables.
  if (doc.kind === "factura" && (await estaRegistrada(user.id, doc.id))) redirect(`/panel/facturas/${doc.id}`);
  return (
    <>
      <p className="mb-2 text-sm">
        <Link href={`/panel/facturas/${doc.id}`} className="text-brand-700 underline">← Volver a {doc.number}</Link>
      </p>
      <PageHeader title={`Editar ${doc.number}`} />
      <InvoiceForm action={saveInvoice} defaults={defaultsFromDoc(doc)} />
    </>
  );
}
