import { Title3D } from "@/components/motion/title-3d";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatPlanPrice, getPlanPrice } from "@/lib/billing/price";
import { appUrl, signupsOpen } from "@/lib/env";
import { FREE_TOOLS_PATH } from "@/lib/free-tools";
import { fmtEur } from "@/lib/cuota-pages";
import { PROFESSIONS, PROFESSIONS_PATH, profession } from "@/lib/invoice-professions";
import { IVA_PATH, ivaFaqs, ivaTips, ivaTitle } from "@/lib/iva-pages";
import { JsonLd } from "@/components/free-tools/json-ld";
import { ShareButtons } from "@/components/free-tools/share-buttons";
import { Upsell } from "@/components/free-tools/upsell";

export function generateStaticParams() {
  return PROFESSIONS.map((p) => ({ profesion: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/iva/[profesion]">): Promise<Metadata> {
  const p = profession((await params).profesion);
  if (!p) return {};
  const title = ivaTitle(p);
  const description =
    p.vat === 0
      ? `Los ${p.plural} no cobran IVA en sus servicios sanitarios o educativos exentos. Qué poner en la factura, la mención legal y cuándo sí hay que aplicar el 21 %.`
      : `Los ${p.plural} cobran un ${p.vat} % de IVA. Ejemplo de factura con el cálculo, excepciones y cómo facturar a clientes de la UE.`;
  const path = `${IVA_PATH}/${p.slug}`;
  return { title, description, alternates: { canonical: path }, openGraph: { title, description, url: path } };
}

export default async function IvaProfessionPage({ params }: PageProps<"/iva/[profesion]">) {
  const p = profession((await params).profesion);
  if (!p) notFound();
  const tips = ivaTips(p);
  const faqs = ivaFaqs(p);
  const price = await getPlanPrice();
  const url = `${appUrl()}${IVA_PATH}/${p.slug}`;
  const base = 100000;
  const iva = Math.round((base * p.vat) / 100);

  return (
    <div className="mx-auto max-w-3xl px-4 pb-20 pt-8">
      {faqs.length > 0 && (
        <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />
      )}
      <nav aria-label="Migas de pan" className="text-sm text-slate-500">
        <Link href={IVA_PATH} className="hover:text-brand-700 hover:underline">
          IVA por profesión
        </Link>{" "}
        › {p.plural}
      </nav>
      <Title3D as="h1" className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-5xl">
        <span aria-hidden="true">{p.emoji} </span>
        {ivaTitle(p)}
      </Title3D>

      <section aria-label="Respuesta" className="aurora-dark mt-8 rounded-[1.75rem] p-6 sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-white/60">IVA habitual de los {p.plural}</p>
        <p className="mt-2 font-display text-5xl font-bold tracking-tight sm:text-6xl">{p.vat === 0 ? "Exento" : `${p.vat} %`}</p>
        <p className="mt-3 text-white/75">{p.vat === 0 ? p.notes : "Se aplica sobre la base imponible de cada factura. Mira abajo las excepciones."}</p>
        <dl className="mt-6 grid gap-3 sm:grid-cols-3">
          {[
            ["Base (ejemplo)", fmtEur(base, 0)],
            [`IVA ${p.vat} %`, fmtEur(iva, 0)],
            ["Total factura", fmtEur(base + iva, 0)],
          ].map(([k, v]) => (
            <div key={k} className="glass rounded-2xl p-4">
              <dt className="text-xs font-semibold uppercase tracking-wider text-white/50">{k}</dt>
              <dd className="mt-1 font-display text-xl font-bold">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      {tips.length > 0 && (
        <section className="mt-10">
          <h2 className="font-display text-2xl font-bold text-slate-900">Lo que tienes que saber</h2>
          <ul className="mt-4 space-y-3">
            {tips.map((t) => (
              <li key={t} className="rounded-2xl border border-slate-200 bg-white p-4 text-slate-700">
                {t}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-10 rounded-3xl border border-brand-100 bg-brand-50/60 p-6">
        <h2 className="font-display text-xl font-bold text-slate-900">Haz la factura con el IVA ya puesto</h2>
        <p className="mt-2 text-slate-700">{p.intro}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href={`${PROFESSIONS_PATH}/${p.slug}`} className="inline-flex rounded-xl bg-brand-600 px-4 py-2.5 font-semibold text-white hover:bg-brand-700">
            Modelo de factura para {p.plural} →
          </Link>
          <Link href={`${FREE_TOOLS_PATH}/calculadora-iva`} className="inline-flex rounded-xl border border-slate-200 bg-white px-4 py-2.5 font-semibold text-slate-800 hover:border-brand-300">
            Calculadora de IVA
          </Link>
        </div>
      </section>

      {faqs.length > 0 && (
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
      )}

      <p className="mt-8 text-xs text-slate-500">Información general según la Ley 37/1992 del IVA. Ante un caso dudoso, consulta con tu gestoría.</p>

      <div className="mt-10">
        <ShareButtons url={url} title={ivaTitle(p)} />
      </div>
      <div className="mt-10">
        <Upsell open={signupsOpen()} priceLabel={price ? formatPlanPrice(price) : "Consultar"} from={`iva-${p.slug}`} />
      </div>

      <nav aria-label="Otras profesiones" className="mt-12">
        <h2 className="font-display text-lg font-bold text-slate-900">IVA de otras profesiones</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {PROFESSIONS.filter((x) => x.slug !== p.slug).map((x) => (
            <li key={x.slug}>
              <Link href={`${IVA_PATH}/${x.slug}`} className="inline-flex rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-brand-300 hover:text-brand-800">
                {x.emoji} {x.plural}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
