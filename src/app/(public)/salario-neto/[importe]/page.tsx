import { Title3D } from "@/components/motion/title-3d";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatPlanPrice, getPlanPrice } from "@/lib/billing/price";
import { appUrl, signupsOpen } from "@/lib/env";
import { FREE_TOOLS_PATH } from "@/lib/free-tools";
import { fmtEur, fmtInt } from "@/lib/cuota-pages";
import { SALARIO_AMOUNTS, SALARIO_PATH, salarioAmount, salarioCase, salarioSlug } from "@/lib/salario-pages";
import { CUOTA_YEAR } from "@/lib/tools/autonomos";
import { JsonLd } from "@/components/free-tools/json-ld";
import { ShareButtons } from "@/components/free-tools/share-buttons";
import { Upsell } from "@/components/free-tools/upsell";

export function generateStaticParams() {
  return SALARIO_AMOUNTS.map((n) => ({ importe: salarioSlug(n) }));
}

export async function generateMetadata({ params }: PageProps<"/salario-neto/[importe]">): Promise<Metadata> {
  const n = salarioAmount((await params).importe);
  if (!n) return {};
  const s = salarioCase(n);
  const title = `${fmtInt(n)} € brutos al año, ¿cuánto es en neto? (${CUOTA_YEAR})`;
  const description = `Un sueldo de ${fmtInt(n)} € brutos son unos ${fmtEur(s.mes14, 0)} netos al mes en 14 pagas o ${fmtEur(s.mes12, 0)} en 12. Desglose de IRPF y Seguridad Social, y cuánto facturar como autónomo.`;
  const path = `${SALARIO_PATH}/${salarioSlug(n)}`;
  return { title, description, alternates: { canonical: path }, openGraph: { title, description, url: path } };
}

export default async function SalarioPage({ params }: PageProps<"/salario-neto/[importe]">) {
  const n = salarioAmount((await params).importe);
  if (!n) notFound();
  const s = salarioCase(n);
  const price = await getPlanPrice();
  const url = `${appUrl()}${SALARIO_PATH}/${salarioSlug(n)}`;
  const i = SALARIO_AMOUNTS.indexOf(n);
  const near = SALARIO_AMOUNTS.slice(Math.max(0, i - 6), i + 7).filter((x) => x !== n);

  const faqs = [
    {
      q: `¿Cuánto es ${fmtInt(n)} € brutos al año en neto al mes?`,
      a: `Unos ${fmtEur(s.mes14, 0)} al mes si cobras en 14 pagas (12 nóminas y 2 pagas extra) o ${fmtEur(s.mes12, 0)} al mes con las extras prorrateadas en 12 pagas. En total, unos ${fmtEur(s.n.neto, 0)} netos al año.`,
    },
    {
      q: `¿Cuánto IRPF se paga con ${fmtInt(n)} € brutos?`,
      a: `Unos ${fmtEur(s.n.irpf, 0)} al año, un ${fmtInt(Math.round(s.tipoIrpf * 10) / 10)} % de tu bruto, con la escala general media, sin hijos ni deducciones. A eso se suman ${fmtEur(s.n.ss, 0)} de Seguridad Social.`,
    },
    {
      q: `¿Cuánto le cuesta a la empresa un sueldo de ${fmtInt(n)} €?`,
      a: `Alrededor de ${fmtEur(s.n.costeEmpresa, 0)} al año: tu bruto más su parte de Seguridad Social (unos ${fmtEur(s.n.ssEmpresa, 0)}).`,
    },
    {
      q: `¿Cuánto tendría que facturar como autónomo para ganar lo mismo?`,
      a: `Unos ${fmtEur(s.igual.ingresos, 0)} al año sin IVA (${fmtEur(s.facturarMes, 0)} al mes en 11 meses, contando un mes de vacaciones sin facturar y un 10 % de gastos). Es un ${fmtInt(Math.round(s.extraPct))} % más que tu bruto.`,
    },
  ];

  const rows: [string, string, string?][] = [
    ["Sueldo bruto", fmtEur(s.n.bruto, 0)],
    ["− Seguridad Social (6,5 %)", `−${fmtEur(s.n.ss, 0)}`, "text-rose-600"],
    [`− IRPF (${fmtInt(Math.round(s.tipoIrpf * 10) / 10)} %)`, `−${fmtEur(s.n.irpf, 0)}`, "text-rose-600"],
    ["= Neto al año", fmtEur(s.n.neto, 0), "text-emerald-700 font-bold"],
  ];

  return (
    <div className="mx-auto max-w-3xl px-4 pb-20 pt-8">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />
      <nav aria-label="Migas de pan" className="text-sm text-slate-500">
        <Link href={SALARIO_PATH} className="hover:text-brand-700 hover:underline">
          Salario neto
        </Link>{" "}
        › {fmtInt(n)} € brutos
      </nav>
      <h1 className="mt-3 font-display text-3xl font-bold text-brand-950 sm:text-5xl leading-[1.1]"><Title3D text={`${fmtInt(n)} € brutos al año: ¿cuánto es en neto?`} /></h1>
      <p className="mt-4 text-lg text-slate-600">Tu nómina después de la Seguridad Social y el IRPF, con las cifras de {CUOTA_YEAR}, y lo que tendrías que facturar si fueras autónomo.</p>

      <section aria-label="Resultado" className="aurora-dark mt-8 rounded-[1.75rem] p-6 sm:p-8">
        <p className="text-base font-semibold text-white/60">Neto al mes en 14 pagas</p>
        <p className="mt-2 font-display text-5xl font-bold tracking-tight sm:text-6xl">
          {fmtEur(s.mes14, 0)} <span className="text-2xl font-semibold text-white/60">/mes</span>
        </p>
        <dl className="mt-6 grid gap-3 sm:grid-cols-3">
          {[
            ["En 12 pagas", `${fmtEur(s.mes12, 0)}/mes`],
            ["Neto al año", fmtEur(s.n.neto, 0)],
            ["Coste para la empresa", fmtEur(s.n.costeEmpresa, 0)],
          ].map(([k, v]) => (
            <div key={k} className="glass rounded-2xl p-4">
              <dt className="text-xs font-semibold uppercase tracking-wider text-white/50">{k}</dt>
              <dd className="mt-1 font-display text-xl font-bold">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-2xl font-bold text-slate-900">Del bruto al neto</h2>
        <dl className="mt-4 divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
          {rows.map(([k, v, c]) => (
            <div key={k} className="flex justify-between px-4 py-3">
              <dt className="text-slate-700">{k}</dt>
              <dd className={`tabular-nums font-semibold ${c ?? "text-slate-900"}`}>{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 text-xs text-slate-500">
          Contrato indefinido, sin hijos ni deducciones autonómicas, con la reducción por rendimientos del trabajo y la escala general media de IRPF. Orientativo.
        </p>
      </section>

      <section className="mt-10 rounded-3xl border border-brand-100 bg-gradient-to-br from-brand-50 to-white p-6">
        <h2 className="font-display text-2xl font-bold text-slate-900">¿Y si fueras autónomo?</h2>
        <p className="mt-3 text-slate-700">
          Para quedarte los mismos {fmtEur(s.n.neto, 0)} netos tendrías que facturar unos <strong>{fmtEur(s.igual.ingresos, 0)} al año</strong> sin IVA, es decir,{" "}
          <strong>{fmtEur(s.facturarMes, 0)} al mes</strong> durante 11 meses: un {fmtInt(Math.round(s.extraPct))} % más que tu bruto. Si facturaras solo {fmtEur(s.n.bruto, 0)}, te quedarían{" "}
          {fmtEur(s.mismoBruto.neto, 0)}.
        </p>
        <Link href={`${FREE_TOOLS_PATH}/autonomo-o-asalariado`} className="mt-4 inline-flex rounded-xl bg-brand-600 px-5 py-3 font-semibold text-white shadow-[0_4px_0_0_#3730a3] hover:bg-brand-700">
          Compáralo con tus cifras →
        </Link>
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
        <ShareButtons url={url} title={`${fmtInt(n)} € brutos al año en neto`} />
      </div>
      <div className="mt-10">
        <Upsell open={signupsOpen()} priceLabel={price ? formatPlanPrice(price) : "Consultar"} from={`salario-${n}`} />
      </div>

      <nav aria-label="Otros sueldos" className="mt-12">
        <h2 className="font-display text-lg font-bold text-slate-900">Otros sueldos</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {near.map((x) => (
            <li key={x}>
              <Link href={`${SALARIO_PATH}/${salarioSlug(x)}`} className="inline-flex rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-brand-300 hover:text-brand-800">
                {fmtInt(x)} € brutos
              </Link>
            </li>
          ))}
          <li>
            <Link href={SALARIO_PATH} className="inline-flex rounded-full bg-brand-600 px-3 py-1.5 text-sm font-semibold text-white">Ver la tabla completa</Link>
          </li>
        </ul>
      </nav>
    </div>
  );
}
