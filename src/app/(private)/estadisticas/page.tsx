import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/guards";
import { getPlanPrice } from "@/lib/billing/price";
import { appUrl } from "@/lib/env";
import { getStats, isAdminEmail } from "@/lib/analytics/store";
import { iaCostUsd, iaSummary } from "@/lib/ia/server";
import type { Count } from "@/lib/analytics/events";
import { Card, cx } from "@/components/ui";

export const metadata: Metadata = { title: "Estadísticas", robots: { index: false, follow: false } };

const PERIODS = [7, 30, 90] as const;
const nf = new Intl.NumberFormat("es-ES");
const pct = (a: number, b: number) => (b > 0 ? `${new Intl.NumberFormat("es-ES", { maximumFractionDigits: 1 }).format((a / b) * 100)} %` : "—");

const REF_LABEL: Record<string, string> = {
  directo: "Directo (sin enlace de otra web)",
  google: "Google",
  tiktok: "TikTok",
  instagram: "Instagram",
  facebook: "Facebook",
  youtube: "YouTube",
  x: "X (Twitter)",
  whatsapp: "WhatsApp",
  telegram: "Telegram",
  linkedin: "LinkedIn",
  bing: "Bing",
  duckduckgo: "DuckDuckGo",
  reddit: "Reddit",
};
const DEVICE_LABEL: Record<string, string> = { movil: "📱 Móvil", tablet: "📲 Tableta", escritorio: "💻 Ordenador" };
const PAGE_LABEL: Record<string, string> = { "/": "Portada", "/registro": "Crear cuenta", "/login": "Entrar" };

function Kpi({ label, value, hint, tone = "brand" }: { label: string; value: string; hint?: string; tone?: "brand" | "emerald" | "amber" | "sky" | "fuchsia" | "slate" }) {
  const tones = {
    brand: "from-brand-50 text-brand-700",
    emerald: "from-emerald-50 text-emerald-700",
    amber: "from-amber-50 text-amber-700",
    sky: "from-sky-50 text-sky-700",
    fuchsia: "from-fuchsia-50 text-fuchsia-700",
    slate: "from-slate-50 text-slate-700",
  };
  return (
    <li className={cx("rounded-2xl border border-slate-200/80 bg-gradient-to-br to-white p-5 shadow-sm", tones[tone])}>
      <p className="text-sm font-medium text-slate-600">{label}</p>
      <p className="mt-1 font-display text-3xl font-bold tracking-tight text-slate-900 tabular-nums">{value}</p>
      {hint && <p className="mt-1 text-xs font-semibold">{hint}</p>}
    </li>
  );
}

function Bars({ title, items, label, empty, color = "bg-brand-500" }: { title: string; items: Count[]; label?: (k: string) => string; empty: string; color?: string }) {
  const max = Math.max(1, ...items.map((i) => i.n));
  return (
    <Card>
      <h2 className="font-display text-lg font-bold text-slate-900">{title}</h2>
      {items.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">{empty}</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {items.map((i) => (
            <li key={i.clave}>
              <div className="flex justify-between gap-3 text-sm">
                <span className="min-w-0 truncate font-medium text-slate-700">{label ? label(i.clave) : i.clave}</span>
                <span className="shrink-0 font-semibold tabular-nums text-slate-900">{nf.format(i.n)}</span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
                <div className={cx("h-full rounded-full", color)} style={{ width: `${Math.max(3, (i.n / max) * 100)}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export default async function EstadisticasPage({ searchParams }: PageProps<"/estadisticas">) {
  const user = await requireUser("/estadisticas");
  if (!isAdminEmail(user.email)) notFound();

  const sp = await searchParams;
  const d = Number(sp.d);
  const dias = (PERIODS as readonly number[]).includes(d) ? d : 30;
  const [s, price, ia] = await Promise.all([getStats(dias), getPlanPrice(), iaSummary(dias)]);
  const iaCost = iaCostUsd(ia) * 0.95; // dólares → euros aprox.

  const clicsEmpezar = s.empezar;
  const ingresos = price ? (s.suscripciones.activas * price.amount) / 100 : null;
  const eur = (n: number) => new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(n);
  const maxDay = Math.max(1, ...s.porDia.map((x) => x.visitas));
  const dayLabel = (iso: string) => new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`)).replace(".", "");
  const site = appUrl().replace(/^https?:\/\//, "");

  const funnel = [
    { label: "Personas que visitan", n: s.personas },
    { label: "Pulsan «Empezar»", n: clicsEmpezar },
    { label: "Se registran", n: s.registros.enPeriodo },
    { label: "Suscriptores activos (total)", n: s.suscripciones.activas },
  ];
  const funnelMax = Math.max(1, ...funnel.map((f) => f.n));

  return (
    <main id="contenido" className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand-600">Solo para ti</p>
          <h1 className="mt-1 font-display text-4xl font-bold tracking-tight text-slate-900">Estadísticas</h1>
          <p className="mt-2 text-slate-600">Visitas a la web, de dónde vienen, registros y suscripciones.</p>
        </div>
        <nav aria-label="Periodo" className="flex gap-1 rounded-2xl bg-slate-100 p-1">
          {PERIODS.map((p) => (
            <Link
              key={p}
              href={`/estadisticas?d=${p}`}
              aria-current={p === dias ? "page" : undefined}
              className={cx("rounded-xl px-4 py-2 text-sm font-semibold", p === dias ? "bg-white text-brand-700 shadow-sm" : "text-slate-600 hover:text-slate-900")}
            >
              {p} días
            </Link>
          ))}
        </nav>
      </div>

      <ul aria-label="Indicadores" className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 [&>*]:min-w-0">
        <Kpi label={`Visitas (${dias} días)`} value={nf.format(s.visitas)} hint="Páginas vistas" tone="brand" />
        <Kpi label="Personas" value={nf.format(s.personas)} hint="Visitantes distintos cada día" tone="sky" />
        <Kpi label="Pulsan «Empezar»" value={nf.format(clicsEmpezar)} hint={`${pct(clicsEmpezar, s.personas)} de las personas`} tone="fuchsia" />
        <Kpi label="Hacen una factura gratis" value={nf.format(s.facturasGratis)} hint={`${pct(s.facturasGratis, s.personas)} de las personas · descargan el PDF`} tone="sky" />
        <Kpi
          label="Factura gratis → prueba"
          value={nf.format(s.facturasGratisPrueba ?? 0)}
          hint={`${pct(s.facturasGratisPrueba ?? 0, s.facturasGratis)} de quienes hacen una factura gratis pulsan luego «Prueba gratis»`}
          tone="fuchsia"
        />
        <Kpi label={`Registros (${dias} días)`} value={nf.format(s.registros.enPeriodo)} hint={`${nf.format(s.registros.total)} en total · ${nf.format(s.registros.confirmados)} confirmados`} tone="amber" />
        <Kpi
          label="Suscriptores activos"
          value={nf.format(s.suscripciones.activas)}
          hint={[s.suscripciones.seCancelan && `${s.suscripciones.seCancelan} se dan de baja`, s.suscripciones.impagadas && `${s.suscripciones.impagadas} con pago pendiente`].filter(Boolean).join(" · ") || "Al día"}
          tone="emerald"
        />
        <Kpi label="Ingresos al mes" value={ingresos === null ? "—" : eur(ingresos)} hint="Suscriptores activos × precio, IVA incl." tone="slate" />
        <Kpi
          label={`Asistente IA (${dias} días)`}
          value={`${nf.format(ia.mensajes)} mensajes`}
          hint={`${nf.format(ia.personas)} ${ia.personas === 1 ? "persona" : "personas"} · coste ≈ ${new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", minimumFractionDigits: iaCost < 1 ? 3 : 2 }).format(iaCost)}`}
          tone="fuchsia"
        />
      </ul>

      <Card className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold text-slate-900">Visitas por día</h2>
          <div className="flex gap-4 text-xs text-slate-500">
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-brand-300" />Visitas</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-brand-600" />Personas</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-amber-400" />Registros</span>
          </div>
        </div>
        <div className="mt-5 flex h-48 items-end gap-[3px] border-b border-slate-200" role="img" aria-label={`Visitas por día de los últimos ${dias} días`}>
          {s.porDia.map((x) => (
            <div key={x.dia} className="group relative flex h-full flex-1 items-end" title={`${dayLabel(x.dia)}: ${x.visitas} visitas, ${x.personas} personas, ${x.registros} registros`}>
              <div className="relative w-full rounded-t bg-brand-300" style={{ height: `${(x.visitas / maxDay) * 100}%` }}>
                <div className="absolute inset-x-0 bottom-0 rounded-t bg-brand-600" style={{ height: x.visitas ? `${(x.personas / x.visitas) * 100}%` : 0 }} />
              </div>
              {x.registros > 0 && <span className="absolute -top-1 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-amber-400 ring-2 ring-white" />}
            </div>
          ))}
        </div>
        <div className="mt-2 flex justify-between text-xs text-slate-500">
          <span>{dayLabel(s.porDia[0]?.dia ?? "")}</span>
          <span>Hoy</span>
        </div>
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-2 [&>*]:min-w-0">
        <Card>
          <h2 className="font-display text-lg font-bold text-slate-900">Del primer vistazo al pago</h2>
          <ol className="mt-4 space-y-3">
            {funnel.map((f, i) => (
              <li key={f.label}>
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-slate-700">{f.label}</span>
                  <span className="font-semibold tabular-nums text-slate-900">
                    {nf.format(f.n)}
                    {i > 0 && <span className="ml-2 text-xs font-medium text-slate-500">{pct(f.n, funnel[i - 1].n)}</span>}
                  </span>
                </div>
                <div className="mt-1 h-3 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-fuchsia-500" style={{ width: `${Math.max(2, (f.n / funnelMax) * 100)}%` }} />
                </div>
              </li>
            ))}
          </ol>
        </Card>
        <Bars title="De dónde vienen" items={s.origenes} label={(k) => REF_LABEL[k] ?? k} empty="Aún no hay visitas en este periodo." color="bg-sky-500" />
        <Bars title="Páginas más vistas" items={s.paginas} label={(k) => PAGE_LABEL[k] ?? k} empty="Aún no hay visitas en este periodo." />
        <Bars title="Botones pulsados (personas)" items={s.clics} empty="Nadie ha pulsado todavía los botones de la portada." color="bg-fuchsia-500" />
        <Bars title="Dispositivos" items={s.dispositivos} label={(k) => DEVICE_LABEL[k] ?? k} empty="Aún no hay visitas en este periodo." color="bg-emerald-500" />
        <Card>
          <h2 className="font-display text-lg font-bold text-slate-900">Saber qué red funciona mejor</h2>
          <p className="mt-2 text-sm text-slate-600">Usa un enlace distinto en cada sitio y aquí verás cuántas personas llegan de cada uno:</p>
          <ul className="mt-3 space-y-1.5 font-mono text-[13px] text-slate-800">
            {["tiktok", "instagram", "youtube", "whatsapp"].map((r) => (
              <li key={r} className="break-all rounded-lg bg-slate-50 px-3 py-1.5">{site}/?ref={r}</li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-slate-500">Sin cookies ni datos personales: no se guarda la IP ni nada que identifique a nadie.</p>
        </Card>
      </div>
    </main>
  );
}
