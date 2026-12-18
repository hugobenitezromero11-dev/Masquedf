import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { appUrl } from "@/lib/env";
import { EMBED_PATH, EMBEDDABLE, FREE_TOOLS_PATH, freeTool } from "@/lib/free-tools";
import { EmbedCode } from "@/components/free-tools/embed-code";
import { Icon3D } from "@/components/icon-3d";
import { IconCalc, IconCheck, IconSparkles } from "@/components/icons";

export const metadata: Metadata = {
  title: "Calculadoras gratis para tu web: IVA, IRPF, cuota de autónomos",
  description: `Inserta gratis en tu web, blog o gestoría las calculadoras de ${BRAND.name}: IVA, factura con IRPF, modelo 303 y 130, cuota de autónomos y más. Sin registro, con un código.`,
  alternates: { canonical: "/calculadoras-para-tu-web" },
};

const WHY = [
  { icon: IconSparkles, tone: "fuchsia" as const, t: "Gratis y sin registro", d: "Copias el código, lo pegas y listo. Sin cuentas, sin anuncios y sin límites de uso." },
  { icon: IconCheck, tone: "emerald" as const, t: "Siempre al día", d: "Tipos de IVA, retenciones y tramos de cuota se actualizan solos en tu web cuando cambian." },
  { icon: IconCalc, tone: "indigo" as const, t: "Más tiempo en tu web", d: "Tus visitas calculan sin irse a otra página. Ideal para blogs, gestorías y asesorías." },
];

export default function EmbedLandingPage() {
  const base = appUrl();
  const tools = Object.entries(EMBEDDABLE)
    .map(([slug, height]) => ({ tool: freeTool(slug)!, height: height! }))
    .filter((x) => x.tool);
  const demo = tools.find((x) => x.tool.slug === "calculadora-iva") ?? tools[0];

  return (
    <div className="pb-24">
      <section className="aurora-dark">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-white/80 ring-1 ring-white/15">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-emerald-300 shadow-[0_0_8px_#6ee7b7]" />
              Para webs, blogs y gestorías
            </p>
            <h1 className="mt-5 font-display text-4xl font-bold tracking-tight sm:text-6xl">
              Calculadoras gratis{" "}
              <span className="bg-gradient-to-r from-amber-200 via-fuchsia-300 to-sky-300 bg-clip-text text-transparent">para tu web</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-white/70">
              IVA, factura con IRPF, modelos 303 y 130, cuota de autónomos y más. Insértalas en tu web con un código: gratis, sin registro y siempre actualizadas.
            </p>
            <a href="#calculadoras" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 font-semibold text-slate-900 shadow-lg shadow-fuchsia-500/20 transition-transform hover:-translate-y-0.5">
              Elegir calculadora <span aria-hidden="true">↓</span>
            </a>
          </div>
          <div className="glass rounded-[1.75rem] p-2">
            <iframe
              src={`${EMBED_PATH}/${demo.tool.slug}`}
              title={`${demo.tool.name} · vista previa`}
              height={demo.height}
              loading="lazy"
              className="block w-full rounded-[1.4rem] bg-white"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-16">
        <ul className="grid gap-5 md:grid-cols-3">
          {WHY.map((w) => (
            <li key={w.t} className="rounded-3xl border border-slate-200 bg-white/80 p-6 shadow-sm">
              <Icon3D icon={w.icon} tone={w.tone} />
              <h2 className="mt-4 font-display text-xl font-bold text-slate-900">{w.t}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{w.d}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="calculadoras" aria-labelledby="lista" className="mx-auto max-w-6xl scroll-mt-24 px-4 pt-16">
        <h2 id="lista" className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Elige y copia el código
        </h2>
        <p className="mt-2 text-slate-600">Pégalo en tu web. En WordPress, usa el bloque «HTML personalizado».</p>
        <ul className="mt-8 grid gap-4 md:grid-cols-2">
          {tools.map(({ tool, height }) => (
            <li key={tool.slug}>
              <p className="mb-2 flex items-center justify-between gap-3 px-1">
                <span className="font-display text-lg font-bold text-slate-900">
                  <span aria-hidden="true">{tool.emoji}</span> {tool.name}
                </span>
                <Link href={`${FREE_TOOLS_PATH}/${tool.slug}`} className="shrink-0 text-sm font-semibold text-brand-700 hover:underline">
                  Probarla →
                </Link>
              </p>
              <EmbedCode src={`${base}${EMBED_PATH}/${tool.slug}`} title={`${tool.name} · ${BRAND.name}`} height={height} compact />
            </li>
          ))}
        </ul>
        <p className="mt-10 rounded-2xl border border-slate-200 bg-white/80 p-5 text-sm text-slate-600">
          ¿Tienes una gestoría o una asesoría? Mira también{" "}
          <Link href="/gestorias" className="font-semibold text-brand-700 hover:underline">
            {BRAND.name} para gestorías
          </Link>
          : tus clientes te mandan todo el trimestre ordenado en un clic.
        </p>
      </section>
    </div>
  );
}
