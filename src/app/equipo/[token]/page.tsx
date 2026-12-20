import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm, SelectField, TextAreaField, TextField } from "@/components/forms";
import { InlineAction } from "@/components/inline-action";
import { CountUp, Rise3D, Tilt3D } from "@/components/motion/three-d";
import { SubmitButton } from "@/components/submit-button";
import { BRAND } from "@/lib/brand";
import { OPEN_STAGES, STAGES, nextStage, type Lead } from "@/lib/crm/core";
import { formatQty, isLow, num, type Product } from "@/lib/inventory/core";
import { formatCents } from "@/lib/money";
import { formatMinutes, type Project, type TimeEntry } from "@/lib/projects/core";
import { ROLES } from "@/lib/team/core";
import { findTeamAccess, touchTeamAccess } from "@/lib/team/shared";
import { formatDate, todayISO } from "@/lib/time";
import type { Transaction } from "@/lib/tools/finance";
import { filingDeadline, inQuarter, parseQuarter, previousQuarter, quarterFigures, quarterLabel, quarterOf, type Quarter } from "@/lib/tools/fiscal";
import type { InvoiceRow } from "@/lib/tools/invoice";
import { issuerOf } from "@/lib/tools/invoice-defaults";
import { teamAddLead, teamAddTime, teamAdvanceLead, teamMoveStock } from "./actions";

export const metadata: Metadata = {
  title: "Acceso de equipo",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

const qKey = (qt: Quarter) => `${qt.year}-${qt.q}`;

export default async function TeamPage({ params, searchParams }: PageProps<"/equipo/[token]">) {
  const { token } = await params;
  const found = await findTeamAccess(token);
  if (!found) notFound();
  const { access, repo } = found;
  await touchTeamAccess(access, repo);

  const invoices = await repo.list<InvoiceRow>("invoices", { orderBy: "issue_date", ascending: false });
  const owner = issuerOf(invoices[0]?.issuer);
  const who = owner.trade_name || owner.name || "tu cliente";

  return (
    <main id="contenido" className="flex-1 bg-gradient-to-b from-slate-50 to-white px-4 py-8 sm:py-12">
      <div className="mx-auto max-w-5xl space-y-8">
        <Tilt3D className="rounded-3xl bg-gradient-to-br from-brand-600 via-violet-600 to-fuchsia-600 p-6 text-white shadow-2xl shadow-fuchsia-500/25 sm:p-8">
          <p className="text-sm font-semibold text-white/80">{ROLES[access.role].label}</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight sm:text-4xl">Hola, {access.name}</h1>
          <p className="mt-2 max-w-2xl text-white/90">
            {access.role === "gestoria"
              ? `Aquí tienes las facturas, gastos e impuestos de ${who}, siempre al día. Solo lectura.`
              : `Apunta tus horas, añade contactos y registra el stock de ${who}.`}
          </p>
          <p className="mt-4 text-xs text-white/70">Enlace privado: no lo compartas. Si ya no debes tener acceso, dejará de funcionar.</p>
        </Tilt3D>

        {access.role === "gestoria" ? (
          <GestoriaView invoices={invoices} txs={await repo.list<Transaction>("transactions")} token={token} t={(await searchParams).t} />
        ) : (
          <EmployeeView
            token={token}
            projects={(await repo.list<Project>("projects")).filter((p) => p.status === "activo")}
            entries={(await repo.list<TimeEntry>("time_entries", { orderBy: "created_at", ascending: false, limit: 200 })).filter((e) => e.author === access.name).slice(0, 10)}
            leads={await repo.list<Lead>("crm_leads", { orderBy: "updated_at", ascending: false })}
            products={await repo.list<Product>("products", { orderBy: "name" })}
          />
        )}

        <p className="text-center text-xs text-slate-400">
          Hecho con <Link href="/" className="font-semibold text-slate-500 hover:text-slate-700">{BRAND.name}</Link>, facturas y gestión para autónomos.
        </p>
      </div>
    </main>
  );
}

function GestoriaView({ invoices, txs, token, t }: { invoices: InvoiceRow[]; txs: Transaction[]; token: string; t: string | string[] | undefined }) {
  const today = todayISO();
  const current = quarterOf(today);
  const options: Quarter[] = [current, previousQuarter(current), previousQuarter(previousQuarter(current)), previousQuarter(previousQuarter(previousQuarter(current)))];
  const qt = parseQuarter(typeof t === "string" ? t : "") ?? (today <= filingDeadline(previousQuarter(current)) ? previousQuarter(current) : current);
  const f = quarterFigures(invoices, txs, qt);
  const docs = invoices.filter((d) => d.kind === "factura" && inQuarter(d.issue_date, qt));
  const gastos = txs.filter((x) => x.kind === "gasto" && inQuarter(x.date, qt)).sort((a, b) => b.date.localeCompare(a.date));

  const stats = [
    { label: "Facturado (base)", value: f.base_cents, tone: "bg-white ring-slate-200 text-slate-900" },
    { label: "IVA a ingresar (303)", value: f.m303.resultado_cents, tone: "bg-amber-50 ring-amber-100 text-amber-900" },
    { label: "Pago fraccionado (130)", value: f.m130.resultado_cents, tone: "bg-violet-50 ring-violet-100 text-violet-900" },
    { label: "Gastos", value: f.gastos_finanzas_cents, tone: "bg-rose-50 ring-rose-100 text-rose-900" },
  ];

  return (
    <>
      <nav aria-label="Trimestre" className="flex flex-wrap items-center gap-2">
        {options.map((o) => (
          <Link
            key={qKey(o)}
            href={`/equipo/${token}?t=${qKey(o)}`}
            aria-current={qKey(o) === qKey(qt) ? "page" : undefined}
            className={qKey(o) === qKey(qt) ? "rounded-full bg-slate-900 px-4 py-1.5 text-sm font-semibold text-white" : "rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"}
          >
            {quarterLabel(o)}
          </Link>
        ))}
        <a href={`/equipo/${token}/zip?t=${qKey(qt)}`} className="ml-auto inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-fuchsia-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-fuchsia-500/25 transition-transform hover:-translate-y-0.5">
          ⬇️ Descargar ZIP del {quarterLabel(qt)}
        </a>
      </nav>

      <dl className="grid gap-3 sm:grid-cols-4">
        {stats.map((s, i) => (
          <Rise3D key={s.label} delay={i * 0.06} className={`rounded-2xl p-4 ring-1 ${s.tone}`}>
            <dt className="text-xs opacity-80">{s.label}</dt>
            <dd className="font-display text-2xl font-bold"><CountUp value={s.value} format="eur" /></dd>
          </Rise3D>
        ))}
      </dl>
      <p className="-mt-4 text-xs text-slate-500">Plazo de presentación del {quarterLabel(qt)}: hasta el {formatDate(filingDeadline(qt))}. Cifras orientativas calculadas con los datos de la app.</p>

      <section>
        <h2 className="mb-3 font-display text-xl font-bold text-slate-900">Facturas emitidas ({docs.length})</h2>
        {docs.length === 0 ? (
          <p className="rounded-2xl bg-white p-5 text-sm text-slate-500 ring-1 ring-slate-200">No hay facturas en este trimestre.</p>
        ) : (
          <div className="overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs text-slate-500">
                <tr><th className="p-3">Número</th><th className="p-3">Fecha</th><th className="p-3">Cliente</th><th className="p-3 text-right">Base</th><th className="p-3 text-right">IVA</th><th className="p-3 text-right">IRPF</th><th className="p-3 text-right">Total</th><th className="p-3">Estado</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {docs.map((d) => (
                  <tr key={d.id} className={d.status === "anulada" ? "text-slate-400 line-through" : ""}>
                    <td className="p-3 font-medium">{d.number}</td>
                    <td className="p-3">{formatDate(d.issue_date)}</td>
                    <td className="p-3">{d.client?.name || "—"}</td>
                    <td className="p-3 text-right tabular-nums">{formatCents(d.subtotal_cents)}</td>
                    <td className="p-3 text-right tabular-nums">{formatCents(d.vat_cents)}</td>
                    <td className="p-3 text-right tabular-nums">{d.irpf_cents ? formatCents(-d.irpf_cents) : "—"}</td>
                    <td className="p-3 text-right font-semibold tabular-nums">{formatCents(d.total_cents)}</td>
                    <td className="p-3 capitalize">{d.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 font-display text-xl font-bold text-slate-900">Gastos ({gastos.length})</h2>
        {gastos.length === 0 ? (
          <p className="rounded-2xl bg-white p-5 text-sm text-slate-500 ring-1 ring-slate-200">No hay gastos apuntados en este trimestre.</p>
        ) : (
          <div className="overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs text-slate-500">
                <tr><th className="p-3">Fecha</th><th className="p-3">Concepto</th><th className="p-3">Categoría</th><th className="p-3 text-right">IVA</th><th className="p-3 text-right">Importe</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {gastos.map((g) => (
                  <tr key={g.id}>
                    <td className="p-3">{formatDate(g.date)}</td>
                    <td className="p-3">{g.description || "—"}</td>
                    <td className="p-3">{g.category}</td>
                    <td className="p-3 text-right">{g.vat_rate ? `${g.vat_rate} %` : "—"}</td>
                    <td className="p-3 text-right font-semibold tabular-nums">{formatCents(g.amount_cents)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}

function EmployeeView({ token, projects, entries, leads, products }: { token: string; projects: Project[]; entries: TimeEntry[]; leads: Lead[]; products: Product[] }) {
  const open = leads.filter((l) => (OPEN_STAGES as readonly string[]).includes(l.stage)).slice(0, 30);
  const stageLabel = (s: string) => STAGES.find((x) => x.id === s)?.label ?? s;
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Rise3D className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
        <h2 className="font-display text-xl font-bold text-slate-900">⏱️ Apuntar horas</h2>
        {projects.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">Todavía no hay proyectos activos.</p>
        ) : (
          <ActionForm action={teamAddTime} className="mt-4 grid gap-3 sm:grid-cols-2">
            <input type="hidden" name="token" value={token} />
            <SelectField name="project_id" label="Proyecto" className="sm:col-span-2" options={projects.map((p) => ({ value: p.id, label: p.name }))} />
            <TextField name="day" label="Día" type="date" defaultValue={todayISO()} max={todayISO()} required />
            <TextField name="duration" label="Horas" placeholder="1,5 o 1:30" required />
            <TextField name="description" label="Qué has hecho (opcional)" className="sm:col-span-2" maxLength={300} />
            <div className="sm:col-span-2"><SubmitButton pendingText="Apuntando…">Apuntar horas</SubmitButton></div>
          </ActionForm>
        )}
        {entries.length > 0 && (
          <ul className="mt-5 space-y-1.5 border-t border-slate-100 pt-4 text-sm">
            <li className="text-xs font-semibold uppercase tracking-wide text-slate-400">Tus últimas horas</li>
            {entries.map((e) => (
              <li key={e.id} className="flex justify-between gap-3 text-slate-700">
                <span className="truncate">{formatDate(e.day)} · {projects.find((p) => p.id === e.project_id)?.name ?? "Proyecto"}{e.description ? ` · ${e.description}` : ""}</span>
                <span className="shrink-0 font-semibold tabular-nums">{formatMinutes(e.minutes)}</span>
              </li>
            ))}
          </ul>
        )}
      </Rise3D>

      <Rise3D delay={0.08} className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
        <h2 className="font-display text-xl font-bold text-slate-900">🤝 Nuevo contacto</h2>
        <ActionForm action={teamAddLead} className="mt-4 grid gap-3 sm:grid-cols-2">
          <input type="hidden" name="token" value={token} />
          <TextField name="name" label="Nombre" maxLength={160} required />
          <TextField name="company" label="Empresa (opcional)" maxLength={160} />
          <TextField name="email" label="Email" type="email" maxLength={254} />
          <TextField name="phone" label="Teléfono" type="tel" maxLength={40} />
          <TextField name="next_date" label="Próximo seguimiento" type="date" />
          <TextAreaField name="notes" label="Notas" rows={2} className="sm:col-span-2" maxLength={1800} />
          <div className="sm:col-span-2"><SubmitButton pendingText="Añadiendo…">Añadir contacto</SubmitButton></div>
        </ActionForm>
        {open.length > 0 && (
          <ul className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-sm">
            <li className="text-xs font-semibold uppercase tracking-wide text-slate-400">Contactos abiertos</li>
            {open.map((l) => {
              const next = nextStage(l.stage);
              return (
                <li key={l.id} className="flex items-center justify-between gap-3">
                  <span className="min-w-0 truncate"><strong className="text-slate-900">{l.name}</strong>{l.company ? ` · ${l.company}` : ""} <span className="text-xs text-slate-500">({stageLabel(l.stage)})</span></span>
                  {next && (
                    <InlineAction action={teamAdvanceLead} fields={{ token, id: l.id }} label={`Pasar ${l.name} a ${stageLabel(next)}`} variant="ghost" className="shrink-0 px-2 py-1 text-xs">
                      → {stageLabel(next)}
                    </InlineAction>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Rise3D>

      <Rise3D delay={0.12} className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6 lg:col-span-2">
        <h2 className="font-display text-xl font-bold text-slate-900">📦 Stock</h2>
        {products.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">Todavía no hay productos.</p>
        ) : (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {products.map((p) => (
              <li key={p.id} className={`rounded-2xl p-4 ring-1 ${isLow(p) ? "bg-amber-50 ring-amber-200" : "bg-slate-50 ring-slate-200"}`}>
                <p className="flex justify-between gap-2 font-semibold text-slate-900">
                  <span className="truncate">{p.name}</span>
                  <span className="shrink-0 tabular-nums">{formatQty(num(p.stock))} {p.unit}</span>
                </p>
                {isLow(p) && <p className="text-xs font-semibold text-amber-800">Quedan pocas unidades</p>}
                <ActionForm action={teamMoveStock} className="mt-2 space-y-2">
                  <input type="hidden" name="token" value={token} />
                  <input type="hidden" name="id" value={p.id} />
                  <div className="grid grid-cols-3 gap-2">
                  <SelectField name="direction" label="Movimiento" srOnlyLabel options={[{ value: "salida", label: "Salida" }, { value: "entrada", label: "Entrada" }]} />
                  <TextField name="qty" label="Cantidad" srOnlyLabel placeholder="Cantidad" inputMode="decimal" required />
                  <SubmitButton pendingText="…">Guardar</SubmitButton>
                  <TextField name="reason" label="Motivo (opcional)" srOnlyLabel placeholder="Motivo (opcional)" className="col-span-3" maxLength={150} />
                  </div>
                </ActionForm>
              </li>
            ))}
          </ul>
        )}
      </Rise3D>
    </div>
  );
}
