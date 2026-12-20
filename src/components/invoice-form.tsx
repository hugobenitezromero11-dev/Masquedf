"use client";

import { useActionState, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { initialActionResult, type ActionResult } from "@/lib/action-result";
import { formatCents, parseAmountToCents } from "@/lib/money";
import { computeTotals, IRPF_RATES, TAX_DEFAULT_RATE, TAX_LABEL, TAX_RATES, type DocKind, type Party, type TaxKind } from "@/lib/tools/invoice";
import { brandOf, type Brand } from "@/lib/tools/invoice-brand";
import { BrandFields, ScaledPreview } from "./invoice/brand-fields";
import { InvoiceDocument } from "./invoice/invoice-document";
import type { InvoiceFormDefaults } from "@/lib/tools/invoice-defaults";
import { Alert, Button, Card, cx, inputClass } from "./ui";
import { SubmitButton } from "./submit-button";

type Action = (prev: ActionResult, fd: FormData) => Promise<ActionResult>;
type LineDraft = { key: number; description: string; quantity: string; unit_price: string };


function Err({ id, msg }: { id: string; msg?: string }) {
  return msg ? (
    <p id={id} role="alert" className="mt-1 text-xs text-red-600">
      {msg}
    </p>
  ) : null;
}

function Input({
  name,
  label,
  errors,
  className,
  ...props
}: { name: string; label: string; errors?: Record<string, string | undefined>; className?: string } & React.ComponentProps<"input">) {
  const err = errors?.[name];
  return (
    <div className={className}>
      <label htmlFor={name} className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      <input
        id={name}
        name={name}
        aria-invalid={err ? true : undefined}
        aria-describedby={err ? `${name}-error` : undefined}
        className={cx(inputClass, "mt-1")}
        {...props}
      />
      <Err id={`${name}-error`} msg={err} />
    </div>
  );
}

function PartyFields({ prefix, title, value, errors }: { prefix: string; title: string; value: Party; errors?: Record<string, string | undefined> }) {
  return (
    <fieldset className="space-y-3">
      <legend className="font-semibold">{title}</legend>
      <Input name={`${prefix}.name`} label="Nombre o razón social" defaultValue={value.name} errors={errors} maxLength={160} required />
      <div className="grid gap-3 sm:grid-cols-2">
        <Input name={`${prefix}.tax_id`} label="NIF / CIF" defaultValue={value.tax_id} errors={errors} maxLength={30} />
        <Input name={`${prefix}.email`} label="Email" type="email" defaultValue={value.email} errors={errors} maxLength={254} />
      </div>
      <Input name={`${prefix}.address`} label="Dirección" defaultValue={value.address} errors={errors} maxLength={300} />
    </fieldset>
  );
}

let nextKey = 1;

export function InvoiceForm({ action, defaults }: { action: Action; defaults: InvoiceFormDefaults }) {
  const [state, formAction] = useActionState(action, initialActionResult);
  const [kind, setKind] = useState<DocKind>(defaults.kind);
  const [lines, setLines] = useState<LineDraft[]>(() =>
    (defaults.lines.length ? defaults.lines : [{ description: "", quantity: "1", unit_price: "" }]).map((l) => ({
      ...l,
      key: nextKey++,
    })),
  );
  const [brand, setBrand] = useState<Brand>(() => brandOf(defaults.issuer));
  const formRef = useRef<HTMLFormElement>(null);
  const [snap, setSnap] = useState(() => ({
    number: defaults.number,
    issue_date: defaults.issue_date,
    due_date: defaults.due_date,
    notes: defaults.notes,
    issuer: defaults.issuer as Party,
    client: defaults.client,
  }));
  // La vista previa lee el formulario cada vez que cambia algo
  const readForm = useCallback(() => {
    const f = formRef.current;
    if (!f) return;
    const fd = new FormData(f);
    const g = (k: string) => String(fd.get(k) ?? "");
    const party = (p: string): Party => ({ name: g(`${p}.name`), tax_id: g(`${p}.tax_id`), address: g(`${p}.address`), email: g(`${p}.email`) });
    setSnap({ number: g("number"), issue_date: g("issue_date"), due_date: g("due_date"), notes: g("notes"), issuer: party("issuer"), client: party("client") });
  }, []);
  useEffect(() => {
    const id = requestAnimationFrame(readForm);
    return () => cancelAnimationFrame(id);
  }, [readForm]);
  const [tax, setTax] = useState<TaxKind>(defaults.tax);
  const [vat, setVat] = useState(defaults.vat_rate);
  const [irpf, setIrpf] = useState(defaults.irpf_rate);
  const errors = state.fieldErrors;

  const previewLines = useMemo(
    () =>
      lines.map((l) => ({
        description: l.description,
        quantity: Number(l.quantity.replace(",", ".")) || 0,
        unit_price_cents: parseAmountToCents(l.unit_price) ?? 0,
      })),
    [lines],
  );
  const totals = useMemo(() => computeTotals(previewLines, vat, irpf), [previewLines, vat, irpf]);

  const update = (key: number, patch: Partial<LineDraft>) =>
    setLines((ls) => ls.map((l) => (l.key === key ? { ...l, ...patch } : l)));

  return (
    <form ref={formRef} action={formAction} className="space-y-6" noValidate onInput={readForm} onChange={readForm}>
      {defaults.id && <input type="hidden" name="id" value={defaults.id} />}
      {Object.entries(defaults.extra ?? {}).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      <input
        type="hidden"
        name="lines"
        value={JSON.stringify(lines.map(({ description, quantity, unit_price }) => ({ description, quantity, unit_price })))}
      />
      {defaults.rectifica && (
        <>
          <input type="hidden" name="rectifica.number" value={defaults.rectifica.number} />
          <input type="hidden" name="rectifica.issue_date" value={defaults.rectifica.issue_date} />
          <Alert kind="info" title={`Factura rectificativa de ${defaults.rectifica.number}`}>
            Las líneas en negativo anulan los importes de la factura original. Añade debajo los conceptos correctos: la rectificativa recoge solo la diferencia.
          </Alert>
        </>
      )}
      {state.error && <Alert kind="error">{state.error}</Alert>}

      <Card className="grid gap-4 sm:grid-cols-4">
        <fieldset className="sm:col-span-4" hidden={Boolean(defaults.rectifica)}>
          <legend className="text-sm font-medium text-slate-700">Tipo de documento</legend>
          <div className="mt-2 flex gap-4">
            {(["factura", "presupuesto"] as const).map((k) => (
              <label key={k} className="flex items-center gap-2 text-sm">
                <input type="radio" name="kind" value={k} checked={kind === k} onChange={() => setKind(k)} disabled={Boolean(defaults.id || defaults.rectifica)} />
                {k === "factura" ? "Factura" : "Presupuesto"}
              </label>
            ))}
            {(defaults.id || defaults.rectifica) && <input type="hidden" name="kind" value={kind} />}
          </div>
        </fieldset>
        <Input name="number" label="Número" defaultValue={defaults.number} errors={errors} maxLength={40} required />
        <Input name="issue_date" label="Fecha de emisión" type="date" defaultValue={defaults.issue_date} errors={errors} required />
        <Input name="due_date" label={kind === "factura" ? "Vencimiento" : "Válido hasta"} type="date" defaultValue={defaults.due_date} errors={errors} />
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <PartyFields prefix="issuer" title="Tus datos (emisor)" value={defaults.issuer} errors={errors} />
        </Card>
        <Card>
          <PartyFields prefix="client" title="Cliente" value={defaults.client} errors={errors} />
        </Card>
      </div>

      <Card>
        <BrandFields brand={brand} onChange={setBrand} errors={errors} />
        <a href="#vista-previa" className="mt-4 inline-block text-sm font-medium text-brand-700 hover:underline">Ver vista previa ↓</a>
      </Card>

      <Card>
        <h2 className="font-semibold">Conceptos</h2>
        {errors?.lines && <Err id="lines-error" msg={errors.lines} />}
        <div className="mt-3 space-y-3">
          {lines.map((l, i) => {
            const e = (f: string) => errors?.[`lines.${i}.${f}`];
            return (
              <div key={l.key} className="grid gap-2 rounded-lg border border-slate-200 p-3 sm:grid-cols-12 sm:items-start">
                <div className="sm:col-span-6">
                  <label htmlFor={`line-desc-${l.key}`} className="text-xs font-medium text-slate-600">Descripción</label>
                  <input id={`line-desc-${l.key}`} className={cx(inputClass, "mt-1")} value={l.description} maxLength={300} aria-invalid={e("description") ? true : undefined} onChange={(ev) => update(l.key, { description: ev.target.value })} />
                  <Err id={`line-desc-${l.key}-e`} msg={e("description")} />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor={`line-qty-${l.key}`} className="text-xs font-medium text-slate-600">Cantidad</label>
                  <input id={`line-qty-${l.key}`} inputMode="decimal" className={cx(inputClass, "mt-1")} value={l.quantity} aria-invalid={e("quantity") ? true : undefined} onChange={(ev) => update(l.key, { quantity: ev.target.value })} />
                  <Err id={`line-qty-${l.key}-e`} msg={e("quantity")} />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor={`line-price-${l.key}`} className="text-xs font-medium text-slate-600">Precio (€)</label>
                  <input id={`line-price-${l.key}`} inputMode="decimal" placeholder="0,00" className={cx(inputClass, "mt-1")} value={l.unit_price} aria-invalid={e("unit_price_cents") ? true : undefined} onChange={(ev) => update(l.key, { unit_price: ev.target.value })} />
                  <Err id={`line-price-${l.key}-e`} msg={e("unit_price_cents")} />
                </div>
                <div className="flex items-end justify-between gap-2 sm:col-span-2 sm:h-full sm:flex-col sm:items-end">
                  <span className="text-sm font-medium tabular-nums">
                    {formatCents(Math.round((Number(l.quantity.replace(",", ".")) || 0) * (parseAmountToCents(l.unit_price) ?? 0)))}
                  </span>
                  <button
                    type="button"
                    className="text-xs text-red-700 hover:underline disabled:opacity-40"
                    disabled={lines.length === 1}
                    onClick={() => setLines((ls) => ls.filter((x) => x.key !== l.key))}
                  >
                    Quitar línea
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        <Button
          type="button"
          variant="secondary"
          className="mt-3"
          disabled={lines.length >= 100}
          onClick={() => setLines((ls) => [...ls, { key: nextKey++, description: "", quantity: "1", unit_price: "" }])}
        >
          + Añadir línea
        </Button>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-3">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="tax" className="block text-sm font-medium text-slate-700">Impuesto</label>
              <select
                id="tax"
                name="tax"
                className={cx(inputClass, "mt-1")}
                value={tax}
                onChange={(e) => {
                  const t = e.target.value as TaxKind;
                  setTax(t);
                  setVat(TAX_DEFAULT_RATE[t]);
                }}
              >
                <option value="iva">IVA</option>
                <option value="igic">IGIC (Canarias)</option>
              </select>
            </div>
            <div>
              <label htmlFor="vat_rate" className="block text-sm font-medium text-slate-700">Tipo de {TAX_LABEL[tax]}</label>
              <select id="vat_rate" name="vat_rate" className={cx(inputClass, "mt-1")} value={vat} onChange={(e) => setVat(Number(e.target.value))}>
                {TAX_RATES[tax].map((r) => <option key={r} value={r}>{r} %</option>)}
              </select>
              <Err id="vat_rate-error" msg={errors?.vat_rate} />
            </div>
            <div>
              <label htmlFor="irpf_rate" className="block text-sm font-medium text-slate-700">Retención IRPF</label>
              <select id="irpf_rate" name="irpf_rate" className={cx(inputClass, "mt-1")} value={irpf} onChange={(e) => setIrpf(Number(e.target.value))}>
                {IRPF_RATES.map((r) => <option key={r} value={r}>{r} %</option>)}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="notes" className="block text-sm font-medium text-slate-700">Notas y forma de pago</label>
            <textarea id="notes" name="notes" rows={3} maxLength={2000} defaultValue={defaults.notes} className={cx(inputClass, "mt-1")} placeholder="Transferencia a ES00 0000 0000 0000 0000 0000" />
            <Err id="notes-error" msg={errors?.notes} />
          </div>
        </Card>
        <Card>
          <dl className="space-y-2 text-sm tabular-nums" aria-live="polite">
            <div className="flex justify-between"><dt>Base imponible</dt><dd>{formatCents(totals.subtotal_cents)}</dd></div>
            <div className="flex justify-between"><dt>{TAX_LABEL[tax]} ({vat} %)</dt><dd>{formatCents(totals.vat_cents)}</dd></div>
            {irpf > 0 && <div className="flex justify-between"><dt>Retención IRPF ({irpf} %)</dt><dd>{formatCents(-totals.irpf_cents)}</dd></div>}
            <div className="flex justify-between border-t border-slate-200 pt-2 text-lg font-bold"><dt>Total</dt><dd>{formatCents(totals.total_cents)}</dd></div>
          </dl>
          <SubmitButton className="mt-4 w-full" pendingText="Guardando…">
            {defaults.id ? "Guardar cambios" : `Crear ${kind}`}
          </SubmitButton>
        </Card>
      </div>
      <section id="vista-previa" aria-labelledby="vp-title" className="rounded-2xl bg-slate-100 p-3 sm:p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="vp-title" className="font-semibold">Vista previa</h2>
          <span className="text-xs text-slate-500">Así lo verá tu cliente</span>
        </div>
        <ScaledPreview>
          <InvoiceDocument
            d={{
              kind,
              number: snap.number,
              issue_date: snap.issue_date,
              due_date: snap.due_date || null,
              issuer: { ...snap.issuer, ...brand },
              client: snap.client,
              lines: previewLines,
              tax,
              vat_rate: vat,
              irpf_rate: irpf,
              notes: snap.notes,
              totals,
            }}
          />
        </ScaledPreview>
      </section>
    </form>
  );
}
