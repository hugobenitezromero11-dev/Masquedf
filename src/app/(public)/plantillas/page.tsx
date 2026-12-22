import { Title3D } from "@/components/motion/title-3d";
import type { Metadata } from "next";
import Link from "next/link";
import { TEMPLATES, TEMPLATES_PATH, templateFileUrl } from "@/lib/templates";

export const metadata: Metadata = {
  title: "Plantillas Excel gratis para autónomos: facturas, gastos, IVA y más",
  description:
    "Descarga gratis plantillas Excel para autónomos: libro de ingresos y gastos con 303 y 130, factura, presupuesto, margen, control de horas y hucha de impuestos.",
  alternates: { canonical: TEMPLATES_PATH },
};

export default function TemplatesIndex() {
  return (
    <div className="mx-auto max-w-5xl px-4 pb-20 pt-8">
      <p className="text-base font-bold text-brand-600">Descargas gratis</p>
      <h1 className="mt-3 font-display text-4xl font-bold text-brand-950 sm:text-5xl leading-[1.1]"><Title3D text="Plantillas Excel gratis para autónomos" /></h1>
      <p className="mt-4 max-w-2xl text-lg text-slate-600">
        Listas para usar en Excel, Google Sheets, Numbers o LibreOffice. Con las fórmulas ya hechas: tú rellenas las celdas amarillas y
        el resto se calcula solo. Sin registro.
      </p>
      <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {TEMPLATES.map((t) => (
          <li key={t.slug} className="flex flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-lg">
            <span aria-hidden="true" className={`grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br ${t.color} text-2xl text-white shadow`}>{t.emoji}</span>
            <h2 className="mt-4 font-display text-lg font-bold text-slate-900">
              <Link href={`${TEMPLATES_PATH}/${t.slug}`} className="hover:underline">{t.name}</Link>
            </h2>
            <p className="mt-2 flex-1 text-sm text-slate-600">{t.lead}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={templateFileUrl(t)} download data-track={`Plantilla descargada (${t.name})`} className="rounded-xl bg-brand-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-brand-700">
                ⬇ Descargar
              </a>
              <Link href={`${TEMPLATES_PATH}/${t.slug}`} className="rounded-xl px-3.5 py-2 text-sm font-semibold text-brand-700 ring-1 ring-brand-200 hover:bg-brand-50">
                Ver detalles
              </Link>
            </div>
          </li>
        ))}
      </ul>
      <section className="mt-14 rounded-3xl border border-slate-200 bg-slate-50 p-6 sm:p-8">
        <h2 className="font-display text-2xl font-bold text-slate-900">¿Y si no tuvieras que rellenar nada?</h2>
        <p className="mt-3 text-slate-700">
          Con Masquedf haces las facturas desde el móvil, los gastos se apuntan con una foto del ticket y los modelos 303 y 130 se
          calculan solos.
        </p>
        <Link href="/registro" data-track="Plantillas → registro" className="mt-4 inline-block rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700">
          Pruébalo gratis
        </Link>
      </section>
    </div>
  );
}
