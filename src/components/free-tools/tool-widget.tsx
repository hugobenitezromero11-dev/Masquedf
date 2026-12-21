"use client";

import type { ReactNode } from "react";
import {
  CuotaCalc,
  DatesCalc,
  FiscalCalendar,
  InvoiceCalc,
  Irpf130Calc,
  LateCalc,
  SurchargeCalc,
  LoanCalc,
  MarginCalc,
  NetoCalc,
  PercentCalc,
  QuedaCalc,
  VsCalc,
  RateCalc,
  SavingsCalc,
  Vat303Calc,
  VatCalc,
} from "@/components/calculators/calculators";
import { InvoiceGenerator } from "./invoice-generator";
import { AudioTool, ImageTool } from "@/components/lazy-heavy";
import { PasswordTool } from "@/components/utilities/password-tool";
import { QrTool } from "@/components/utilities/qr-tool";
import { SplitTool } from "@/components/utilities/split-tool";
import type { FreeToolSlug } from "@/lib/free-tools";
import { ToolBoundary } from "./tool-boundary";

const WIDGETS: Record<FreeToolSlug, () => ReactNode> = {
  "generador-facturas": () => <InvoiceGenerator />,
  "calculadora-iva": () => <VatCalc />,
  "calculadora-factura-irpf": () => <InvoiceCalc />,
  "calculadora-precio-hora-autonomo": () => <RateCalc />,
  "calculadora-margen-beneficio": () => <MarginCalc />,
  "calculadora-porcentajes": () => <PercentCalc />,
  "calculadora-prestamo": () => <LoanCalc />,
  "calculadora-interes-compuesto": () => <SavingsCalc />,
  "calculadora-vencimiento-facturas": () => <DatesCalc />,
  "calculadora-intereses-demora": () => <LateCalc />,
  "calculadora-recargo-fuera-de-plazo": () => <SurchargeCalc />,
  "generador-qr": () => <QrTool />,
  "generador-contrasenas": () => <PasswordTool />,
  "dividir-gastos": () => <SplitTool />,
  "calculadora-modelo-303": () => <Vat303Calc />,
  "calculadora-modelo-130": () => <Irpf130Calc />,
  "comprimir-imagenes": () => <ImageTool />,
  "video-a-mp3": () => <AudioTool />,
  "calculadora-cuota-autonomos": () => <CuotaCalc />,
  "calculadora-sueldo-neto-autonomo": () => <NetoCalc />,
  "calendario-fiscal-autonomos": () => <FiscalCalendar />,
  "cuanto-me-queda-de-una-factura": () => <QuedaCalc />,
  "autonomo-o-asalariado": () => <VsCalc />,
};

/** Herramientas que ya traen su propia tarjeta (no se envuelven en otra). */
const OWN_CARD = new Set<FreeToolSlug>(["generador-qr", "generador-contrasenas", "dividir-gastos", "comprimir-imagenes", "video-a-mp3", "generador-facturas"]);

export function ToolWidget({ slug, bare = false }: { slug: FreeToolSlug; bare?: boolean }) {
  const el = <ToolBoundary>{WIDGETS[slug]()}</ToolBoundary>;
  if (bare || OWN_CARD.has(slug)) return <div className="tool-press">{el}</div>;
  return <div className="tool-press tool-card-in rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_24px_60px_-30px_rgba(15,23,42,0.35)] sm:p-7">{el}</div>;
}
