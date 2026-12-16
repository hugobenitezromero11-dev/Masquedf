import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { getPlanPrice } from "@/lib/billing/price";
import { TRIAL_DAYS } from "@/lib/billing/trial";
import { COMPARISON_CHECKED, COMPARISON_PATH, RIVALS, VAT, withVat } from "@/lib/comparison";
import { appUrl, signupsOpen } from "@/lib/env";
import { JsonLd } from "@/components/free-tools/json-ld";
import { Upsell } from "@/components/free-tools/upsell";

const TITLE = `${BRAND.name} frente a Holded y Quipu: comparativa de precios (2026)`;
const DESCRIPTION = `¿Buscas una alternativa barata a Holded o Quipu? ${BRAND.name} cuesta 4,99 € al mes con IVA incluido. Comparamos precio, prueba gratis y qué incluye cada uno, y te decimos cuándo te conviene cada programa.`;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: COMPARISON_PATH },
  openGraph: { title: TITLE, description: DESCRIPTION, url: COMPARISON_PATH, type: "article" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

const eur = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" });
const money = (cents: number) => eur.format(cents / 100);
const monthFmt = new Intl.DateTimeFormat("es-ES", { month: "long", year: "numeric", timeZone: "UTC" });

const INCLUDED = [
  "Facturas y presupuestos con tu logo, IVA y retención calculados y numeración automática",
  "Ingresos y gastos por categoría, con balance mensual y gráficos",
  "Calculadoras de los modelos 303 y 130, cuota de autónomos y sueldo neto",
  "Asistente con IA para emails, respuestas a clientes, traducciones y resúmenes",
  "Tareas, hábitos, notas y citas con recordatorios",
  "Conversor de archivos, voz a texto, códigos QR y más utilidades",
];

const PICK_US = [
  "Eres autónomo y quieres algo sencillo para hacer tus facturas y presupuestos.",
  "Tienes gestoría (o presentas tú los impuestos) y solo necesitas tener tus facturas y gastos ordenados.",
  "Quieres pagar lo mínimo, sin permanencia y con el IVA ya incluido en el precio.",
  "Te viene bien tener en el mismo sitio el asistente con IA, las tareas, las notas y las utilidades del día a día.",
];

const PICK_THEM = [
  "Necesitas contabilidad completa (libro diario, balances, cuentas anuales), por ejemplo, porque tienes una sociedad.",
  "Quieres conectar tu banco y conciliar los movimientos automáticamente.",
  "Quieres presentar los impuestos directamente desde el programa o contratar su gestoría.",
  "Gestionas stock, varios almacenes, un equipo con permisos o un volumen alto de facturas.",
];

export default async function ComparisonPage() {
  const price = await getPlanPrice();
  // El precio de Stripe ya incluye el IVA.
  const ourMonthly = price?.interval === "month" && price.amount > 0 ? price.amount : BRAND.fallbackPriceCents;
  const ours = { name: BRAND.name, monthlyCents: ourMonthly, yearCents: ourMonthly * 12 };
  const rivals = RIVALS.map((r) => {
    const monthlyCents = withVat(r.monthlyExVatCents);
    return { ...r, monthlyCents, yearCents: monthlyCents * 12 };
  });
  const bars = [{ ...ours, us: true }, ...rivals.map((r) => ({ ...r, us: false }))];
  const max = Math.max(...bars.map((b) => b.yearCents));
  const minSaving = Math.min(...rivals.map((r) => r.yearCents)) - ours.yearCents;
  const checked = monthFmt.format(new Date(`${COMPARISON_CHECKED}T00:00:00Z`));
  const url = `${appUrl()}${COMPARISON_PATH}`;
  const vatPct = Math.round(VAT * 100);

  const faqs = [
    {
      q: `¿${BRAND.name} es una alternativa a Holded o Quipu?`,
      a: `Para muchos autónomos, sí: haces facturas y presupuestos, llevas tus ingresos y gastos y calculas los modelos 303 y 130 por ${money(ours.monthlyCents)} al mes con IVA incluido. Si necesitas contabilidad completa, conexión con el banco o presentar impuestos desde el programa, Holded o Quipu encajan mejor.`,
    },
    {
      q: `¿Cuánto cuesta ${BRAND.name}?`,
      a: `${money(ours.monthlyCents)} al mes, IVA incluido, con ${TRIAL_DAYS} días de prueba gratis la primera vez y sin permanencia. Además, si invitas a 3 amigos, tienes un 50 % de descuento para siempre.`,
    },
    {
      q: "¿Los precios de Holded y Quipu incluyen IVA?",
      a: `No: los publican sin IVA. En esta comparativa les sumamos el ${vatPct} % para compararlos con el de ${BRAND.name}, que ya lo incluye.`,
    },
    {
      q: `¿${BRAND.name} presenta los impuestos por mí?`,
      a: "No. Calcula los modelos 303 y 130 con tus datos para que los presentes tú o tu gestoría en la sede de la Agencia Tributaria.",
    },
    {
      q: `¿Puedo pasarme a ${BRAND.name} si ya uso otro programa?`,
      a: "Sí. Descarga antes en PDF las facturas que emitiste con tu programa actual y guárdalas: tienes que conservarlas al menos 4 años. Después, continúa la numeración de tus facturas en Masquedf.",
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 pb-20 pt-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            { "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Inicio", item: appUrl() },
                { "@type": "ListItem", position: 2, name: "Comparativa con Holded y Quipu", item: url },
              ],
            },
          ],
        }}
      />
      <nav aria-label="Migas de pan" className="text-sm text-slate-500">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li><Link href="/" className="hover:text-slate-900">Inicio</Link></li>
          <li aria-hidden="true">›</li>
          <li aria-current="page">Comparativa</li>
        </ol>
      </nav>

      <header className="mt-6 max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-wider text-brand-600">Comparativa · precios de {checked}</p>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">{BRAND.name} frente a Holded y Quipu</h1>
        <p className="mt-4 text-lg leading-relaxed text-slate-600">
          Si estás buscando programa para hacer tus facturas y llevar tus cuentas de autónomo, compara antes de pagar.{" "}
          <strong className="text-slate-900">{BRAND.name} cuesta {money(ours.monthlyCents)} al mes, con el IVA incluido</strong>. Holded y Quipu son programas
          más completos, pensados para la contabilidad entera, y su plan más barato cuesta varias veces más.
        </p>
      </header>

      <section aria-labelledby="precio-anual" className="mt-10 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h2 id="precio-anual" className="font-display text-2xl font-bold text-slate-900">Lo que pagas en un año, con IVA</h2>
        <p className="mt-1 text-sm text-slate-500">Plan mensual de entrada de cada programa, sin promociones temporales.</p>
        <ul className="mt-6 space-y-4">
          {bars.map((b) => (
            <li key={b.name} className="grid grid-cols-[6.5rem_1fr] items-center gap-3 sm:grid-cols-[8rem_1fr]">
              <span className={`text-sm ${b.us ? "font-bold text-slate-900" : "font-medium text-slate-700"}`}>{b.name}</span>
              <span className="flex items-center gap-3" title={`${b.name}: ${money(b.yearCents)} al año`}>
                <span
                  aria-hidden="true"
                  className={`h-8 rounded-r ${b.us ? "bg-brand-600" : "bg-slate-300"}`}
                  style={{ width: `${Math.max(4, (b.yearCents / max) * 78)}%` }}
                />
                <span className="whitespace-nowrap text-sm font-semibold tabular-nums text-slate-900">{money(b.yearCents)}</span>
              </span>
            </li>
          ))}
        </ul>
        {minSaving > 0 && (
          <p className="mt-6 rounded-2xl bg-emerald-50 px-4 py-3 font-semibold text-emerald-800 ring-1 ring-emerald-100">
            Con {BRAND.name} ahorras al menos {money(minSaving)} al año frente al plan más barato de Holded o Quipu.
          </p>
        )}
      </section>

      <section aria-labelledby="vistazo" className="mt-12">
        <h2 id="vistazo" className="font-display text-2xl font-bold text-slate-900">De un vistazo</h2>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full min-w-[38rem] text-left text-sm">
            <caption className="sr-only">Comparativa de precios de {BRAND.name}, Holded y Quipu</caption>
            <thead className="bg-slate-50 text-slate-900">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold"><span className="sr-only">Concepto</span></th>
                <th scope="col" className="bg-brand-50 px-4 py-3 font-bold text-brand-800">{BRAND.name}</th>
                {rivals.map((r) => <th key={r.name} scope="col" className="px-4 py-3 font-semibold">{r.name}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr>
                <th scope="row" className="px-4 py-3 font-medium text-slate-900">Precio al mes, sin IVA</th>
                <td className="bg-brand-50/50 px-4 py-3 tabular-nums">{money(Math.round(ours.monthlyCents / (1 + VAT)))}</td>
                {rivals.map((r) => <td key={r.name} className="px-4 py-3 tabular-nums">desde {money(r.monthlyExVatCents)}</td>)}
              </tr>
              <tr>
                <th scope="row" className="px-4 py-3 font-medium text-slate-900">Precio al mes, con IVA ({vatPct} %)</th>
                <td className="bg-brand-50/50 px-4 py-3 font-semibold tabular-nums text-slate-900">{money(ours.monthlyCents)}</td>
                {rivals.map((r) => <td key={r.name} className="px-4 py-3 tabular-nums">desde {money(r.monthlyCents)}</td>)}
              </tr>
              <tr>
                <th scope="row" className="px-4 py-3 font-medium text-slate-900">Al año, con IVA</th>
                <td className="bg-brand-50/50 px-4 py-3 font-semibold tabular-nums text-slate-900">{money(ours.yearCents)}</td>
                {rivals.map((r) => <td key={r.name} className="px-4 py-3 tabular-nums">desde {money(r.yearCents)}</td>)}
              </tr>
              <tr>
                <th scope="row" className="px-4 py-3 font-medium text-slate-900">Prueba gratis</th>
                <td className="bg-brand-50/50 px-4 py-3">{TRIAL_DAYS} días</td>
                {rivals.map((r) => <td key={r.name} className="px-4 py-3">{r.trialDays} días</td>)}
              </tr>
              <tr>
                <th scope="row" className="px-4 py-3 align-top font-medium text-slate-900">Pensado para</th>
                <td className="bg-brand-50/50 px-4 py-3 align-top">Autónomos y pequeños negocios que quieren facturar, controlar sus cuentas y organizarse en un solo sitio.</td>
                {rivals.map((r) => <td key={r.name} className="px-4 py-3 align-top">{r.focus}</td>)}
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="incluye" className="mt-12">
        <h2 id="incluye" className="font-display text-2xl font-bold text-slate-900">Qué incluye {BRAND.name} por {money(ours.monthlyCents)} al mes</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {INCLUDED.map((t) => (
            <li key={t} className="flex gap-2.5 rounded-2xl border border-slate-200 bg-white p-4 leading-relaxed text-slate-700">
              <span aria-hidden="true" className="font-bold text-emerald-600">✓</span>
              <span>{t}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-slate-600">Un solo plan, con todo incluido. Funciona en el navegador del móvil y del ordenador, sin instalar nada.</p>
      </section>

      <section aria-labelledby="cual" className="mt-12">
        <h2 id="cual" className="font-display text-2xl font-bold text-slate-900">¿Cuál te conviene?</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl bg-gradient-to-br from-brand-50 to-fuchsia-50 p-5 ring-1 ring-brand-100">
            <h3 className="font-semibold text-slate-900">Elige {BRAND.name} si…</h3>
            <ul className="mt-3 space-y-2 text-slate-700">
              {PICK_US.map((t) => (
                <li key={t} className="flex gap-2.5 leading-relaxed">
                  <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="font-semibold text-slate-900">Elige Holded o Quipu si…</h3>
            <ul className="mt-3 space-y-2 text-slate-700">
              {PICK_THEM.map((t) => (
                <li key={t} className="flex gap-2.5 leading-relaxed">
                  <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <div className="mt-12">
        <Upsell open={signupsOpen()} priceLabel={`${money(ours.monthlyCents)}/mes`} from="Comparativa Holded y Quipu" />
      </div>

      <section aria-labelledby="faq" className="mt-12 max-w-3xl">
        <h2 id="faq" className="font-display text-2xl font-bold text-slate-900">Preguntas frecuentes</h2>
        <div className="mt-4 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
          {faqs.map((f) => (
            <details key={f.q} className="group px-5 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-slate-900">
                <h3>{f.q}</h3>
                <span aria-hidden="true" className="text-xl text-slate-400 transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-2 leading-relaxed text-slate-600">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <p className="mt-10 max-w-3xl text-xs leading-relaxed text-slate-500">
        Precios de los planes mensuales de entrada publicados en las webs de Holded y Quipu, consultados en {checked}, sin promociones temporales ni
        descuentos por pago anual. Pueden cambiar: compruébalos en sus webs antes de decidir. Holded y Quipu son marcas de sus respectivos titulares;{" "}
        {BRAND.name} no tiene relación con ellas.
      </p>
    </div>
  );
}
