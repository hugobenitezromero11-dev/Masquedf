import { Title3D } from "@/components/motion/title-3d";
import type { Metadata } from "next";
import Link from "next/link";
import { BRAND, whatsappUrl } from "@/lib/brand";
import { TRIAL_DAYS } from "@/lib/billing/trial";
import { Icon3D, type Tone } from "@/components/icon-3d";
import { IconBox, IconCalc, IconCamera, IconChart, IconInvoice, IconShield } from "@/components/icons";
import type { ComponentType, SVGProps } from "react";

export const metadata: Metadata = {
  title: "Para gestorías: tus clientes autónomos te mandan el trimestre ordenado",
  description: `${BRAND.name} para gestorías y asesorías: tus clientes autónomos facturan con VERI*FACTU, registran gastos con una foto y te envían en un clic las facturas, el Excel y el resumen del 303 y el 130.`,
  alternates: { canonical: "/gestorias" },
};

const FEATURES: { icon: ComponentType<SVGProps<SVGSVGElement>>; tone: Tone; t: string; d: string }[] = [
  { icon: IconBox, tone: "teal", t: "Todo el trimestre en un ZIP", d: "Facturas en PDF, Excel de ingresos y gastos y resumen del 303 y el 130. Te lo descargan o te llega por email, en un clic." },
  { icon: IconShield, tone: "emerald", t: "Facturas preparadas para VERI*FACTU", d: "Numeración correlativa, huella encadenada, QR tributario y rectificativas. Tus clientes cumplen sin que tengas que perseguirles." },
  { icon: IconCamera, tone: "pink", t: "Gastos con una foto", d: "Hacen una foto al tique y la IA rellena importe, IVA, fecha y categoría. Se acabó la caja de tiques a final de trimestre." },
  { icon: IconInvoice, tone: "indigo", t: "IVA e IRPF bien calculados", d: "Cada factura con su base, cuota de IVA y retención de IRPF al céntimo. Menos errores que corregir." },
  { icon: IconChart, tone: "sky", t: "Clientes que entienden sus números", d: "Ven sus ingresos, gastos y una estimación del IVA de cada trimestre. Llegan a tu despacho con menos sustos." },
  { icon: IconCalc, tone: "violet", t: "Calculadoras para tu web, gratis", d: "IVA, IRPF, 303, 130 o cuota de autónomos en tu propia web, con un código y sin coste." },
];

const STEPS = [
  { t: "Nos escribes", d: "Cuéntanos cuántos clientes autónomos tienes y te proponemos condiciones para ellos." },
  { t: "Se lo recomiendas", d: `Tus clientes se dan de alta y prueban ${BRAND.name} gratis ${TRIAL_DAYS} días.` },
  { t: "Recibes todo ordenado", d: "Al cerrar el trimestre te envían el paquete completo con un clic." },
];

export default function GestoriasPage() {
  const wa = whatsappUrl("Hola, tengo una gestoría y me interesa Masquedf para mis clientes");
  return (
    <div className="pb-24">
      <section className="aurora-dark">
        <div className="mx-auto max-w-4xl px-4 py-20 text-center sm:py-24">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-white/80 ring-1 ring-white/15">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-teal-300 shadow-[0_0_8px_#5eead4]" />
            Para gestorías y asesorías
          </p>
          <Title3D as="h1" tone="dark" className="mt-5 font-display text-4xl font-bold tracking-tight sm:text-6xl">
            Tus clientes autónomos te mandan{" "}
            <span className="t3d-hl">el trimestre ordenado</span>
          </Title3D>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-white/70">
            Facturas preparadas para VERI*FACTU, gastos con una foto y, al cerrar el trimestre, todo en un ZIP: PDFs, Excel y resumen del 303 y el 130. Menos tiques sueltos y menos llamadas.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              data-track="Gestorías (WhatsApp)"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 font-semibold text-slate-900 shadow-lg shadow-teal-500/20 transition-transform hover:-translate-y-0.5"
            >
              Hablemos por WhatsApp <span aria-hidden="true">→</span>
            </a>
            <Link href="/contacto" data-track="Gestorías (contacto)" className="glass inline-flex items-center rounded-xl px-6 py-3.5 font-semibold text-white hover:bg-white/15">
              Escribir un email
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="ventajas" className="mx-auto max-w-6xl px-4 pt-20">
        <Title3D id="ventajas" className="text-center font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Lo que ganas tú (y tus clientes)
        </Title3D>
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <li key={f.t} className="card-3d rounded-3xl border border-slate-200 bg-white p-6">
              <Icon3D icon={f.icon} tone={f.tone} />
              <h3 className="mt-4 font-display text-xl font-bold text-slate-900">{f.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.d}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="como" className="mx-auto max-w-6xl px-4 pt-20">
        <Title3D id="como" className="text-center font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Cómo funciona
        </Title3D>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.t} className="card-3d rounded-3xl border border-slate-200 bg-white p-6">
              <span className="grid h-11 w-11 place-items-center rounded-[14px] bg-gradient-to-br from-teal-400 to-sky-600 font-display text-lg font-bold text-white shadow-[inset_0_-3px_6px_rgba(0,0,0,.2),inset_0_2px_2px_rgba(255,255,255,.5),0_8px_18px_-6px_rgba(2,132,199,.5)]">
                {i + 1}
              </span>
              <h3 className="mt-4 font-display text-xl font-bold text-slate-900">{s.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.d}</p>
            </li>
          ))}
        </ol>
        <div className="aurora-dark mt-14 rounded-[2rem] px-6 py-12 text-center">
          <Title3D tone="dark" className="font-display text-3xl font-bold">¿Hablamos?</Title3D>
          <p className="mx-auto mt-3 max-w-xl text-white/70">Te contamos cómo encaja {BRAND.name} en tu despacho y qué condiciones podemos ofrecer a tus clientes.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <a href={wa} target="_blank" rel="noopener noreferrer" data-track="Gestorías (WhatsApp final)" className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 font-semibold text-slate-900">
              WhatsApp {BRAND.phone}
            </a>
            <Link href="/calculadoras-para-tu-web" className="glass inline-flex items-center rounded-xl px-6 py-3.5 font-semibold text-white hover:bg-white/15">
              Calculadoras para tu web
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
