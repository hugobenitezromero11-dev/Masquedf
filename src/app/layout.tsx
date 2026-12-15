import type { Metadata, Viewport } from "next";
import { BRAND } from "@/lib/brand";
import { headers } from "next/headers";
import "./globals.css";
import { TestModeBanner } from "@/components/test-mode-banner";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: {
    default: `${BRAND.name} — ${BRAND.tagline}`,
    template: `%s · ${BRAND.name}`,
  },
  description:
    "Tareas y hábitos con recordatorios, facturas y presupuestos, limpieza de datos, control de gastos e inversiones y notas y citas. Todo en una sola suscripción.",
};

export const viewport: Viewport = {
  themeColor: "#4f46e5",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // Leer las cabeceras hace el renderizado dinámico, necesario para que
  // Next.js aplique el nonce de la CSP generada en el proxy.
  await headers();
  return (
    <html lang="es" className="h-full">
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
      </body>
    </html>
  );
}
