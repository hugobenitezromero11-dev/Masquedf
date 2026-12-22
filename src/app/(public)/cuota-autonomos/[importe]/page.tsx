import { Title3D } from "@/components/motion/title-3d";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatPlanPrice, getPlanPrice } from "@/lib/billing/price";
import { appUrl, signupsOpen } from "@/lib/env";
import { FREE_TOOLS_PATH } from "@/lib/free-tools";
import { CUOTA_AMOUNTS, CUOTA_PATH, amountFromSlug, cuotaCase, cuotaSlug, fmtEur, fmtInt } from "@/lib/cuota-pages";
import { JsonLd } from "@/components/free-tools/json-ld";
import { ShareButtons } from "@/components/free-tools/share-buttons";
import { Upsell } from "@/components/free-tools/upsell";

export function generateStaticParams() {
  return CUOTA_AMOUNTS.map((n) => ({ importe: cuotaSlug(n) }));
}

export async function generateMetadata({ params }: PageProps<"/cuota-autonomos/[importe]">): Promise<Metadata> {
  const n = amountFromSlug((await params).importe);
  if (!n) return {};
  const c = cuotaCase(n);
  const title = `Cuota de autónomos ${c.year} si gano ${fmtInt(n)} € al mes: ${fmtEur(c.cuota)}`;
  const description = `Si ganas ${fmtInt(n)} € netos al mes como autónomo, en ${c.year} pagas ${fmtEur(c.cuota)} al mes de cuota (tramo ${c.tramo}). Cálculo paso a paso, IRPF estimado y lo que te queda limpio.`;
  const path = `${CUOTA_PATH}/${cuotaSlug(n)}`;
  return { title, description, alternates: { canonical: path }, openGraph: { title, description, url: path } };
}

export default async function CuotaAmountPage({ params }: PageProps<"/cuota-autonomos/[importe]">) {
  const n = amountFromSlug((await params).importe);
  if (!n) notFound();
  const c = cuotaCase(n);
  const price = await getPlanPrice();
  const url = `${appUrl()}${CUOTA_PATH}/${cuotaSlug(n)}`;
  const neighbours = CUOTA_AMOUNTS.filter((x) => x !== n);
  const idx = CUOTA_AMOUNTS.indexOf(n as (typeof CUOTA_AMOUNTS)[number]);
  const near = CUOTA_AMOUNTS.slice(Math.max(0, idx - 3), idx + 4);

  const faqs = [
    {
      q: `¿Cuánto paga un autónomo que gana ${fmtInt(n)} € al mes en ${c.year}?`,
      a: `Si tu rendimiento neto (ingresos menos gastos) es de ${fmtInt(n)} € al mes, te corresponde el tramo ${c.tramo} de la tabla ${c.tabla}, con una base mínima de ${fmtEur(c.base)}. La cuota mínima es de ${fmtEur(c.cuota)} al mes (${fmtEur(c.anual)} al año).`,
    },
    {
      q: "¿Y si acabo de darme de alta?",
      a: `Durante los primeros 12 meses puedes pagar la tarifa plana de ${fmtEur(c.tarifaPlana, 0)} al mes, ganes lo que ganes. Se puede alargar 12 meses más si tus ingresos están por debajo del salario mínimo.`,
    },
    {
      q: "¿Qué pasa si al final del año gano más o menos?",
      a: "La Seguridad Social regulariza la cuota con los datos de tu declaración de la Renta: si ganaste más, te pedirá la diferencia; si ganaste menos, te devolverá lo que pagaste de más. Puedes cambiar tu base hasta seis veces al año.",
    },
    {
      q: `¿Cuánto me queda limpio ganando ${fmtInt(n)} € al mes?`,
      a: `Restando la cuota y un IRPF estimado de ${fmtEur(c.irpfAnual, 0)} al año, te quedarían unos ${fmtEur(c.netoMensual, 0)} al mes. Es una estimación con la escala general y sin deducciones autonómicas.`,
    },
  ];

  return (
    <div className="mx-auto max-w-3xl px-4 pb-20 pt-8">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Inicio", item: appUrl() },
            { "@type": "ListItem", position: 2, name: "Cuota de autónomos", item: `${appUrl()}${CUOTA_PATH}` },
            { "@type": "ListItem", position: 3, name: `Si gano ${fmtInt(n)} €`, item: url },
          ],
        }}
      />
      <nav aria-label="Migas de pan" className="text-sm text-slate-500">
        <Link href={CUOTA_PATH} className="hover:text-brand-700 hover:underline">
          Cuota de autónomos {c.year}
        </Link>{" "}
        › Si gano {fmtInt(n)} €
      </nav>
      <Title3D as="h1" className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-5xl">
        Cuota de autónomos {c.year} si gano {fmtInt(n)} € al mes
      </Title3D>
      <p className="mt-4 text-lg text-slate-600">
        Cuánto pagas a la Seguridad Social con un rendimiento neto de {fmtInt(n)} € al mes, cómo se calcula y lo que te queda limpio después.
      </p>

      <section aria-label="Resultado" className="aurora-dark mt-8 rounded-[1.75rem] p-6 sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-white/60">Tu cuota mínima en {c.year}</p>
        <p className="mt-2 font-display text-5xl font-bold tracking-tight sm:text-6xl">
          {fmtEur(c.cuota)} <span className="text-2xl font-semibold text-white/60">/mes</span>
        </p>
        <dl className="mt-6 grid gap-3 sm:grid-cols-3">
          {[
            ["Al año", fmtEur(c.anual)],
            ["Tramo", `${c.tramo} · tabla ${c.tabla}`],
            ["Base mínima", fmtEur(c.base)],
          ].map(([k, v]) => (
            <div key={k} className="glass rounded-2xl p-4">
              <dt className="text-xs font-semibold uppercase tracking-wider text-white/50">{k}</dt>
              <dd className="mt-1 font-display text-xl font-bold">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-5 text-sm text-white/60">
          ¿Recién dado de alta? Los primeros 12 meses pagas la tarifa plana: {fmtEur(c.tarifaPlana, 0)} al mes.
        </p>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-2xl font-bold text-slate-900">Cómo se calcula, paso a paso</h2>
        <ol className="mt-4 space-y-3 text-slate-700">
          <li>
            <strong>1. Rendimiento neto:</strong> lo que ingresas menos tus gastos deducibles: <strong>{fmtInt(n)} € al mes</strong>.
          </li>
          <li>
            <strong>2. Gastos genéricos del {c.gastosGenericos} %:</strong> la Seguridad Social descuenta un {c.gastosGenericos} % automáticamente, y quedan{" "}
            <strong>{fmtEur(c.computable)}</strong> de rendimiento computable.
          </li>
          <li>
            <strong>3. Tramo:</strong> esa cifra cae en el tramo {c.tramo} de la tabla {c.tabla} (
            {c.desde > 0 ? `de ${fmtInt(c.desde)} €` : "desde 0 €"}
            {Number.isFinite(c.hasta) ? ` a ${fmtInt(c.hasta)} €` : " en adelante"}), con una base mínima de <strong>{fmtEur(c.base)}</strong>.
          </li>
          <li>
            <strong>4. Cuota:</strong> base × {fmtInt(c.rate)} % = <strong>{fmtEur(c.cuota)} al mes</strong>.
          </li>
        </ol>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-2xl font-bold text-slate-900">¿Cuánto te queda limpio?</h2>
        <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <tbody className="divide-y divide-slate-100">
              {[
                ["Rendimiento neto al año", fmtEur(n * 1200, 0)],
                ["Cuota de autónomos al año", `− ${fmtEur(c.anual, 0)}`],
                [`IRPF estimado (${fmtInt(Math.round(c.tipoIrpf * 10) / 10)} % efectivo)`, `− ${fmtEur(c.irpfAnual, 0)}`],
              ].map(([k, v]) => (
                <tr key={k}>
                  <td className="px-4 py-3 text-slate-600">{k}</td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums text-slate-900">{v}</td>
                </tr>
              ))}
              <tr className="bg-emerald-50">
                <td className="px-4 py-3 font-semibold text-emerald-900">Te queda al mes (aprox.)</td>
                <td className="px-4 py-3 text-right font-display text-lg font-bold tabular-nums text-emerald-700">{fmtEur(c.netoMensual, 0)}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-slate-500">
          Estimación orientativa: IRPF con la escala general, el mínimo personal y un 5 % de gastos de difícil justificación, sin deducciones autonómicas ni familiares.
        </p>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-2xl font-bold text-slate-900">Compara con otras cantidades</h2>
        <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-2.5">Si ganas al mes</th>
                <th className="px-4 py-2.5">Tramo</th>
                <th className="px-4 py-2.5 text-right">Cuota/mes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {near.map((x) => {
                const o = cuotaCase(x);
                const me = x === n;
                return (
                  <tr key={x} className={me ? "bg-brand-50 font-semibold" : undefined}>
                    <td className="px-4 py-2.5">
                      {me ? (
                        `${fmtInt(x)} €`
                      ) : (
                        <Link href={`${CUOTA_PATH}/${cuotaSlug(x)}`} className="text-brand-700 hover:underline">
                          {fmtInt(x)} €
                        </Link>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-slate-600">{o.tramo}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums">{fmtEur(o.cuota)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-slate-700">
          ¿Ganas otra cantidad? Calcúlala exacta con la{" "}
          <Link href={`${FREE_TOOLS_PATH}/calculadora-cuota-autonomos`} className="font-semibold text-brand-700 hover:underline">
            calculadora de la cuota de autónomos
          </Link>{" "}
          o la del{" "}
          <Link href={`${FREE_TOOLS_PATH}/calculadora-sueldo-neto-autonomo`} className="font-semibold text-brand-700 hover:underline">
            sueldo neto de autónomo
          </Link>
          .
        </p>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-2xl font-bold text-slate-900">Preguntas frecuentes</h2>
        <div className="mt-4 space-y-3">
          {faqs.map((f) => (
            <details key={f.q} className="group rounded-2xl border border-slate-200 bg-white p-5">
              <summary className="cursor-pointer list-none font-semibold text-slate-900">{f.q}</summary>
              <p className="mt-2 text-slate-600">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <div className="mt-10">
        <ShareButtons url={url} title={`Cuota de autónomos si gano ${fmtInt(n)} € al mes`} />
      </div>
      <div className="mt-10">
        <Upsell open={signupsOpen()} priceLabel={price ? formatPlanPrice(price) : "Consultar"} from={`cuota-${n}`} />
      </div>

      <nav aria-label="Otras cantidades" className="mt-12">
        <h2 className="font-display text-lg font-bold text-slate-900">Cuota de autónomos según lo que ganas</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {neighbours.map((x) => (
            <li key={x}>
              <Link href={`${CUOTA_PATH}/${cuotaSlug(x)}`} className="inline-flex rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-brand-300 hover:text-brand-800">
                {fmtInt(x)} €
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
