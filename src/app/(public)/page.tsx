import { ButtonLink, Card } from "@/components/ui";
import { IconChart, IconCheck, IconInvoice, IconNote, IconTable } from "@/components/icons";
import { formatPlanPrice, getPlanPrice } from "@/lib/billing/price";
import { BRAND } from "@/lib/brand";
import { signupsOpen } from "@/lib/env";

const modules = [
  {
    icon: IconCheck,
    title: "Tareas y hábitos",
    text: "Organiza tu día con prioridades y fechas límite, marca hábitos diarios con rachas y recibe recordatorios en el navegador o en tu calendario (.ics).",
  },
  {
    icon: IconInvoice,
    title: "Facturas y presupuestos",
    text: "Crea facturas y presupuestos con IVA y retención de IRPF calculados al céntimo, numeración automática y versión lista para imprimir o guardar en PDF.",
  },
  {
    icon: IconTable,
    title: "Limpieza de datos",
    text: "Sube un CSV, una lista de contactos o un PDF: quita duplicados, normaliza emails y teléfonos, une columnas y descarga el resultado limpio en CSV o vCard.",
  },
  {
    icon: IconChart,
    title: "Gastos, ingresos e inversiones",
    text: "Registra movimientos por categoría, mira el balance mes a mes y sigue la rentabilidad de tus inversiones en un panel claro.",
  },
  {
    icon: IconNote,
    title: "Notas y citas",
    text: "Toma notas con etiquetas y búsqueda, agenda citas con recordatorio y exporta notas a Markdown o tus citas a tu calendario.",
  },
];

export default async function LandingPage() {
  const price = await getPlanPrice();
  const priceLabel = price ? formatPlanPrice(price) : "Consultar";
  const open = signupsOpen();

  return (
    <>
      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:py-24">
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-600">
            Para autónomos y pequeños negocios
          </p>
          <h1 className="mt-3 max-w-3xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Tu oficina de autónomo, en un solo sitio.
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-slate-600">
            Deja de saltar entre cinco aplicaciones. {BRAND.name} reúne tus tareas,
            facturas, datos, finanzas y notas con una única suscripción mensual.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {open ? (
              <ButtonLink href="/registro" className="px-6 py-3 text-base">
                Crear cuenta
              </ButtonLink>
            ) : (
              <span className="inline-flex items-center rounded-lg bg-brand-50 px-6 py-3 text-base font-semibold text-brand-700 ring-1 ring-brand-200">
                Muy pronto disponible
              </span>
            )}
            <ButtonLink href="#precio" variant="secondary" className="px-6 py-3 text-base">
              Ver precio
            </ButtonLink>
          </div>
        </div>
      </section>

      <section aria-labelledby="modulos" className="mx-auto max-w-6xl px-4 py-16">
        <h2 id="modulos" className="text-2xl font-bold text-slate-900">
          Cinco herramientas, una sola cuenta
        </h2>
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map(({ icon: Icon, title, text }) => (
            <li key={title}>
              <Card className="h-full">
                <Icon className="h-8 w-8 text-brand-600" />
                <h3 className="mt-3 font-semibold text-slate-900">{title}</h3>
                <p className="mt-2 text-sm text-slate-600">{text}</p>
              </Card>
            </li>
          ))}
        </ul>
      </section>

      <section id="precio" aria-labelledby="precio-titulo" className="bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 id="precio-titulo" className="text-2xl font-bold text-slate-900">
            Un único plan, sin sorpresas
          </h2>
          <Card className="mt-8 max-w-md border-brand-200 ring-1 ring-brand-100">
            <p className="text-sm font-semibold text-brand-700">Plan {BRAND.name}</p>
            <p className="mt-2 text-4xl font-extrabold text-slate-900">{priceLabel}</p>
            <p className="mt-1 text-sm text-slate-500">Suscripción mensual en euros, IVA incluido. Sin permanencia: cancela cuando quieras.</p>
            <ul className="mt-6 space-y-2 text-sm text-slate-700">
              {[
                "Las cinco herramientas completas",
                "Tus datos, privados y exportables",
                "Pago seguro con Stripe",
                "Gestiona o cancela tu suscripción en un clic",
              ].map((f) => (
                <li key={f} className="flex gap-2">
                  <IconCheck className="h-5 w-5 shrink-0 text-emerald-600" />
                  {f}
                </li>
              ))}
            </ul>
            {open ? (
              <ButtonLink href="/registro" className="mt-6 w-full">
                Empezar ahora
              </ButtonLink>
            ) : (
              <ButtonLink href="/contacto" variant="secondary" className="mt-6 w-full">
                Avísame cuando abra
              </ButtonLink>
            )}
            <p className="mt-4 text-xs text-slate-500">
              El pago se procesa de forma segura con Stripe. Consulta los{" "}
              <a href="/terminos#cancelacion" className="underline">términos de cancelación y reembolso</a>.
            </p>
          </Card>
        </div>
      </section>
    </>
  );
}
