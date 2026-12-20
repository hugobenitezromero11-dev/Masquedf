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
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return (
    <html lang="es" className={`h-full ${sans.variable} ${display.variable}`}>
      <body className="flex min-h-full flex-col">
        {/* Avisa de errores de JavaScript desde el primer momento (antes de que React arranque). */}
        <script
          nonce={nonce}
          dangerouslySetInnerHTML={{
            __html: `(function(){var n=0;function s(m,st,src){if(n++>=5)return;try{var d=JSON.stringify({m:String(m).slice(0,400),s:String(st||"").slice(0,1500),src:String(src||"").slice(0,200),p:location.pathname});navigator.sendBeacon&&navigator.sendBeacon("/api/client-error",new Blob([d],{type:"application/json"}))}catch(e){}}addEventListener("error",function(e){if(e.message)s(e.message,e.error&&e.error.stack,e.filename+":"+e.lineno+":"+e.colno);else if(e.target&&e.target.src)s("No carga el recurso",null,e.target.src)},true);addEventListener("unhandledrejection",function(e){var r=e.reason;s(r&&r.message||r,r&&r.stack,"promise")});if(/^\\/herramientas-gratis\\//.test(location.pathname)){var t0=Date.now(),k=0;function g(st){try{var c=document.elementFromPoint(innerWidth/2,innerHeight/2),m=document.querySelector("main");var d=JSON.stringify({m:"[diag] "+st,s:JSON.stringify({t:Date.now()-t0,vis:document.visibilityState,rs:document.readyState,w:innerWidth,h:innerHeight,sy:scrollY,bh:document.body?document.body.scrollHeight:0,c:c?c.tagName+"."+String(c.className).slice(0,60):null,mo:m?getComputedStyle(m).opacity:null,hy:!!window.__mqh}),src:"diag",p:location.pathname});navigator.sendBeacon&&navigator.sendBeacon("/api/client-error",new Blob([d],{type:"application/json"}))}catch(e){}}g("inicio");document.addEventListener("DOMContentLoaded",function(){g("html")});addEventListener("load",function(){g("load")});[1500,4000,8000,15000].forEach(function(ms){setTimeout(function(){g("+"+ms)},ms)});addEventListener("pagehide",function(){g("pagehide")})}})();`,
          }}
        />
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
