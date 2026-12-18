"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { InvoiceDocument, type DocView } from "@/components/invoice/invoice-document";
import { parseMoney } from "@/lib/tools/calculators";
import { ACCENTS, EMPTY_BRAND, TEMPLATES, type TemplateId } from "@/lib/tools/invoice-brand";
import { computeTotals, IRPF_RATES, TAX_DEFAULT_RATE, TAX_LABEL, TAX_RATES, type DocKind, type InvoiceLine, type TaxKind } from "@/lib/tools/invoice";

/**
 * Generador de facturas GRATIS y sin registro. Todo ocurre en el navegador
 * (se guarda en localStorage) y el PDF se hace con «Imprimir → Guardar como PDF».
 * Lleva marca de agua; sin ella, con logo y con historial, en la versión de pago.
 */

type Line = { description: string; quantity: string; price: string };
type State = {
  kind: DocKind;
  number: string;
  issue_date: string;
  due_date: string;
  issuer: { name: string; tax_id: string; address: string; email: string; phone: string; iban: string };
  client: { name: string; tax_id: string; address: string; email: string };
  lines: Line[];
  tax: TaxKind;
  vat: number;
  irpf: number;
  notes: string;
  color: string;
  template: TemplateId;
};

const KEY = "masquedf-factura-gratis";
/** Facturas distintas (por número) que se pueden descargar gratis en este navegador. */
export const FREE_LIMIT = 3;
const USED_KEY = "masquedf-facturas-gratis-usadas";
const readUsed = (): string[] => {
  try {
    const v = JSON.parse(localStorage.getItem(USED_KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
};
const today = () => new Date().toISOString().slice(0, 10);
const plus30 = () => new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10);

export type InvoicePreset = { key: string; tax?: TaxKind; vat: number; irpf: number; lines: Line[]; notes: string };

const initial = (preset?: InvoicePreset): State => ({
  kind: "factura",
  number: `F-${new Date().getFullYear()}-0001`,
  issue_date: today(),
  due_date: plus30(),
  issuer: { name: "", tax_id: "", address: "", email: "", phone: "", iban: "" },
  client: { name: "", tax_id: "", address: "", email: "" },
  lines: preset?.lines ?? [{ description: "", quantity: "1", price: "" }],
  tax: preset?.tax ?? "iva",
  vat: preset?.vat ?? 21,
  irpf: preset?.irpf ?? 15,
  notes: preset?.notes ?? "",
  color: ACCENTS[0].hex,
  template: "moderna",
});

const input =
  "block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-100";

function F({ label, value, onChange, type = "text", placeholder, area }: { label: string; value: string; onChange: (v: string) => void; type?: string; placeholder?: string; area?: boolean }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium text-slate-600">{label}</label>
      {area ? (
        <textarea id={id} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} rows={2} className={`${input} mt-1`} />
      ) : (
        <input id={id} type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={`${input} mt-1`} />
      )}
    </div>
  );
}

const qty = (s: string) => {
  const n = Number(s.replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : 0;
};

export function InvoiceGenerator({ preset }: { preset?: InvoicePreset } = {}) {
  const [s, setS] = useState<State>(() => initial(preset));
  const key = preset ? `${KEY}-${preset.key}` : KEY;
  const [loaded, setLoaded] = useState(false);
  const [used, setUsed] = useState<string[]>([]);
  const [limitOpen, setLimitOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      // Los datos del emisor se comparten entre modelos: no hay que escribirlos otra vez.
      const issuer = !raw && preset ? JSON.parse(localStorage.getItem(KEY) ?? "null")?.issuer : null;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- restaurar lo guardado tras montar
      if (raw) setS({ ...initial(preset), ...JSON.parse(raw) });
      else if (issuer) setS((p) => ({ ...p, issuer: { ...p.issuer, ...issuer } }));
    } catch {
      /* nada guardado */
    }
    setUsed(readUsed());
    setLoaded(true);
  }, [key, preset]);
  useEffect(() => {
    if (loaded) localStorage.setItem(key, JSON.stringify(s));
  }, [s, loaded, key]);

  const set = <K extends keyof State>(k: K, v: State[K]) => setS((p) => ({ ...p, [k]: v }));
  const setIssuer = (k: keyof State["issuer"], v: string) => setS((p) => ({ ...p, issuer: { ...p.issuer, [k]: v } }));
  const setClient = (k: keyof State["client"], v: string) => setS((p) => ({ ...p, client: { ...p.client, [k]: v } }));
  const setLine = (i: number, k: keyof Line, v: string) => setS((p) => ({ ...p, lines: p.lines.map((l, j) => (j === i ? { ...l, [k]: v } : l)) }));

  const lines: InvoiceLine[] = s.lines
    .filter((l) => l.description.trim() || l.price.trim())
    .map((l) => ({ description: l.description.trim() || "—", quantity: qty(l.quantity), unit_price_cents: parseMoney(l.price) ?? 0 }));
  const doc: DocView = {
    kind: s.kind,
    number: s.number,
    issue_date: s.issue_date || today(),
    due_date: s.due_date || null,
    issuer: { ...EMPTY_BRAND, ...s.issuer, color: s.color, template: s.template, footer: "Documento creado gratis con Masquedf · masquedf.es" },
    client: s.client,
    lines: lines.length ? lines : [{ description: "Describe aquí tu servicio o producto", quantity: 1, unit_price_cents: 0 }],
    tax: s.tax,
    vat_rate: s.vat,
    irpf_rate: s.irpf,
    notes: s.notes,
    totals: computeTotals(lines, s.vat, s.irpf),
  };

  // Mismo documento = mismo tipo, número y cliente: así arreglar una errata no gasta otra descarga.
  const docId = `${s.kind}:${s.number.trim()}:${(s.client.tax_id || s.client.name).trim().toUpperCase()}`;
  const already = used.includes(docId);
  const left = Math.max(0, FREE_LIMIT - used.length);

  /** Cuenta la factura (volver a descargar la misma no gasta otra) y, pasado el límite, invita a la prueba. */
  function download() {
    const now = readUsed();
    if (!now.includes(docId)) {
      if (now.length >= FREE_LIMIT) {
        setUsed(now);
        setLimitOpen(true);
        return;
      }
      now.push(docId);
      localStorage.setItem(USED_KEY, JSON.stringify(now));
      setUsed(now);
    }
    print();
  }

  /** Imprime solo la factura: una copia suelta al final del body y el resto oculto. */
  function print() {
    const source = document.querySelector<HTMLElement>("[data-factura] article.print-area");
    if (!source) return window.print();
    const holder = document.createElement("div");
    holder.id = "factura-impresion";
    holder.appendChild(source.cloneNode(true));
    document.body.appendChild(holder);
    document.body.classList.add("solo-factura");
    const done = () => {
      document.body.classList.remove("solo-factura");
      holder.remove();
      window.removeEventListener("afterprint", done);
    };
    window.addEventListener("afterprint", done);
    window.print();
  }

  const chip = (on: boolean) =>
    `rounded-xl px-3 py-1.5 text-sm font-semibold ring-1 transition ${on ? "bg-brand-600 text-white ring-brand-600" : "bg-white text-slate-700 ring-slate-200 hover:bg-slate-50"}`;

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
      <div className="no-print space-y-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap gap-2">
          {(["factura", "presupuesto"] as const).map((k) => (
            <button key={k} type="button" aria-pressed={s.kind === k} className={chip(s.kind === k)}
              onClick={() => setS((p) => ({ ...p, kind: k, number: p.number.replace(/^[FP]-/, k === "factura" ? "F-" : "P-") }))}>
              {k === "factura" ? "Factura" : "Presupuesto"}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-2">
          <F label="Número" value={s.number} onChange={(v) => set("number", v)} />
          <F label="Fecha" type="date" value={s.issue_date} onChange={(v) => set("issue_date", v)} />
          <F label={s.kind === "factura" ? "Vence" : "Válido hasta"} type="date" value={s.due_date} onChange={(v) => set("due_date", v)} />
        </div>

        <fieldset className="space-y-2">
          <legend className="text-sm font-bold text-slate-900">Tus datos</legend>
          <F label="Nombre o razón social" value={s.issuer.name} onChange={(v) => setIssuer("name", v)} placeholder="Ana García López" />
          <div className="grid grid-cols-2 gap-2">
            <F label="NIF" value={s.issuer.tax_id} onChange={(v) => setIssuer("tax_id", v)} placeholder="12345678Z" />
            <F label="Teléfono" value={s.issuer.phone} onChange={(v) => setIssuer("phone", v)} />
          </div>
          <F label="Dirección" value={s.issuer.address} onChange={(v) => setIssuer("address", v)} placeholder="Calle, número, CP y ciudad" />
          <div className="grid grid-cols-2 gap-2">
            <F label="Email" type="email" value={s.issuer.email} onChange={(v) => setIssuer("email", v)} />
            <F label="IBAN (para el pago)" value={s.issuer.iban} onChange={(v) => setIssuer("iban", v)} />
          </div>
        </fieldset>

        <fieldset className="space-y-2">
          <legend className="text-sm font-bold text-slate-900">Cliente</legend>
          <F label="Nombre o razón social" value={s.client.name} onChange={(v) => setClient("name", v)} />
          <div className="grid grid-cols-2 gap-2">
            <F label="NIF / CIF" value={s.client.tax_id} onChange={(v) => setClient("tax_id", v)} />
            <F label="Email" type="email" value={s.client.email} onChange={(v) => setClient("email", v)} />
          </div>
          <F label="Dirección" value={s.client.address} onChange={(v) => setClient("address", v)} />
        </fieldset>

        <fieldset className="space-y-2">
          <legend className="text-sm font-bold text-slate-900">Conceptos</legend>
          {s.lines.map((l, i) => (
            <div key={i} className="grid grid-cols-[1fr_4rem_6rem_auto] items-end gap-2">
              <F label={i === 0 ? "Descripción" : ""} value={l.description} onChange={(v) => setLine(i, "description", v)} placeholder="Diseño de logotipo" />
              <F label={i === 0 ? "Cant." : ""} value={l.quantity} onChange={(v) => setLine(i, "quantity", v)} />
              <F label={i === 0 ? "Precio (€)" : ""} value={l.price} onChange={(v) => setLine(i, "price", v)} placeholder="0,00" />
              <button type="button" aria-label="Quitar línea" disabled={s.lines.length === 1}
                onClick={() => setS((p) => ({ ...p, lines: p.lines.filter((_, j) => j !== i) }))}
                className="mb-0.5 grid h-9 w-9 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-rose-600 disabled:opacity-30">✕</button>
            </div>
          ))}
          {s.lines.length < 30 && (
            <button type="button" onClick={() => setS((p) => ({ ...p, lines: [...p.lines, { description: "", quantity: "1", price: "" }] }))}
              className="text-sm font-semibold text-brand-700 hover:underline">+ Añadir línea</button>
          )}
        </fieldset>

        <div className="space-y-2">
          <p className="text-sm font-bold text-slate-900">Impuesto</p>
          <div className="flex flex-wrap gap-1.5">
            {(["iva", "igic"] as const).map((t) => (
              <button key={t} type="button" aria-pressed={s.tax === t} className={chip(s.tax === t)}
                onClick={() => setS((p) => (p.tax === t ? p : { ...p, tax: t, vat: TAX_DEFAULT_RATE[t] }))}>
                {t === "iva" ? "IVA" : "IGIC (Canarias)"}
              </button>
            ))}
          </div>
          <p className="pt-1 text-sm font-bold text-slate-900">Tipo de {TAX_LABEL[s.tax]}</p>
          <div className="flex flex-wrap gap-1.5">{TAX_RATES[s.tax].map((r) => <button key={r} type="button" aria-pressed={s.vat === r} className={chip(s.vat === r)} onClick={() => set("vat", r)}>{r} %</button>)}</div>
          <p className="pt-1 text-sm font-bold text-slate-900">Retención IRPF</p>
          <div className="flex flex-wrap gap-1.5">{IRPF_RATES.map((r) => <button key={r} type="button" aria-pressed={s.irpf === r} className={chip(s.irpf === r)} onClick={() => set("irpf", r)}>{r} %</button>)}</div>
          <p className="text-xs text-slate-500">Si facturas a particulares, no se aplica retención (0 %).</p>
        </div>

        <F label="Notas (forma de pago, condiciones…)" area value={s.notes} onChange={(v) => set("notes", v)} />

        <div className="space-y-2">
          <p className="text-sm font-bold text-slate-900">Diseño</p>
          <div className="flex flex-wrap gap-1.5">{TEMPLATES.map((t) => <button key={t.id} type="button" aria-pressed={s.template === t.id} className={chip(s.template === t.id)} onClick={() => set("template", t.id)}>{t.label}</button>)}</div>
          <div className="flex flex-wrap gap-2 pt-1">
            {ACCENTS.map((a) => (
              <button key={a.hex} type="button" aria-label={a.label} aria-pressed={s.color === a.hex} onClick={() => set("color", a.hex)}
                className={`h-8 w-8 rounded-full ring-2 ring-offset-2 ${s.color === a.hex ? "ring-slate-900" : "ring-transparent"}`} style={{ background: a.hex }} />
            ))}
          </div>
        </div>

        <div className="space-y-2 border-t border-slate-100 pt-4">
          <button type="button" onClick={download} data-track="Factura gratis (PDF)"
            className="w-full rounded-xl bg-brand-600 px-5 py-3 font-semibold text-white transition hover:bg-brand-700">
            ⬇ Descargar PDF
          </button>
          {loaded && (
            <p className={`rounded-lg px-3 py-2 text-xs font-medium ${left === 0 && !already ? "bg-amber-50 text-amber-900 ring-1 ring-amber-200" : "bg-slate-50 text-slate-600"}`}>
              {already
                ? "Ya descargaste este documento: puedes volver a bajarlo sin gastar otro."
                : left > 0
                  ? `Te ${left === 1 ? "queda 1 descarga gratis" : `quedan ${left} descargas gratis`} (de ${FREE_LIMIT}).`
                  : `Has usado tus ${FREE_LIMIT} descargas gratis. Prueba Masquedf 3 días gratis para seguir facturando.`}
            </p>
          )}
          <p className="text-xs text-slate-500">En la ventana que se abre elige «Guardar como PDF». Tus datos se quedan en este navegador; no se envían a ningún servidor. La versión gratis lleva una marca de agua suave de Masquedf.</p>
          <button type="button" onClick={() => { if (confirm("¿Empezar una factura nueva? Se borrarán los datos actuales.")) setS(initial(preset)); }}
            className="text-xs font-medium text-slate-500 underline">Empezar de cero</button>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-brand-50 to-fuchsia-50 p-4 ring-1 ring-brand-100">
          <p className="text-sm font-bold text-slate-900">¿Quieres tus facturas sin marca de agua?</p>
          <p className="mt-1 text-sm text-slate-600">
            Con tu cuenta de Masquedf tus facturas salen limpias, sin marca de agua y con tu logo, con numeración automática y guardadas en tu cuenta. Además: gastos, IVA del trimestre, asistente con IA y mucho más.
          </p>
          <Link href="/registro" data-track="Factura gratis → registro" className="mt-3 inline-block rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700">
            🎁 Prueba 3 días gratis →
          </Link>
          <p className="mt-2 text-xs text-slate-500">Hoy no pagas nada · cancela cuando quieras</p>
        </div>
      </div>

      {limitOpen && (
        <div role="dialog" aria-modal="true" aria-labelledby="limite-titulo" className="no-print fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4 backdrop-blur-sm" onClick={() => setLimitOpen(false)}>
          <div className="w-full max-w-md rounded-3xl bg-white p-6 text-center shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <p className="text-4xl" aria-hidden="true">🎁</p>
            <h2 id="limite-titulo" className="mt-2 text-xl font-bold text-slate-900">Ya has hecho tus {FREE_LIMIT} facturas gratis</h2>
            <p className="mt-2 text-sm text-slate-600">
              Sigue facturando con Masquedf: facturas sin marca de agua y con tu logo, numeración automática, historial de cobros, IVA del trimestre y mucho más.
            </p>
            <Link href="/registro" data-track="Límite factura gratis → registro" className="mt-5 block rounded-xl bg-brand-600 px-5 py-3 font-semibold text-white hover:bg-brand-700">
              Prueba 3 días gratis →
            </Link>
            <p className="mt-2 text-xs text-slate-500">Hoy no pagas nada · cancela cuando quieras</p>
            <p className="mt-3 text-xs text-slate-500">Puedes volver a descargar las que ya hiciste (mismo número y cliente).</p>
            <button type="button" onClick={() => setLimitOpen(false)} className="mt-4 text-sm font-medium text-slate-500 underline">Ahora no</button>
          </div>
        </div>
      )}

      <div className="min-w-0">
        <p className="no-print mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Vista previa</p>
        <div className="overflow-x-auto" data-factura>
          <InvoiceDocument d={doc} className="min-w-[640px]" watermark="Hecha gratis con masquedf.es" />
        </div>
      </div>
    </div>
  );
}
