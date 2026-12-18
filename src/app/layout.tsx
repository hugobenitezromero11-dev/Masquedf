import type { Metadata, Viewport } from "next";
import { BRAND } from "@/lib/brand";
import { appUrl } from "@/lib/env";
import { headers } from "next/headers";
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { TestModeBanner } from "@/components/test-mode-banner";
import { SiteFooter } from "@/components/site-footer";
import { AnalyticsTracker } from "@/components/analytics-tracker";

const sans = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });
const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", display: "swap" });

const DESCRIPTION =
  "Facturas para autónomos preparadas para Verifactu (VERI*FACTU), con tu logo, IVA e IRPF. Asistente con IA, presupuestos, envío a la gestoría, tareas y hábitos, finanzas, notas y citas, conversor de 26 formatos, voz a texto, calculadoras y utilidades. Todo por 4,99 €/mes.";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl()),
  applicationName: BRAND.name,
  openGraph: {
    type: "website",
    locale: "es_ES",
    siteName: BRAND.name,
    title: `${BRAND.name}: tu oficina de autónomo en un solo sitio`,
    description: DESCRIPTION,
  },
  twitter: { card: "summary_large_image" },
  // Verificación de Google Search Console (opcional, no es secreta).
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
  title: {
    default: `${BRAND.name}: facturas para autónomos preparadas para Verifactu`,
    template: `%s · ${BRAND.name}`,
  },
  description: DESCRIPTION,
};

export const viewport: Viewport = {
  themeColor: "#4f46e5",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // Leer las cabeceras hace el renderizado dinámico, necesario para que
  // Next.js aplique el nonce de la CSP generada en el proxy.
  await headers();
  return (
    <html lang="es" className={`h-full ${sans.variable} ${display.variable}`}>
      <body className="flex min-h-full flex-col">
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2"
        >
          Saltar al contenido
        </a>
        <TestModeBanner />
        {children}
        <SiteFooter />
        <AnalyticsTracker />
      </body>
    </html>
  );
}
