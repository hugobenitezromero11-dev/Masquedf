import { Emoji3D } from "@/components/obj-3d";
import { Title3D } from "@/components/motion/title-3d";
import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { formatPlanPrice, getPlanPrice } from "@/lib/billing/price";
import { appUrl, signupsOpen } from "@/lib/env";
import { NOVEDADES } from "@/lib/novedades";
import { formatDate } from "@/lib/time";
import { envioDisponible } from "@/lib/verifactu/sender";
import { Upsell } from "@/components/free-tools/upsell";
import { JsonLd } from "@/components/free-tools/json-ld";
import { NovedadesVideo } from "@/components/landing/novedades-video";
import { FEATURES_PATH, GESTION_VIDEO, NOVEDADES_VIDEO, videoObject } from "@/lib/features";

export const metadata: Metadata = {
  title: "Novedades: facturas recurrentes, enlace de pago y hucha de impuestos",
  description: `Lo último de ${BRAND.name}: facturas recurrentes que se emiten solas, enlace de pago para que tu cliente pague con un botón, hucha de impuestos, VERI*FACTU, presupuestos con un clic y gastos con una foto.`,
  alternates: { canonical: "/novedades" },
};

export default async function NovedadesPage() {
  const price = await getPlanPrice();
  const listo = envioDisponible();
  return (
    <div className="mx-auto max-w-3xl px-4 pb-20 pt-10 sm:pt-14">
      <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand-600">Novedades</p>
      <Title3D as="h1" className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">Lo último en {BRAND.name}</Title3D>
      <p className="mt-4 text-lg text-slate-600">Todo lo que hemos añadido para que factures y cumplas con Hacienda sin complicarte.</p>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [videoObject(GESTION_VIDEO, appUrl()), videoObject(NOVEDADES_VIDEO, appUrl())],
        }}
      />
      <section aria-labelledby="video-gestion" className="mt-10 grid items-center gap-8 rounded-3xl border border-slate-200 bg-gradient-to-br from-indigo-50 via-white to-sky-50 p-6 sm:grid-cols-[1fr_auto] sm:p-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-fuchsia-600">Lo más nuevo · en vídeo</p>
          <Title3D id="video-gestion" className="mt-2 font-display text-2xl font-bold sm:text-3xl">Proyectos, clientes, stock y equipo</Title3D>
          <ul className="mt-4 space-y-2 text-slate-700">
            <li>⏱️ <Link href={`${FEATURES_PATH}/proyectos-y-horas`} className="font-semibold hover:underline">Proyectos y horas</Link>: factúralas en un clic</li>
            <li>🤝 <Link href={`${FEATURES_PATH}/crm-clientes`} className="font-semibold hover:underline">CRM</Link>: del primer contacto al «sí»</li>
            <li>📦 <Link href={`${FEATURES_PATH}/inventario`} className="font-semibold hover:underline">Inventario</Link> que se descuenta solo al facturar</li>
            <li>👥 <Link href={`${FEATURES_PATH}/equipo-y-permisos`} className="font-semibold hover:underline">Equipo y permisos</Link> para tu gestoría y tu equipo</li>
          </ul>
          <Link href={FEATURES_PATH} className="mt-5 inline-block text-sm font-semibold text-brand-700 hover:underline">Ver todas las funciones →</Link>
        </div>
        <NovedadesVideo video={GESTION_VIDEO} className="sm:w-[260px]" />
      </section>

      <section aria-labelledby="video-novedades" className="mt-6 grid items-center gap-8 rounded-3xl border border-slate-200 bg-gradient-to-br from-brand-50 via-white to-fuchsia-50 p-6 sm:grid-cols-[1fr_auto] sm:p-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-fuchsia-600">Nuevo · en vídeo</p>
          <Title3D id="video-novedades" className="mt-2 font-display text-2xl font-bold sm:text-3xl">4 novedades en 1 minuto</Title3D>
          <ul className="mt-4 space-y-2 text-slate-700">
            <li>🔁 <Link href={`${FEATURES_PATH}/facturas-recurrentes`} className="font-semibold hover:underline">Facturas recurrentes</Link> que se emiten solas</li>
            <li>💳 <Link href={`${FEATURES_PATH}/enlace-de-pago`} className="font-semibold hover:underline">Enlace de pago</Link>: tu cliente paga con un botón</li>
            <li>🐷 <Link href={`${FEATURES_PATH}/hucha-de-impuestos`} className="font-semibold hover:underline">Hucha de impuestos</Link> para el IVA y el IRPF</li>
            <li>⚡ <Link href="/#ahorra-luz" className="font-semibold hover:underline">Revisión gratuita</Link> de tu factura de luz y gas</li>
          </ul>
          <Link href={FEATURES_PATH} className="mt-5 inline-block text-sm font-semibold text-brand-700 hover:underline">Ver todas las funciones →</Link>
        </div>
        <NovedadesVideo className="sm:w-[260px]" />
      </section>

      <section aria-labelledby="vf" className="mt-10 rounded-3xl bg-slate-900 p-6 text-white sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-300">{listo ? "Ya disponible" : "Preparado para VERI*FACTU"}</p>
        <Title3D tone="dark" id="vf" className="mt-2 font-display text-2xl font-bold sm:text-3xl">🛡️ {BRAND.name} y VERI*FACTU</Title3D>
        <p className="mt-3 text-slate-300">
          El Reglamento de sistemas de facturación obliga a que los programas de facturas registren cada factura con una huella, lleven un código QR y
          no permitan cambiarlas a escondidas. {BRAND.name} {listo ? "ya lo hace" : "está preparado para ello"}: registro encadenado, QR tributario en la cabecera, envío a la Agencia
          Tributaria y facturas rectificativas en un clic.{" "}
          {listo ? "Actívalo desde «Mi cuenta»." : "Lo activarás desde «Mi cuenta» con un clic, con tiempo de sobra antes de que sea obligatorio."}
        </p>
        <p className="mt-3 text-sm text-slate-400">
          La obligación para autónomos se ha aplazado y, según el Real Decreto-ley 43/2026 (pendiente de convalidación), será a partir del 6 de octubre
          de 2028. Con {BRAND.name} llegarás preparado.
        </p>
        <Link href="/verifactu" className="mt-5 inline-flex rounded-xl bg-white px-5 py-3 font-semibold text-slate-900 hover:bg-slate-100">
          Cómo funciona y declaración responsable →
        </Link>
      </section>

      <ol className="mt-10 space-y-4">
        {NOVEDADES.map((n) => (
          <li key={n.id} id={n.id} className="scroll-mt-24 card-3d rounded-3xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex gap-4">
              <span aria-hidden="true" className="grid h-14 w-14 shrink-0 place-items-center text-3xl"><Emoji3D emoji={n.emoji} /></span>
              <div>
                <p className="text-xs font-medium text-slate-500">{formatDate(n.fecha)}</p>
                <h2 className="font-display text-xl font-bold text-slate-900">{n.titulo}</h2>
                <p className="mt-1 text-slate-600">{n.texto}</p>
                <Link href={n.href} className="mt-2 inline-block text-sm font-semibold text-brand-700 hover:underline">Ver más →</Link>
              </div>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-12">
        <Upsell open={signupsOpen()} priceLabel={price ? formatPlanPrice(price) : "Consultar"} from="novedades" />
      </div>
    </div>
  );
}
