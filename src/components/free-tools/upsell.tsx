import { Title3D } from "@/components/motion/title-3d";
import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { TRIAL_DAYS } from "@/lib/billing/trial";

const PERKS = [
  "🔔 Reclamar impagos",
  "🔁 Facturas recurrentes",
  "💳 Enlace de pago",
  "🐷 Hucha de impuestos",
  "🛡️ Preparado para VERI*FACTU",
  "✨ Asistente con IA",
  "🧾 Facturas con tu logo en PDF",
  "✍️ Presupuestos que se aceptan con un clic",
  "📦 Envío a tu gestoría",
  "📊 Gastos e ingresos",
  "✅ Tareas y hábitos",
  "🗂️ Conversor de 26 formatos",
  "🎙️ Voz a texto",
];

/** Tarjeta que invita a probar la suscripción desde una herramienta gratis. */
export function Upsell({ open, priceLabel, from }: { open: boolean; priceLabel: string; from: string }) {
  return (
    <aside className="relative isolate overflow-hidden rounded-3xl bg-brand-950 p-6 text-white sm:p-8" aria-label={`Prueba ${BRAND.name}`}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-fuchsia-500/35 blur-[90px]" />
        <div className="absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-brand-500/45 blur-[90px]" />
      </div>
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-200">{BRAND.name}</p>
      <Title3D tone="dark" className="mt-2 font-display text-2xl font-bold sm:text-3xl">Esto y más de 20 herramientas, en un solo sitio</Title3D>
      <p className="mt-2 max-w-2xl text-brand-100/85">
        Guarda tus cálculos, haz facturas preparadas para VERI*FACTU, controla tus gastos y pídele lo que quieras al asistente con IA. En el móvil y en el ordenador.
      </p>
      <ul className="mt-5 flex flex-wrap gap-2">
        {PERKS.map((p) => (
          <li key={p} className="rounded-full bg-white/10 px-3 py-1.5 text-sm font-medium ring-1 ring-white/15">
            {p}
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        {open ? (
          <Link
            href="/registro"
            data-track={`Empezar (${from})`}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 font-semibold text-brand-950 shadow-[0_10px_40px_-10px_rgba(236,72,153,0.7)] transition-transform hover:-translate-y-0.5 focus-visible:outline-white"
          >
            Probar {BRAND.name} <span aria-hidden="true">→</span>
          </Link>
        ) : (
          <Link href="/contacto" className="rounded-xl bg-white/10 px-6 py-3.5 font-semibold ring-1 ring-white/20">
            Avísame cuando abra
          </Link>
        )}
        <p className="text-sm text-brand-100/80">{TRIAL_DAYS} días gratis · Después {priceLabel} · Sin permanencia</p>
      </div>
    </aside>
  );
}
