import type { NextConfig } from "next";

// Las cabeceras de seguridad estáticas van aquí. La Content-Security-Policy
// (con nonce por petición) se genera en src/proxy.ts.
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(self), geolocation=(), payment=(), usb=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  // Toda la aplicación depende de la sesión del usuario, así que usamos
  // renderizado dinámico clásico (sin Cache Components) para no arriesgarnos
  // a cachear datos personales por error.
  poweredByHeader: false,
  serverExternalPackages: ["unpdf"],
  experimental: {
    serverActions: {
      // Límite para subir ficheros al limpiador de datos (CSV/PDF).
      bodySizeLimit: "5mb",
      // La web también llega a través del proxy de Netlify (ver worker.ts).
      allowedOrigins: ["masquedf.es", "www.masquedf.es"],
    },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      // Todo salvo /embed/…: no se puede meter en un iframe de otra web.
      { source: "/:path((?!embed/).*)", headers: securityHeaders },
      // Calculadoras para insertar en otras webs: sí se pueden enmarcar.
      { source: "/embed/:path*", headers: securityHeaders.filter((h) => h.key !== "X-Frame-Options") },
    ];
  },
};

export default nextConfig;

// En `next dev`, da acceso a los bindings de Cloudflare (wrangler.jsonc).
if (process.env.NODE_ENV === "development") {
  import("@opennextjs/cloudflare").then((m) => m.initOpenNextCloudflareForDev());
}
