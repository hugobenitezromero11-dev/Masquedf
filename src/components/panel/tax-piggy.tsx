import Link from "next/link";
import { formatCents } from "@/lib/money";
import { formatDate } from "@/lib/time";
import { quarterLabel, type TaxPiggy } from "@/lib/tools/fiscal";

function Row({ label, cents, hint }: { label: string; cents: number; hint: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-1.5 text-sm">
      <span className="text-slate-700">
        {label} <span className="text-xs text-slate-500">({hint})</span>
      </span>
      <span className="font-semibold tabular-nums text-slate-900">{formatCents(cents)}</span>
    </div>
  );
}

function PiggyCard({ p, current }: { p: TaxPiggy; current: boolean }) {
  return (
    <div className={`rounded-xl p-4 ${current ? "bg-amber-50 ring-1 ring-amber-200" : "bg-slate-50"}`}>
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {current ? "Trimestre en curso" : "Por presentar"} · {quarterLabel(p.quarter)}
      </p>
      <p className="mt-1 font-display text-3xl font-bold tabular-nums text-slate-900">{formatCents(p.total_cents)}</p>
      <p className="text-xs text-slate-600">
        Plazo hasta el <strong>{formatDate(p.deadline)}</strong>
      </p>
      <div className="mt-3 divide-y divide-slate-200/70 border-t border-slate-200/70">
        <Row label="IVA" cents={p.iva_cents} hint="modelo 303" />
        {p.igic_cents > 0 && <Row label="IGIC" cents={p.igic_cents} hint="modelo 420" />}
        <Row label="IRPF" cents={p.irpf_cents} hint="modelo 130" />
      </div>
      {p.facturado_cents > 0 && (
        <p className="mt-3 rounded-lg bg-white px-3 py-2 text-sm text-slate-700">
          De cada <strong>100 €</strong> que cobras, aparta <strong>{p.por_cada_100} €</strong>.
        </p>
      )}
    </div>
  );
}

/** Tarjeta «Hucha de impuestos» del panel: lo que conviene apartar para Hacienda. */
export function TaxPiggyCard({ current, previous }: { current: TaxPiggy; previous: TaxPiggy | null }) {
  return (
    <section aria-labelledby="hucha-impuestos" className="mx-auto mt-6 max-w-6xl rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="hucha-impuestos" className="font-display text-lg font-bold text-slate-900">
          🐷 Hucha de impuestos
        </h2>
        <Link href="/panel/facturas#gestoria" className="text-sm font-semibold text-brand-700 hover:underline">
          Ver 303 y 130 →
        </Link>
      </div>
      <p className="mt-1 text-sm text-slate-600">
        Lo que te tocará pagar a Hacienda con lo que llevas facturado y gastado. Guárdalo aparte y no tendrás sustos.
      </p>
      <div className={`mt-4 grid gap-4 ${previous ? "md:grid-cols-2" : ""}`}>
        {previous && <PiggyCard p={previous} current={false} />}
        <PiggyCard p={current} current />
      </div>
      <p className="mt-3 text-xs text-slate-500">
        Cálculo orientativo con tus facturas y gastos registrados en Masquedf. Confírmalo con tu gestoría antes de presentar.
      </p>
    </section>
  );
}
