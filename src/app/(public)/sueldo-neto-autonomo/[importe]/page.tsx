import { Title3D } from "@/components/motion/title-3d";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatPlanPrice, getPlanPrice } from "@/lib/billing/price";
import { appUrl, signupsOpen } from "@/lib/env";
import { FREE_TOOLS_PATH } from "@/lib/free-tools";
import { CUOTA_PATH, cuotaSlug, fmtEur, fmtInt, CUOTA_AMOUNTS } from "@/lib/cuota-pages";
import { GASTOS_PCT, SUELDO_AMOUNTS, SUELDO_PATH, sueldoAmount, sueldoCase, sueldoSlug } from "@/lib/sueldo-pages";
import { CUOTA_YEAR } from "@/lib/tools/autonomos";
import { JsonLd } from "@/components/free-tools/json-ld";
import { ShareButtons } from "@/components/free-tools/share-buttons";
import { Upsell } from "@/components/free-tools/upsell";

export function generateStaticParams() {
  return SUELDO_AMOUNTS.map((n) => ({ importe: sueldoSlug(n) }));
}

export async function generateMetadata({ params }: PageProps<"/sueldo-neto-autonomo/[importe]">): Promise<Metadata> {
  const n = sueldoAmount((await params).importe);
  if (!n) return {};
  const s = sueldoCase(n, 10);
  const title = `Sueldo neto de un autónomo que factura ${fmtInt(n)} € al mes (${CUOTA_YEAR})`;
  const description = `Si facturas ${fmtInt(n)} € al mes como autónomo, con un 10 % de gastos te quedan unos ${fmtEur(s.netoMensual, 0)} limpios al mes tras la cuota y el IRPF. Desglose y comparativa con más o menos gastos.`;
  const path = `${SUELDO_PATH}/${sueldoSlug(n)}`;
  return { title, description, alternates: { canonical: path }, openGraph: { title, description, url: path } };
}

export default async function SueldoAmountPage({ params }: PageProps<"/sueldo-neto-autonomo/[importe]">) {
  const n = sueldoAmount((await params).importe);
  if (!n) notFound();
  const main = sueldoCase(n, 10);
  const rows = GASTOS_PCT.map((p) => sueldoCase(n, p));
  const price = await getPlanPrice();
  const url = `${appUrl()}${SUELDO_PATH}/${sueldoSlug(n)}`;
  const nearestCuota = [...CUOTA_AMOUNTS].reduce((a, b) => (Math.abs(b - (main.rendimiento + main.cuotaAnual) / 1200) < Math.abs(a - (main.rendimiento + main.cuotaAnual) / 1200) ? b : a));

  const faqs = [
    {
      q: `¿Cuánto le queda a un autónomo que factura ${fmtInt(n)} € al mes?`,
      a: `Con un 10 % de gastos, unos ${fmtEur(main.netoMensual, 0)} al mes (${fmtEur(main.netoAnual, 0)} al año), después de pagar ${fmtEur(main.cuota)} al mes de cuota de autónomos y unos ${fmtEur(main.irpf, 0)} de IRPF al año. Sin gastos serían ${fmtEur(rows[0].netoMensual, 0)} y con un 30 %, ${fmtEur(rows[3].netoMensual, 0)}.`,
    },
    {
      q: "¿Los 1.000 € facturados incluyen el IVA?".replace("1.000", fmtInt(n)),
      a: "No. Hablamos de lo que facturas sin IVA (la base imponible). El IVA que cobras no es tuyo: lo ingresas a Hacienda cada trimestre con el modelo 303, restando el IVA de tus gastos.",
    },
    {
      q: "¿Y la retención del 15 % de mis facturas?",
      a: "La retención de IRPF que te aplican tus clientes no es un impuesto extra: es un adelanto del IRPF anual. En la Renta se resta de lo que te toca pagar, por eso aquí ya está incluida en el IRPF estimado.",
    },
  ];

  return (
    <div className="mx-auto max-w-3xl px-4 pb-20 pt-8">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />
      <nav aria-label="Migas de pan" className="text-sm text-slate-500">
        <Link href={SUELDO_PATH} className="hover:text-brand-700 hover:underline">
          Sueldo neto de autónomo
        </Link>{" "}
        › Factura {fmtInt(n)} €
      </nav>
      <Title3D as="h1" className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-5xl">
        Sueldo neto de un autónomo que factura {fmtInt(n)} € al mes
      </Title3D>
      <p className="mt-4 text-lg text-slate-600">
        Lo que te queda limpio cada mes después de gastos, cuota de autónomos e IRPF, con las cifras de {CUOTA_YEAR}. Facturación sin IVA.
      </p>

      <section aria-label="Resultado" className="aurora-dark mt-8 rounded-[1.75rem] p-6 sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-white/60">Te queda limpio (con un 10 % de gastos)</p>
        <p className="mt-2 font-display text-5xl font-bold tracking-tight sm:text-6xl">
          {fmtEur(main.netoMensual, 0)} <span className="text-2xl font-semibold text-white/60">/mes</span>
        </p>
        <dl className="mt-6 grid gap-3 sm:grid-cols-3">
          {[
            ["Gastos", `${fmtEur(main.gastos / 12, 0)}/mes`],
            ["Cuota de autónomos", `${fmtEur(main.cuota, 0)}/mes`],
            ["IRPF estimado", `${fmtEur(main.irpf / 12, 0)}/mes`],
          ].map(([k, v]) => (
            <div key={k} className="glass rounded-2xl p-4">
              <dt className="text-xs font-semibold uppercase tracking-wider text-white/50">{k}</dt>
              <dd className="mt-1 font-display text-xl font-bold">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-2xl font-bold text-slate-900">Según tus gastos</h2>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-2.5">Gastos</th>
                <th className="px-4 py-2.5 text-right">Cuota/mes</th>
                <th className="px-4 py-2.5 text-right">IRPF/año</th>
                <th className="px-4 py-2.5 text-right">Neto/mes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r) => (
                <tr key={r.gastosPct} className={r.gastosPct === 10 ? "bg-brand-50 font-semibold" : undefined}>
                  <td className="px-4 py-2.5">
                    {r.gastosPct} % ({fmtEur(r.gastos / 12, 0)}/mes)
                  </td>
                  <td className="px-4 py-2.5 text-right tabular-nums">{fmtEur(r.cuota)}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums">{fmtEur(r.irpf, 0)}</td>
                  <td className="px-4 py-2.5 text-right font-semibold tabular-nums text-emerald-700">{fmtEur(r.netoMensual, 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-slate-500">
          Estimación orientativa (estimación directa simplificada): IRPF con la escala general, el mínimo personal y un 5 % de gastos de difícil justificación, sin deducciones
          autonómicas ni familiares. Cuota mínima según tu tramo de rendimientos.
        </p>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-2xl font-bold text-slate-900">Cómo se calcula</h2>
        <ol className="mt-4 space-y-3 text-slate-700">
          <li>
            <strong>1. Facturación anual sin IVA:</strong> {fmtInt(n)} € × 12 = <strong>{fmtEur(main.ingresos, 0)}</strong>.
          </li>
          <li>
            <strong>2. Menos gastos (10 %):</strong> {fmtEur(main.gastos, 0)} y la cuota de autónomos ({fmtEur(main.cuotaAnual, 0)} al año, tramo {main.tramo}). Queda un rendimiento de{" "}
            <strong>{fmtEur(main.rendimiento, 0)}</strong>.
          </li>
          <li>
            <strong>3. IRPF:</strong> sobre ese rendimiento, menos el 5 % de gastos de difícil justificación y el mínimo personal, unos <strong>{fmtEur(main.irpf, 0)}</strong> al año (
            {fmtInt(Math.round(main.tipoEfectivo * 10) / 10)} % efectivo).
          </li>
          <li>
            <strong>4. Neto:</strong> {fmtEur(main.netoAnual, 0)} al año, unos <strong>{fmtEur(main.netoMensual, 0)} al mes</strong>.
          </li>
        </ol>
        <p className="mt-5 text-slate-700">
          ¿Quieres hacerlo con tus cifras exactas? Usa la{" "}
          <Link href={`${FREE_TOOLS_PATH}/calculadora-sueldo-neto-autonomo`} className="font-semibold text-brand-700 hover:underline">
            calculadora de sueldo neto de autónomo
          </Link>{" "}
          o mira la{" "}
          <Link href={`${CUOTA_PATH}/${cuotaSlug(nearestCuota)}`} className="font-semibold text-brand-700 hover:underline">
            cuota de autónomos si ganas {fmtInt(nearestCuota)} €
          </Link>
          .
        </p>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-2xl font-bold text-slate-900">Preguntas frecuentes</h2>
        <div className="mt-4 space-y-3">
          {faqs.map((f) => (
            <details key={f.q} className="rounded-2xl border border-slate-200 bg-white p-5">
              <summary className="cursor-pointer list-none font-semibold text-slate-900">{f.q}</summary>
              <p className="mt-2 text-slate-600">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <div className="mt-10">
        <ShareButtons url={url} title={`Sueldo neto de un autónomo que factura ${fmtInt(n)} € al mes`} />
      </div>
      <div className="mt-10">
        <Upsell open={signupsOpen()} priceLabel={price ? formatPlanPrice(price) : "Consultar"} from={`sueldo-${n}`} />
      </div>

      <nav aria-label="Otras cantidades" className="mt-12">
        <h2 className="font-display text-lg font-bold text-slate-900">Sueldo neto según lo que facturas</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {SUELDO_AMOUNTS.filter((x) => x !== n).map((x) => (
            <li key={x}>
              <Link href={`${SUELDO_PATH}/${sueldoSlug(x)}`} className="inline-flex rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-brand-300 hover:text-brand-800">
                {fmtInt(x)} €
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
