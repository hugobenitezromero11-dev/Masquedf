import type { MetadataRoute } from "next";
import { appUrl } from "@/lib/env";
import { FREE_TOOLS, FREE_TOOLS_PATH } from "@/lib/free-tools";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = appUrl();
  const now = new Date();
  return [
    { url: `${base}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${base}${FREE_TOOLS_PATH}`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    ...FREE_TOOLS.map((t) => ({
      url: `${base}${FREE_TOOLS_PATH}/${t.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    { url: `${base}/registro`, lastModified: now, changeFrequency: "yearly", priority: 0.5 },
    { url: `${base}/contacto`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    ...["privacidad", "terminos", "cookies", "aviso-legal"].map((p) => ({
      url: `${base}/${p}`,
      lastModified: now,
      changeFrequency: "yearly" as const,
      priority: 0.1,
    })),
  ];
}
