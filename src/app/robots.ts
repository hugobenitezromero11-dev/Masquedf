import type { MetadataRoute } from "next";
import { appUrl } from "@/lib/env";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Zonas privadas o sin valor para buscadores.
      disallow: ["/panel", "/cuenta", "/estadisticas", "/suscribirse", "/api/", "/auth/", "/prueba", "/nueva-contrasena", "/presupuesto/", "/factura/", "/equipo/", "/opinar"],
    },
    sitemap: `${appUrl()}/sitemap.xml`,
  };
}
