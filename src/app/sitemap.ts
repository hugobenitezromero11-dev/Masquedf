import { TEMPLATES, TEMPLATES_PATH } from "@/lib/templates";
import { ESTUDIO_DATE, ESTUDIO_PATH } from "@/lib/estudio-2027";
import type { MetadataRoute } from "next";
import { appUrl } from "@/lib/env";
import { FREE_TOOLS, FREE_TOOLS_PATH } from "@/lib/free-tools";
import { COMPARISON_CHECKED, COMPARISON_PAGES } from "@/lib/comparison";
import { GUIDES, GUIDES_PATH } from "@/lib/guides";
import { PROFESSIONS, PROFESSIONS_PATH } from "@/lib/invoice-professions";
import { CUOTA_AMOUNTS, CUOTA_PATH, cuotaSlug } from "@/lib/cuota-pages";
import { SUELDO_AMOUNTS, SUELDO_PATH, sueldoSlug } from "@/lib/sueldo-pages";
import { SALARIO_AMOUNTS, SALARIO_PATH, salarioSlug } from "@/lib/salario-pages";
import { IVA_PATH } from "@/lib/iva-pages";
import { REGIONS, REGIONS_PATH } from "@/lib/regions";
import { CITIES, CITY_PROFESSIONS, cityPagePath } from "@/lib/cities";
import { FEATURES_PATH, FEATURE_PAGES } from "@/lib/features";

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
    { url: `${base}${GUIDES_PATH}`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}${TEMPLATES_PATH}`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    ...TEMPLATES.map((t) => ({ url: `${base}${TEMPLATES_PATH}/${t.slug}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.7 })),
    { url: `${base}${ESTUDIO_PATH}`, lastModified: new Date(`${ESTUDIO_DATE}T00:00:00Z`), changeFrequency: "monthly", priority: 0.8 },
    ...GUIDES.map((g) => ({
      url: `${base}${GUIDES_PATH}/${g.slug}`,
      lastModified: new Date(`${g.updated}T00:00:00Z`),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    { url: `${base}${PROFESSIONS_PATH}`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    ...PROFESSIONS.map((p) => ({
      url: `${base}${PROFESSIONS_PATH}/${p.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...Object.values(COMPARISON_PAGES).map((c) => ({
      url: `${base}${c.path}`,
      lastModified: new Date(`${COMPARISON_CHECKED}T00:00:00Z`),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    { url: `${base}/en`, lastModified: now, changeFrequency: "monthly", priority: 0.7, alternates: { languages: { es: `${base}/`, en: `${base}/en` } } },
    { url: `${base}/registro`, lastModified: now, changeFrequency: "yearly", priority: 0.5 },
    { url: `${base}/contacto`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}${CUOTA_PATH}`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    ...CUOTA_AMOUNTS.map((n) => ({ url: `${base}${CUOTA_PATH}/${cuotaSlug(n)}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.7 })),
    { url: `${base}${SUELDO_PATH}`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    ...SUELDO_AMOUNTS.map((n) => ({ url: `${base}${SUELDO_PATH}/${sueldoSlug(n)}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.7 })),
    { url: `${base}${SALARIO_PATH}`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    ...SALARIO_AMOUNTS.map((n) => ({ url: `${base}${SALARIO_PATH}/${salarioSlug(n)}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.7 })),
    { url: `${base}${IVA_PATH}`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    ...PROFESSIONS.map((p) => ({ url: `${base}${IVA_PATH}/${p.slug}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.7 })),
    ...CITY_PROFESSIONS.flatMap((p) => CITIES.map((c) => ({ url: `${base}${cityPagePath(p.slug, c.slug)}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.5 }))),
    { url: `${base}${REGIONS_PATH}`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    ...REGIONS.map((r) => ({ url: `${base}${REGIONS_PATH}/${r.slug}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.6 })),
    { url: `${base}/gestorias`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/calculadoras-para-tu-web`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/calendario-fiscal-2027`, lastModified: new Date("2026-12-20T00:00:00Z"), changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/masquedf-en-1-minuto`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}${FEATURES_PATH}`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    ...FEATURE_PAGES.map((f) => ({ url: `${base}${FEATURES_PATH}/${f.slug}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.8 })),
    { url: `${base}/novedades`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/verifactu`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    ...["privacidad", "terminos", "cookies", "aviso-legal"].map((p) => ({
      url: `${base}/${p}`,
      lastModified: now,
      changeFrequency: "yearly" as const,
      priority: 0.1,
    })),
  ];
}
