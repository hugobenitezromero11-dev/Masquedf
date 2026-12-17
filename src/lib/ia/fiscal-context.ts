import { formatCents } from "@/lib/money";
import { formatDate } from "@/lib/time";
import type { Transaction } from "@/lib/tools/finance";
import { countable, filingDeadline, previousQuarter, quarterFigures, quarterLabel, quarterOf, type Quarter } from "@/lib/tools/fiscal";
import type { InvoiceRow } from "@/lib/tools/invoice";

/**
 * Resumen compacto de las facturas y los gastos de una persona para que el
 * asistente responda con sus números reales («¿cuánto IVA llevo?», «¿quién me
 * debe dinero?»…). Se manda como contexto del sistema; acotado para que cueste
 * poco (unos pocos miles de tokens como mucho).
 */

const eur = formatCents;
const MAX_PENDIENTES = 25;
const MAX_CLIENTES = 10;

const sumBy = <T>(xs: T[], f: (x: T) => number) => xs.reduce((a, x) => a + f(x), 0);

export function buildFiscalContext(invoices: InvoiceRow[], txs: Transaction[], today: string): string {
  const year = Number(today.slice(0, 4));
  const current = quarterOf(today);
  const docs = countable(invoices);
  const out: string[] = [];
  const line = (s = "") => out.push(s);

  line(`Hoy es ${formatDate(today)} (${today}). Trimestre actual: ${quarterLabel(current)}.`);
  line(`Datos: facturas emitidas (sin anuladas): ${docs.length}; presupuestos: ${invoices.filter((d) => d.kind === "presupuesto").length}; movimientos en Finanzas: ${txs.length}.`);
  if (!docs.length && !txs.length) {
    line("La persona todavía no tiene facturas ni movimientos en Masquedf.");
    return out.join("\n");
  }

  // Trimestres: los del año actual hasta hoy y los cuatro del año anterior.
  line();
  line("## Por trimestre (importes en euros; 303 y 130 son estimaciones)");
  const quarters: Quarter[] = [];
  for (let qt = current; qt.year >= year - 1; qt = previousQuarter(qt)) quarters.unshift(qt);
  for (const qt of quarters) {
    const f = quarterFigures(invoices, txs, qt);
    if (!f.facturas && !f.ingresos_finanzas_cents && !f.gastos_finanzas_cents) {
      line(`- ${quarterLabel(qt)}: sin facturas ni movimientos.`);
      continue;
    }
    const igic = f.igic ? `, IGIC repercutido ${eur(f.igic.devengado_cents)}` : "";
    line(
      `- ${quarterLabel(qt)}${qt.year === current.year && qt.q === current.q ? " (en curso)" : ""}: ${f.facturas} facturas, base ${eur(f.base_cents)}, ` +
        `IVA repercutido ${eur(f.m303.devengado_cents)}, IVA soportado ${eur(f.m303.soportado_cents)}, 303 estimado ${eur(f.m303.resultado_cents)}${igic}, ` +
        `retenciones IRPF ${eur(f.retenciones_cents)}, 130 estimado ${eur(f.m130.resultado_cents)}, ` +
        `ingresos Finanzas ${eur(f.ingresos_finanzas_cents)}, gastos Finanzas ${eur(f.gastos_finanzas_cents)}. Plazo: ${formatDate(filingDeadline(qt))}.`,
    );
  }

  // Comparativa de años (también a la misma fecha, para que sea justa).
  const sameDay = `${year - 1}${today.slice(4)}`;
  const base = (from: string, to: string) => sumBy(docs.filter((d) => d.issue_date >= from && d.issue_date <= to), (d) => d.subtotal_cents);
  const gastos = (from: string, to: string) =>
    sumBy(txs.filter((t) => t.kind === "gasto" && t.date >= from && t.date <= to), (t) => t.amount_cents);
  line();
  line("## Años");
  line(`- ${year} hasta hoy: facturado (base) ${eur(base(`${year}-01-01`, today))}, gastos ${eur(gastos(`${year}-01-01`, today))}.`);
  line(`- ${year - 1} hasta el mismo día: facturado ${eur(base(`${year - 1}-01-01`, sameDay))}, gastos ${eur(gastos(`${year - 1}-01-01`, sameDay))}.`);
  line(`- ${year - 1} completo: facturado ${eur(base(`${year - 1}-01-01`, `${year - 1}-12-31`))}, gastos ${eur(gastos(`${year - 1}-01-01`, `${year - 1}-12-31`))}.`);

  // Por meses del año en curso.
  const months = Array.from({ length: Number(today.slice(5, 7)) }, (_, i) => `${year}-${String(i + 1).padStart(2, "0")}`);
  line(`- Facturado por mes en ${year}: ${months.map((m) => `${m.slice(5)}: ${eur(sumBy(docs.filter((d) => d.issue_date.startsWith(m)), (d) => d.subtotal_cents))}`).join("; ")}.`);

  // Quién debe dinero.
  const pending = docs
    .filter((d) => d.status === "pendiente")
    .sort((a, b) => (a.due_date || a.issue_date).localeCompare(b.due_date || b.issue_date));
  line();
  line(`## Facturas pendientes de cobro: ${pending.length}, total ${eur(sumBy(pending, (d) => d.total_cents))}`);
  for (const d of pending.slice(0, MAX_PENDIENTES)) {
    const overdue = d.due_date && d.due_date < today ? `VENCIDA desde ${formatDate(d.due_date)}` : d.due_date ? `vence ${formatDate(d.due_date)}` : "sin vencimiento";
    line(`- ${d.number} · ${d.client.name || "sin nombre"} · ${eur(d.total_cents)} · emitida ${formatDate(d.issue_date)} · ${overdue}`);
  }
  if (pending.length > MAX_PENDIENTES) line(`- …y ${pending.length - MAX_PENDIENTES} más.`);

  // Mejores clientes del año.
  const byClient = new Map<string, number>();
  for (const d of docs.filter((d) => d.issue_date.startsWith(String(year)))) {
    const k = d.client.name || "Sin nombre";
    byClient.set(k, (byClient.get(k) ?? 0) + d.subtotal_cents);
  }
  const top = [...byClient].sort((a, b) => b[1] - a[1]).slice(0, MAX_CLIENTES);
  if (top.length) {
    line();
    line(`## Clientes de ${year} por facturación (base)`);
    for (const [k, v] of top) line(`- ${k}: ${eur(v)}`);
  }

  // Gastos del año por categoría.
  const cats = new Map<string, number>();
  for (const t of txs.filter((t) => t.kind === "gasto" && t.date.startsWith(String(year)))) cats.set(t.category, (cats.get(t.category) ?? 0) + t.amount_cents);
  if (cats.size) {
    line();
    line(`## Gastos de ${year} por categoría`);
    for (const [k, v] of [...cats].sort((a, b) => b[1] - a[1])) line(`- ${k}: ${eur(v)}`);
  }

  // Presupuestos abiertos.
  const quotes = invoices.filter((d) => d.kind === "presupuesto" && d.status === "pendiente");
  if (quotes.length) {
    line();
    line(`## Presupuestos pendientes de respuesta: ${quotes.length}, total ${eur(sumBy(quotes, (d) => d.total_cents))}`);
    for (const d of quotes.slice(0, 10)) line(`- ${d.number} · ${d.client.name || "sin nombre"} · ${eur(d.total_cents)} · ${formatDate(d.issue_date)}`);
  }
  return out.join("\n");
}

/** Instrucciones para usar el contexto. */
export const FISCAL_RULES = `La persona ha activado «Con mis datos». Abajo tienes un resumen de SUS facturas y gastos registrados en Masquedf.
- Para preguntas sobre su dinero (IVA, IRPF, 303, 130, quién le debe, cuánto ha facturado, comparaciones), responde con estas cifras exactas; no inventes otras ni hagas cuentas que no se puedan sacar de aquí.
- Si falta un dato, dilo claramente y sugiere dónde anotarlo (Facturas o Finanzas en Masquedf).
- El 303 y el 130 son estimaciones: el IVA soportado solo incluye gastos con IVA indicado, y el 130 usa ingresos de facturas y gastos de Finanzas. Cuando des cifras de impuestos, añade una vez al final, en cursiva, que es información orientativa y que conviene confirmarla con su gestoría.
- Escribe importes al estilo español (1.234,56 €).

`;
