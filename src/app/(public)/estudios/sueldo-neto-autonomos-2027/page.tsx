import { Title3D } from "@/components/motion/title-3d";
import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { appUrl } from "@/lib/env";
import {
  ESTUDIO_BASE_GASTOS,
  ESTUDIO_DATE,
  ESTUDIO_GASTOS,
  ESTUDIO_LEVELS,
  ESTUDIO_PATH,
  ESTUDIO_TARGETS,
  estudioRow,
  facturacionPara,
} from "@/lib/estudio-2027";
import { FREE_TOOLS_PATH } from "@/lib/free-tools";
import { SUELDO_PATH } from "@/lib/sueldo-pages";
import { CUOTA_RATE } from "@/lib/tools/autonomos";
import { JsonLd } from "@/components/free-tools/json-ld";
import { ShareButtons } from "@/components/free-tools/share-buttons";

const TITLE = "¿Cuánto le queda a un autónomo en 2027? Estudio según lo que factura";
const DESCRIPTION =
  "De cada 1.000 € que factura un autónomo, ¿cuánto se va en cuota e IRPF? Simulación 2027 de 1.000 € a 6.000 € al mes y lo que hay que facturar para ganar 1.000, 1.500 o 2.000 € limpios.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: ESTUDIO_PATH },
  openGraph: { title: TITLE, description: DESCRIPTION, url: ESTUDIO_PATH, type: "article" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

const pct = (n: number) => `${n.toLocaleString("es-ES", { maximumFractionDigits: 0 })} %`;
// «always»: en español Intl no agrupa los miles de 4 cifras (1295) por defecto.
const fmtInt = (n: number) => new Intl.NumberFormat("es-ES", { maximumFractionDigits: 1, useGrouping: "always" }).format(n);
const eur = (cents: number) => `${fmtInt(Math.round(cents / 100))} €`;

export default function EstudioPage() {
  const rows = ESTUDIO_LEVELS.map((m) => estudioRow(m));
  const low = rows[0];
  const high = rows[rows.length - 1];
  const r2000 = estudioRow(2000);
  const targets = ESTUDIO_TARGETS.map((n) => ({ neto: n, factura: facturacionPara(n) }));
  const t1000 = targets[0];
  const t2000 = targets.find((t) => t.neto === 2000)!;
  const url = `${appUrl()}${ESTUDIO_PATH}`;

  const findings = [
    `Un autónomo que factura 2.000 € al mes (sin IVA) se queda con unos ${eur(r2000.netoMensual)} limpios: el ${pct(r2000.quedaPct)} de lo que factura.`,
    `La cuota pesa más a quien menos factura: con 1.000 € al mes se lleva el ${pct(low.cuotaPct)} de la facturación; con 6.000 €, el ${pct(high.cuotaPct)}.`,
    `Para ganar 1.000 € limpios al mes hay que facturar unos ${fmtInt(t1000.factura)} € al mes, y para ganar 2.000 €, unos ${fmtInt(t2000.factura)} €.`,
    `Entre cuota e IRPF se va del ${pct(Math.min(...rows.map((r) => r.impuestosPct)))} al ${pct(Math.max(...rows.map((r) => r.impuestosPct)))} de lo que factura un autónomo, según su nivel de ingresos.`,
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: TITLE,
        description: DESCRIPTION,
        datePublished: ESTUDIO_DATE,
        dateModified: ESTUDIO_DATE,
        inLanguage: "es-ES",
        url,
        author: { "@type": "Organization", name: BRAND.name, url: appUrl() },
        publisher: { "@type": "Organization", name: BRAND.name, url: appUrl() },
      },
      {
        "@type": "Dataset",
        name: "Sueldo neto de un autónomo en España en 2027 según su facturación",
        description: "Simulación de cuota de autónomos, IRPF y neto mensual para facturaciones de 1.000 € a 6.000 € al mes, con distintos porcentajes de gastos.",
        url,
        creator: { "@type": "Organization", name: BRAND.name, url: appUrl() },
        temporalCoverage: "2027",
        spatialCoverage: "España (territorio común)",
        license: "https://creativecommons.org/licenses/by/4.0/deed.es",
        isAccessibleForFree: true,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Inicio", item: appUrl() },
          { "@type": "ListItem", position: 2, name: "Estudios", item: url },
        ],
      },
    ],
  };

  return (
    <div className="mx-auto max-w-4xl px-4 pb-20 pt-8">
      <JsonLd data={jsonLd} />
      <p className="text-base font-bold text-brand-600">Estudio · Autónomos 2027</p>
      <h1 className="mt-3 font-display text-4xl font-bold text-brand-950 sm:text-5xl leading-[1.1]"><Title3D text={TITLE} /></h1>
      <p className="mt-4 text-lg text-slate-600">
        Hemos calculado cuánto se queda limpio un autónomo en 2027 según lo que factura, después de pagar la cuota de autónomos y el
        IRPF. Estas son las cifras.
      </p>
      <p className="mt-2 text-sm text-slate-500">
        Publicado el {new Date(ESTUDIO_DATE).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" })} por {BRAND.name}.
      </p>

      <section className="mt-10 rounded-3xl border border-brand-200 bg-gradient-to-br from-brand-50 to-white p-6 sm:p-8">
        <h2 className="font-display text-2xl font-bold text-slate-900">Las claves</h2>
        <ul className="mt-4 space-y-3 text-slate-800">
          {findings.map((f) => (
            <li key={f} className="flex gap-3">
              <span aria-hidden="true" className="mt-1 text-brand-600">●</span>
              <span className="leading-relaxed">{f}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold text-slate-900">Lo que le queda a un autónomo según lo que factura</h2>
        <p className="mt-3 text-slate-700">Facturación mensual sin IVA, con unos gastos del {ESTUDIO_BASE_GASTOS} % de lo facturado.</p>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">Factura al mes</th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">Cuota autónomos</th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">IRPF al mes</th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">Neto al mes</th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">Cuota + IRPF</th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">Se queda</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r) => (
                <tr key={r.eurMes}>
                  <td className="px-4 py-2.5 font-semibold text-slate-900">{fmtInt(r.eurMes)} €</td>
                  <td className="px-4 py-2.5 text-right tabular-nums">{eur(r.cuota)}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums">{eur(Math.round(r.irpf / 12))}</td>
                  <td className="px-4 py-2.5 text-right font-semibold tabular-nums text-emerald-700">{eur(r.netoMensual)}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums">{pct(r.impuestosPct)}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums">{pct(r.quedaPct)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-slate-500">«Se queda» es el neto dividido entre lo facturado; la diferencia hasta el 100 % son los gastos, la cuota y el IRPF.</p>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold text-slate-900">Cuánto hay que facturar para ganar un sueldo</h2>
        <p className="mt-3 text-slate-700">Facturación mensual aproximada (sin IVA, con un {ESTUDIO_BASE_GASTOS} % de gastos) para quedarse cada mes con:</p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-5">
          {targets.map((t) => (
            <li key={t.neto} className="rounded-2xl border border-slate-200 bg-white p-4 text-center">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{fmtInt(t.neto)} € limpios</p>
              <p className="mt-1 font-display text-2xl font-bold text-slate-900">{fmtInt(t.factura)} €</p>
              <p className="text-xs text-slate-500">al mes</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold text-slate-900">Cómo cambia con los gastos</h2>
        <p className="mt-3 text-slate-700">Neto mensual según el porcentaje de gastos del negocio sobre lo facturado.</p>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full min-w-[32rem] text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">Factura al mes</th>
                {ESTUDIO_GASTOS.map((g) => (
                  <th key={g} scope="col" className="px-4 py-3 text-right font-semibold">{g} % de gastos</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ESTUDIO_LEVELS.map((m) => (
                <tr key={m}>
                  <td className="px-4 py-2.5 font-semibold text-slate-900">{fmtInt(m)} €</td>
                  {ESTUDIO_GASTOS.map((g) => (
                    <td key={g} className="px-4 py-2.5 text-right tabular-nums">{eur(estudioRow(m, g).netoMensual)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-12 space-y-3 text-slate-700">
        <h2 className="font-display text-2xl font-bold text-slate-900">Metodología</h2>
        <p>
          Es una simulación, no una encuesta: aplicamos a cada nivel de facturación las mismas fórmulas que usan nuestras calculadoras
          gratuitas.
        </p>
        <ul className="list-disc space-y-2 pl-6">
          <li>
            Cuota de autónomos de 2027 por tramos de rendimientos: ingresos menos gastos, menos un 7 % de gastos genéricos, y la base
            mínima de cada tramo con un tipo total del {fmtInt(CUOTA_RATE)} %. Sin tarifa plana.
          </li>
          <li>
            IRPF en estimación directa simplificada: rendimiento neto (con la cuota como gasto) menos un 5 % de gastos de difícil
            justificación, escala general aproximada (estatal más una autonómica media) y solo el mínimo personal: sin hijos, sin
            deducciones autonómicas ni otras rentas.
          </li>
          <li>Importes sin IVA, para el territorio común (no incluye País Vasco, Navarra, Canarias, Ceuta ni Melilla).</li>
          <li>Las cifras son orientativas y redondeadas. El resultado real de cada persona depende de su comunidad y su situación.</li>
        </ul>
      </section>

      <section className="mt-12 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="font-display text-2xl font-bold text-slate-900">Para periodistas y webs</h2>
        <p className="mt-3 text-slate-700">
          Puedes usar los datos y las tablas de este estudio libremente citando como fuente a {BRAND.name} con un enlace a esta
          página. Si necesitas otros cortes (otra facturación, otros gastos), escríbenos a{" "}
          <a href="mailto:hola@masquedf.es" className="font-semibold text-brand-700 underline">hola@masquedf.es</a>.
        </p>
        <div className="mt-4">
          <ShareButtons url={url} title={TITLE} />
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold text-slate-900">Haz tu propio cálculo</h2>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {[
            { href: `${FREE_TOOLS_PATH}/calculadora-sueldo-neto-autonomo`, label: "Calculadora de sueldo neto de autónomo" },
            { href: `${FREE_TOOLS_PATH}/calculadora-cuota-autonomos`, label: "Calculadora de cuota de autónomos 2027" },
            { href: SUELDO_PATH, label: "Sueldo neto según lo que facturas" },
            { href: `${FREE_TOOLS_PATH}/calculadora-precio-hora-autonomo`, label: "Cuánto cobrar por hora" },
          ].map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 transition-shadow hover:shadow-md">
                {l.label}
                <span aria-hidden="true" className="text-brand-600">→</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
