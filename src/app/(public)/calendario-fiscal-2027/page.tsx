import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { formatPlanPrice, getPlanPrice } from "@/lib/billing/price";
import { appUrl, signupsOpen } from "@/lib/env";
import { TAX_CALENDAR_FAQS, TAX_CALENDAR_PATH, TAX_DEADLINES, longDate, monthShort, realDate } from "@/lib/tax-calendar";
import { JsonLd } from "@/components/free-tools/json-ld";
import { Upsell } from "@/components/free-tools/upsell";
import { Rise3D, Tilt3D } from "@/components/motion/three-d";
import { NextDeadline, type NextItem } from "@/components/tax-calendar/next-deadline";

const TITLE = "Calendario fiscal del autónomo 2027: todos los plazos de Hacienda";
const DESCRIPTION =
  "Fechas de 2027 para autónomos: el 303, 130 y 390 del 4T de 2026 hasta el 1 de febrero (el 30 de enero es sábado), los trimestres de abril, julio y octubre, el 347 y la Renta. Con calculadoras y para añadir a tu calendario.";
const UPDATED = "2026-12-20";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: TAX_CALENDAR_PATH },
  openGraph: { title: TITLE, description: DESCRIPTION, url: TAX_CALENDAR_PATH, type: "article" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

const TONES: Record<string, string> = {
  violet: "from-violet-500 to-fuchsia-500 shadow-fuchsia-500/30",
  indigo: "from-indigo-500 to-violet-500 shadow-indigo-500/30",
  emerald: "from-emerald-500 to-teal-500 shadow-emerald-500/30",
  amber: "from-amber-400 to-orange-500 shadow-orange-500/30",
  rose: "from-rose-500 to-pink-500 shadow-rose-500/30",
  sky: "from-sky-500 to-cyan-500 shadow-sky-500/30",
};

export default async function TaxCalendarPage() {
  const price = await getPlanPrice();
  const priceLabel = price ? formatPlanPrice(price) : "Consultar";
  const open = signupsOpen();
  const base = appUrl();
  const items: NextItem[] = TAX_DEADLINES.map((d) => ({
    title: d.title,
    date: realDate(d),
    label: longDate(realDate(d)),
    models: d.models.map((m) => m.code).join(", "),
    approx: d.approx,
  }));
  // Valor inicial (fecha de publicación); el navegador lo recalcula con la fecha de hoy.
  const initialIndex = Math.max(0, items.findIndex((i) => i.date >= UPDATED));
  const initialDays = Math.round((Date.parse(`${items[initialIndex].date}T12:00:00Z`) - Date.parse(`${UPDATED}T12:00:00Z`)) / 86_400_000);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-8 sm:pt-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Article",
              headline: TITLE,
              description: DESCRIPTION,
              url: `${base}${TAX_CALENDAR_PATH}`,
              inLanguage: "es-ES",
              datePublished: UPDATED,
              dateModified: UPDATED,
              author: { "@type": "Organization", name: BRAND.name, url: base },
              publisher: { "@type": "Organization", name: BRAND.name, url: base },
            },
            {
              "@type": "FAQPage",
              mainEntity: TAX_CALENDAR_FAQS.map((q) => ({ "@type": "Question", name: q.q, acceptedAnswer: { "@type": "Answer", text: q.a } })),
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: BRAND.name, item: base },
                { "@type": "ListItem", position: 2, name: "Guías", item: `${base}/guias` },
                { "@type": "ListItem", position: 3, name: "Calendario fiscal 2027", item: `${base}${TAX_CALENDAR_PATH}` },
              ],
            },
          ],
        }}
      />

      <nav aria-label="Migas de pan" className="text-sm text-slate-500">
        <Link href="/" className="hover:text-slate-900">Inicio</Link> <span aria-hidden="true">/</span>{" "}
        <Link href="/guias" className="hover:text-slate-900">Guías</Link> <span aria-hidden="true">/</span>{" "}
        <span className="text-slate-700">Calendario fiscal 2027</span>
      </nav>

      <div className="mt-6 grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-sm font-bold text-amber-800 ring-1 ring-amber-200">
            <span aria-hidden="true">📅</span> Actualizado el 20 de diciembre de 2026
          </p>
          <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            Calendario fiscal del autónomo{" "}
            <span className="bg-gradient-to-r from-brand-600 to-fuchsia-600 bg-clip-text text-transparent">2027</span>
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-slate-600">
            Todos los plazos de Hacienda que te tocan como autónomo en 2027, en orden y con lo que tienes que presentar en cada uno. Si un plazo termina
            en fin de semana, pasa al lunes: ya lo tenemos en cuenta en las fechas.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href="/calendario-fiscal-2027.ics"
              download
              data-track="Descargar calendario fiscal 2027"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-fuchsia-600 px-6 py-3.5 font-semibold text-white shadow-lg shadow-fuchsia-500/25 transition-transform hover:-translate-y-0.5"
            >
              <span aria-hidden="true">🗓️</span> Añadir a mi calendario
            </a>
            <Link
              href="/herramientas-gratis/calculadora-modelo-303"
              className="rounded-xl border border-slate-200 bg-white px-5 py-3.5 font-semibold text-slate-800 shadow-sm transition-transform hover:-translate-y-0.5"
            >
              Calcular mi 303 gratis →
            </Link>
          </div>
          <p className="mt-3 text-sm text-slate-500">Funciona con Google Calendar, el calendario del iPhone y Outlook, con aviso 5 días antes.</p>
        </div>
        <NextDeadline items={items} initial={{ index: initialIndex, days: initialDays }} />
      </div>

      <Rise3D className="mt-14 rounded-3xl border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 p-6 sm:p-7">
        <p className="font-display text-lg font-bold text-amber-900">⚠️ Ojo en enero: el 30 de enero de 2027 es sábado</p>
        <p className="mt-2 text-amber-900/80">
          El 303, el 130 y el 390 del cuarto trimestre de 2026 se pueden presentar <strong>hasta el lunes 1 de febrero de 2027</strong>. Si domicilias el
          pago, el plazo termina unos días antes. Las retenciones (111 y 115) siguen terminando el miércoles 20 de enero.
        </p>
      </Rise3D>

      <section aria-labelledby="plazos" className="mt-16">
        <h2 id="plazos" className="font-display text-3xl font-bold tracking-tight text-slate-900">Todos los plazos de 2027</h2>
        <ol className="mt-8 space-y-5">
          {TAX_DEADLINES.map((d, i) => {
            const day = realDate(d);
            const moved = day !== d.nominal;
            return (
              <Rise3D as="li" key={d.id} delay={Math.min(i, 4) * 0.05} className="flex gap-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <Tilt3D className="shrink-0">
                  <div className={`grid h-20 w-20 place-items-center rounded-2xl bg-gradient-to-br text-white shadow-lg sm:h-24 sm:w-24 ${TONES[d.tone]}`}>
                    <div className="text-center leading-none">
                      <div className="text-xs font-bold tracking-widest opacity-90">{monthShort(day)}</div>
                      <div className="mt-1 font-display text-3xl font-black sm:text-4xl">{Number(day.slice(8, 10))}</div>
                      <div className="mt-1 text-[10px] font-semibold opacity-80">{day.slice(0, 4)}</div>
                    </div>
                  </div>
                </Tilt3D>
                <div className="min-w-0">
                  <h3 className="font-display text-lg font-bold text-slate-900 sm:text-xl">{d.title}</h3>
                  <p className="mt-1 text-sm font-semibold text-brand-700">
                    Hasta el {longDate(day)}
                    {d.approx ? " (fecha habitual, pendiente de confirmar)" : ""}
                    {moved ? " · pasa al lunes porque el último día cae en fin de semana" : ""}
                  </p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {d.models.map((m) => (
                      <li key={m.code}>
                        {m.href ? (
                          <Link href={m.href} className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700 ring-1 ring-slate-200 transition-colors hover:bg-brand-50 hover:text-brand-800">
                            <strong>{m.code}</strong> {m.name}
                          </Link>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700 ring-1 ring-slate-200">
                            <strong>{m.code}</strong> {m.name}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-slate-600">{d.who}</p>
                </div>
              </Rise3D>
            );
          })}
        </ol>
        <p className="mt-6 text-sm text-slate-500">
          Fechas de la Agencia Tributaria para el régimen general. En Canarias, el IGIC (modelos 420 y 425) tiene los mismos plazos. Confirma siempre en la
          sede electrónica de la AEAT; si tienes dudas, pregunta a tu gestoría.
        </p>
      </section>

      <section aria-labelledby="sin-sustos" className="mt-20 grid gap-5 sm:grid-cols-3">
        <h2 id="sin-sustos" className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:col-span-3">Llega a cada plazo sin sustos</h2>
        {[
          { e: "🐷", t: "Sabes cuánto apartar", d: "La hucha de impuestos de tu panel calcula el IVA y el IRPF del trimestre con tus facturas y gastos.", href: "/funciones/hucha-de-impuestos" },
          { e: "🔔", t: "Te avisamos antes", d: `${BRAND.name} te manda un recordatorio por email unos días antes de cada plazo trimestral.`, href: "/funciones" },
          { e: "📦", t: "Tu gestoría lo tiene todo", d: "Facturas, Excel y resumen del 303 y el 130 en un ZIP, con un clic.", href: "/gestorias" },
        ].map((c, i) => (
          <Rise3D key={c.t} delay={i * 0.08} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <span aria-hidden="true" className="text-4xl">{c.e}</span>
            <h3 className="mt-3 font-display text-lg font-bold text-slate-900">{c.t}</h3>
            <p className="mt-2 text-slate-600">{c.d}</p>
            <Link href={c.href} className="mt-3 inline-block text-sm font-semibold text-brand-700 hover:underline">Ver cómo →</Link>
          </Rise3D>
        ))}
      </section>

      <section aria-labelledby="faq" className="mt-20 max-w-3xl">
        <h2 id="faq" className="font-display text-3xl font-bold tracking-tight text-slate-900">Preguntas frecuentes</h2>
        <div className="mt-6 divide-y divide-slate-200 rounded-3xl border border-slate-200 bg-white">
          {TAX_CALENDAR_FAQS.map((q) => (
            <details key={q.q} className="group p-5 sm:p-6">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-slate-900">
                {q.q}
                <span aria-hidden="true" className="text-slate-400 transition-transform group-open:rotate-45">＋</span>
              </summary>
              <p className="mt-3 text-slate-600">{q.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-6 text-sm text-slate-600">
          Más guías:{" "}
          <Link href="/guias/modelo-303-paso-a-paso" className="font-semibold text-brand-700 hover:underline">modelo 303 paso a paso</Link>,{" "}
          <Link href="/guias/modelo-130-paso-a-paso" className="font-semibold text-brand-700 hover:underline">modelo 130</Link>,{" "}
          <Link href="/guias/modelo-390-resumen-anual-iva" className="font-semibold text-brand-700 hover:underline">modelo 390</Link> y{" "}
          <Link href="/guias/presentar-303-fuera-de-plazo" className="font-semibold text-brand-700 hover:underline">qué pasa si se te pasa el plazo</Link>.
        </p>
      </section>

      <div className="mt-16">
        <Upsell open={open} priceLabel={priceLabel} from="calendario-fiscal-2027" />
      </div>
    </div>
  );
}
