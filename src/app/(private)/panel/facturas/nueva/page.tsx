import type { Metadata } from "next";
import Link from "next/link";
import { InvoiceForm } from "@/components/invoice-form";
import { PageHeader } from "@/components/ui";
import { requireSubscriber } from "@/lib/auth/guards";
import { getRepo } from "@/lib/data/repo";
import { todayISO } from "@/lib/time";
import { nextDocNumber, type DocKind, type InvoiceRow } from "@/lib/tools/invoice";
import { defaultsForNew } from "@/lib/tools/invoice-defaults";
import { idSchema } from "@/lib/validation/common";
import { saveInvoice } from "../actions";

export const metadata: Metadata = { title: "Nuevo documento" };

export default async function NewInvoicePage({ searchParams }: PageProps<"/panel/facturas/nueva">) {
  const user = await requireSubscriber("/panel/facturas/nueva");
  const sp = await searchParams;
  const repo = await getRepo(user.id);
  const all = await repo.list<InvoiceRow>("invoices", { orderBy: "created_at", ascending: false });
  const today = todayISO();

  const dup = idSchema.safeParse(sp.duplicar);
  const copyFrom = dup.success ? (all.find((d) => d.id === dup.data) ?? null) : null;
  const rect = idSchema.safeParse(sp.rectificar);
  const rectifies = rect.success ? (all.find((d) => d.id === rect.data && d.kind === "factura") ?? null) : null;
  const kind: DocKind = rectifies ? "factura" : (copyFrom?.kind ?? (sp.tipo === "presupuesto" ? "presupuesto" : "factura"));

  const defaults = defaultsForNew({
    kind,
    number: nextDocNumber(all.map((d) => d.number), kind, Number(today.slice(0, 4)), rectifies ? "R" : undefined),
    today,
    last: all[0] ?? null,
    copyFrom,
    fallbackEmail: user.email,
    rectifies,
  });

  return (
    <>
      <p className="mb-2 text-sm">
        <Link href="/panel/facturas" className="text-brand-700 underline">← Facturas y presupuestos</Link>
      </p>
      <PageHeader
        title={rectifies ? `Rectificar ${rectifies.number}` : copyFrom ? `Duplicar ${copyFrom.number}` : kind === "factura" ? "Nueva factura" : "Nuevo presupuesto"}
        description="Los totales se calculan solos. Tus datos de emisor se recuerdan para la próxima vez."
      />
      <InvoiceForm action={saveInvoice} defaults={defaults} />
    </>
  );
}
