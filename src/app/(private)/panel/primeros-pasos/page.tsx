import type { Metadata } from "next";
import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard";
import { requireSubscriber } from "@/lib/auth/guards";
import { getRepo } from "@/lib/data/repo";
import { todayISO } from "@/lib/time";
import { nextDocNumber, type InvoiceRow } from "@/lib/tools/invoice";
import { defaultsForNew } from "@/lib/tools/invoice-defaults";
import { saveInvoice } from "../facturas/actions";

export const metadata: Metadata = { title: "Primeros pasos" };

export default async function PrimerosPasosPage() {
  const user = await requireSubscriber("/panel/primeros-pasos");
  const repo = await getRepo(user.id);
  const all = await repo.list<InvoiceRow>("invoices", { orderBy: "created_at", ascending: false });
  const today = todayISO();
  const year = Number(today.slice(0, 4));
  const numbers = all.map((d) => d.number);
  const base = defaultsForNew({ kind: "factura", number: nextDocNumber(numbers, "factura", year), today, last: all[0] ?? null, fallbackEmail: user.email });

  return (
    <div className="mx-auto max-w-6xl">
      <OnboardingWizard
        action={saveInvoice}
        defaults={{
          issuer: base.issuer,
          numbers: { factura: base.number, presupuesto: nextDocNumber(numbers, "presupuesto", year) },
          today,
          due: base.due_date,
          irpf: base.irpf_rate,
        }}
      />
    </div>
  );
}
