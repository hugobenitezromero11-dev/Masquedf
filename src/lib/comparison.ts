/**
 * Página de comparativa con Holded y Quipu. Los precios de la competencia son
 * los de su plan mensual de entrada, SIN IVA y sin promociones. Cambian a menudo:
 * compruébalos en sus webs y actualiza `checked` cada vez que los revises.
 */

export const COMPARISON_PATH = "/alternativa-holded-quipu";

/** Fecha en que se revisaron los precios de la competencia (AAAA-MM-DD). */
export const COMPARISON_CHECKED = "2026-12-16";

export const VAT = 0.21;

export type Rival = {
  name: string;
  /** Precio mensual del plan de entrada, en céntimos y sin IVA. */
  monthlyExVatCents: number;
  trialDays: number;
  focus: string;
};

export const RIVALS: Rival[] = [
  {
    name: "Holded",
    monthlyExVatCents: 1500,
    trialDays: 14,
    focus: "Programa de gestión completo (ERP): facturación, contabilidad, inventario, CRM, proyectos y equipos.",
  },
  {
    name: "Quipu",
    monthlyExVatCents: 1700,
    trialDays: 15,
    focus: "Facturación y contabilidad para autónomos y pymes, con impuestos y gestoría online opcional.",
  },
];

/** Precio con IVA, redondeado al céntimo. */
export const withVat = (cents: number) => Math.round(cents * (1 + VAT));
