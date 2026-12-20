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
  RateCalc,
  SavingsCalc,
  Vat303Calc,
  VatCalc,
} from "@/components/calculators/calculators";
import { InvoiceGenerator } from "./invoice-generator";
import { AudioTool } from "@/components/utilities/audio-tool";
import { ImageTool } from "@/components/utilities/image-tool";
import { PasswordTool } from "@/components/utilities/password-tool";
import { QrTool } from "@/components/utilities/qr-tool";
import { SplitTool } from "@/components/utilities/split-tool";
import type { FreeToolSlug } from "@/lib/free-tools";
import { HydratedMark, ToolBoundary } from "./tool-boundary";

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
};

/** Herramientas que ya traen su propia tarjeta (no se envuelven en otra). */
const OWN_CARD = new Set<FreeToolSlug>(["generador-qr", "generador-contrasenas", "dividir-gastos", "comprimir-imagenes", "video-a-mp3", "generador-facturas"]);

export function ToolWidget({ slug, bare = false }: { slug: FreeToolSlug; bare?: boolean }) {
  const el = (
    <ToolBoundary>
      <HydratedMark />
      {WIDGETS[slug]()}
    </ToolBoundary>
  );
  if (bare || OWN_CARD.has(slug)) return <div>{el}</div>;
  return <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">{el}</div>;
}
