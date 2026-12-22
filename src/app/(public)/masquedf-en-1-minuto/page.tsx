import { Title3D } from "@/components/motion/title-3d";
import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { formatPlanPrice, getPlanPrice } from "@/lib/billing/price";
import { TRIAL_DAYS } from "@/lib/billing/trial";
import { appUrl, signupsOpen } from "@/lib/env";
import { JsonLd } from "@/components/free-tools/json-ld";
import { MinuteVideo } from "@/components/landing/minute-video";
import { CHAPTERS, MINUTE_VIDEO } from "@/lib/minute-video";

export const metadata: Metadata = {
  title: `${BRAND.name} en 1 minuto: todas las funciones en vídeo`,
  description: `Mira en un minuto todo lo que hace ${BRAND.name}: facturas preparadas para VERI*FACTU, presupuestos que se aceptan con un clic, gastos con una foto, gestoría y asistente con IA. Pruébalo gratis ${TRIAL_DAYS} días.`,
  alternates: { canonical: "/masquedf-en-1-minuto" },
  openGraph: { images: [{ url: MINUTE_VIDEO.poster, width: 720, height: 1280 }] },
};

export default async function MinutePage() {
  const price = await getPlanPrice();
  const priceLabel = price ? formatPlanPrice(price) : "Consultar";
  const open = signupsOpen();
  const base = appUrl();
  const video = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: `${BRAND.name} en 1 minuto`,
    description: "Todas las funciones de Masquedf para autónomos en un minuto: facturas, VERI*FACTU, presupuestos, gastos con IA, finanzas, gestoría y asistente.",
    thumbnailUrl: `${base}${MINUTE_VIDEO.poster}`,
    contentUrl: `${base}${MINUTE_VIDEO.src}`,
    uploadDate: "2026-12-18",
    duration: `PT1M${MINUTE_VIDEO.seconds - 60}S`,
    inLanguage: "es-ES",
    hasPart: CHAPTERS.map((c, i) => ({
      "@type": "Clip",
      name: c.name,
      startOffset: Math.floor(c.t),
      endOffset: Math.floor(CHAPTERS[i + 1]?.t ?? MINUTE_VIDEO.seconds),
      url: `${base}/masquedf-en-1-minuto#t=${Math.floor(c.t)}`,
    })),
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-10 sm:pt-14">
      <JsonLd data={video} />
      <div className="mx-auto max-w-2xl text-center">
        <p className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-sm font-bold text-amber-800 ring-1 ring-amber-200">
          <span aria-hidden="true">🎁</span> Prueba gratis · {TRIAL_DAYS} días
        </p>
        <Title3D as="h1" className="mt-4 font-display text-4xl font-bold tracking-tight sm:text-6xl">
          {BRAND.name} <span className="t3d-hl">en 1 minuto</span>
        </Title3D>
        <p className="mt-4 text-lg text-slate-600">
          Todo lo que necesitas como autónomo, en una sola app. Mira cómo funciona y empieza hoy sin pagar nada.
        </p>
      </div>

      <MinuteVideo className="mt-12" />

      <div className="mt-14 rounded-[2rem] bg-slate-900 p-8 text-center text-white sm:p-12">
        <Title3D tone="dark" className="font-display text-3xl font-bold sm:text-4xl">¿Te convence? Pruébalo gratis</Title3D>
        <p className="mx-auto mt-3 max-w-xl text-slate-300">
          {TRIAL_DAYS} días con acceso completo. Hoy no pagas nada, sin permanencia. Después, {priceLabel}.
        </p>
        {open ? (
          <Link
            href="/registro"
            data-track="Empezar prueba (1 minuto)"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-500 to-fuchsia-500 px-7 py-4 text-lg font-semibold text-white shadow-lg shadow-fuchsia-500/30 transition-transform duration-300 hover:-translate-y-0.5"
          >
            Empezar prueba gratis <span aria-hidden="true">→</span>
          </Link>
        ) : (
          <span className="mt-7 inline-flex rounded-xl bg-white/10 px-6 py-3.5 font-semibold">Muy pronto disponible</span>
        )}
        <p className="mt-4 text-sm text-slate-400">
          <Link href="/#precio" className="hover:text-white hover:underline">Ver precio</Link> ·{" "}
          <Link href="/verifactu" className="hover:text-white hover:underline">Qué es VERI*FACTU</Link> ·{" "}
          <Link href="/guias" className="hover:text-white hover:underline">Guías para autónomos</Link>
        </p>
      </div>
    </div>
  );
}
