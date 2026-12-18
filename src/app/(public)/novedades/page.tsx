import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { formatPlanPrice, getPlanPrice } from "@/lib/billing/price";
import { signupsOpen } from "@/lib/env";
import { NOVEDADES } from "@/lib/novedades";
import { formatDate } from "@/lib/time";
import { envioDisponible } from "@/lib/verifactu/sender";
import { Upsell } from "@/components/free-tools/upsell";

export const metadata: Metadata = {
  title: "Novedades: VERI*FACTU, presupuestos y gestoría",
  description: `Lo último de ${BRAND.name}: facturas preparadas para VERI*FACTU, presupuestos que se aceptan con un clic, envío a la gestoría y asistente con tus datos.`,
  alternates: { canonical: "/novedades" },
};

export default async function NovedadesPage() {
  const price = await getPlanPrice();
  const listo = envioDisponible();
  return (
    <div className="mx-auto max-w-3xl px-4 pb-20 pt-10 sm:pt-14">
      <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand-600">Novedades</p>
      <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">Lo último en {BRAND.name}</h1>
      <p className="mt-4 text-lg text-slate-600">Todo lo que hemos añadido para que factures y cumplas con Hacienda sin complicarte.</p>

      <section aria-labelledby="vf" className="mt-10 rounded-3xl bg-slate-900 p-6 text-white sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-300">{listo ? "Ya disponible" : "Preparado para VERI*FACTU"}</p>
        <h2 id="vf" className="mt-2 font-display text-2xl font-bold sm:text-3xl">🛡️ {BRAND.name} y VERI*FACTU</h2>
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
          <li key={n.id} id={n.id} className="scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex gap-4">
              <span aria-hidden="true" className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-slate-50 text-2xl">{n.emoji}</span>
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
