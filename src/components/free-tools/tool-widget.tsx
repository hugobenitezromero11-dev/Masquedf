"use client";

import type { ReactNode } from "react";
import {
  DatesCalc,
  InvoiceCalc,
  Irpf130Calc,
  LoanCalc,
  MarginCalc,
  PercentCalc,
  RateCalc,
  SavingsCalc,
  Vat303Calc,
  VatCalc,
} from "@/components/calculators/calculators";
import { AudioTool } from "@/components/utilities/audio-tool";
import { ImageTool } from "@/components/utilities/image-tool";
import { PasswordTool } from "@/components/utilities/password-tool";
import { QrTool } from "@/components/utilities/qr-tool";
import { SplitTool } from "@/components/utilities/split-tool";
import type { FreeToolSlug } from "@/lib/free-tools";

const WIDGETS: Record<FreeToolSlug, () => ReactNode> = {
  "calculadora-iva": () => <VatCalc />,
  "calculadora-factura-irpf": () => <InvoiceCalc />,
  "calculadora-precio-hora-autonomo": () => <RateCalc />,
  "calculadora-margen-beneficio": () => <MarginCalc />,
  "calculadora-porcentajes": () => <PercentCalc />,
  "calculadora-prestamo": () => <LoanCalc />,
  "calculadora-interes-compuesto": () => <SavingsCalc />,
  "calculadora-vencimiento-facturas": () => <DatesCalc />,
  "generador-qr": () => <QrTool />,
  "generador-contrasenas": () => <PasswordTool />,
  "dividir-gastos": () => <SplitTool />,
  "calculadora-modelo-303": () => <Vat303Calc />,
  "calculadora-modelo-130": () => <Irpf130Calc />,
  "comprimir-imagenes": () => <ImageTool />,
  "video-a-mp3": () => <AudioTool />,
};

/** Herramientas que ya traen su propia tarjeta (no se envuelven en otra). */
const OWN_CARD = new Set<FreeToolSlug>(["generador-qr", "generador-contrasenas", "dividir-gastos", "comprimir-imagenes", "video-a-mp3"]);

export function ToolWidget({ slug }: { slug: FreeToolSlug }) {
  const el = WIDGETS[slug]();
  if (OWN_CARD.has(slug)) return <div>{el}</div>;
  return <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">{el}</div>;
}
