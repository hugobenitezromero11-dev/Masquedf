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
import { formatMinutes, invoiceLinesFor, summarize, type Project, type TimeEntry } from "@/lib/projects/core";
import type { Lead } from "@/lib/crm/core";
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

  // Desde «Proyectos»: las horas sin facturar del proyecto, una línea por registro.
  const proj = idSchema.safeParse(sp.proyecto);
  const project = proj.success && !copyFrom && !rectifies ? await repo.get<Project>("projects", proj.data) : null;
  let fromProject = "";
  if (project) {
    const entries = await repo.list<TimeEntry>("time_entries", { filters: [{ column: "project_id", op: "eq", value: project.id }] });
    const s = summarize(project, entries);
    if (s.unbilled.length) {
      defaults.kind = "factura";
      defaults.lines = invoiceLinesFor(project, s.unbilled);
      defaults.client = { name: project.client?.name ?? "", tax_id: project.client?.tax_id ?? "", address: project.client?.address ?? "", email: project.client?.email ?? "" };
      defaults.notes = defaults.notes || `Proyecto: ${project.name}`;
      defaults.extra = { time_entries: s.unbilled.map((e) => e.id).join(",") };
      fromProject = `${formatMinutes(s.unbilledMinutes)} de «${project.name}»`;
    }
  }

  // Desde el CRM: presupuesto con los datos del contacto.
  const contact = idSchema.safeParse(sp.contacto);
  const lead = contact.success && !copyFrom && !rectifies && !project ? await repo.get<Lead>("crm_leads", contact.data) : null;
  if (lead) {
    defaults.client = { name: lead.company || lead.name, tax_id: "", address: "", email: lead.email };
    defaults.extra = { lead_id: lead.id };
  }

  return (
    <>
      <p className="mb-2 text-sm">
        <Link href="/panel/facturas" className="text-brand-700 underline">← Facturas y presupuestos</Link>
      </p>
      <PageHeader
        title={fromProject ? `Facturar ${fromProject}` : rectifies ? `Rectificar ${rectifies.number}` : copyFrom ? `Duplicar ${copyFrom.number}` : kind === "factura" ? "Nueva factura" : "Nuevo presupuesto"}
        description="Los totales se calculan solos. Tus datos de emisor se recuerdan para la próxima vez."
      />
      <InvoiceForm action={saveInvoice} defaults={defaults} />
    </>
  );
}
