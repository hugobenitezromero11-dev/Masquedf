import type { InvoiceRow } from "@/lib/tools/invoice";
import { DEFAULT_ACCENT } from "@/lib/tools/invoice-brand";

/**
 * Primeros pasos: lo mínimo para sacar partido a Masquedf el primer día.
 * Se calcula a partir de los datos que ya hay (no necesita tablas nuevas).
 */
export type StepId = "datos" | "marca" | "cliente" | "factura" | "gasto";

export type OnboardingStep = { id: StepId; title: string; hint: string; href: string; done: boolean };

export type OnboardingProgress = { steps: OnboardingStep[]; done: number; total: number; percent: number; complete: boolean };

type Doc = Pick<InvoiceRow, "kind" | "issuer" | "client">;

export const WIZARD_HREF = "/panel/primeros-pasos";

export function onboardingProgress(docs: Doc[], transactions: number): OnboardingProgress {
  const any = (f: (d: Doc) => boolean) => docs.some(f);
  const steps: OnboardingStep[] = [
    {
      id: "datos",
      title: "Tus datos fiscales",
      hint: "Nombre, NIF y dirección para tus facturas",
      href: WIZARD_HREF,
      done: any((d) => Boolean(d.issuer?.name?.trim() && d.issuer?.tax_id?.trim())),
    },
    {
      id: "marca",
      title: "Tu logo y tus colores",
      hint: "Que tus facturas se reconozcan a la primera",
      href: WIZARD_HREF,
      done: any((d) => {
        const i = d.issuer as Partial<InvoiceRow["issuer"]> | undefined;
        return Boolean(i?.logo || (i?.color && i.color.toLowerCase() !== DEFAULT_ACCENT) || (i?.template && i.template !== "moderna"));
      }),
    },
    {
      id: "cliente",
      title: "Tu primer cliente",
      hint: "Sus datos se rellenan solos la próxima vez",
      href: WIZARD_HREF,
      done: any((d) => Boolean(d.client?.name?.trim())),
    },
    {
      id: "factura",
      title: "Tu primera factura",
      hint: "O un presupuesto, si aún no has cobrado",
      href: WIZARD_HREF,
      done: docs.length > 0,
    },
    {
      id: "gasto",
      title: "Tu primer gasto",
      hint: "Hazle una foto al tique y se rellena solo",
      href: "/panel/finanzas",
      done: transactions > 0,
    },
  ];
  const done = steps.filter((s) => s.done).length;
  return { steps, done, total: steps.length, percent: Math.round((done / steps.length) * 100), complete: done === steps.length };
}
