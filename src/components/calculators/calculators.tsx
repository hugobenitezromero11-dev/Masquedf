"use client";

import { AnimatePresence, LayoutGroup, animate, motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import {
  addDays,
  baseForNet,
  daysBetween,
  lateInterest,
  lateFilingSurcharge,
  LATE_RATE,
  DEDUCTION_130,
  hourlyRate,
  invoiceNet,
  irpf130,
  IRPF_RATES,
  IVA_RATES,
  loanPayment,
  marginOf,
  parseMoney,
  parseNumber,
  percentChange,
  percentOf,
  priceForMargin,
  savingsGrowth,
  vatFromBase,
  vat303,
  vatFromTotal,
  weekdayOf,
  whatPercent,
} from "@/lib/tools/calculators";
import {
  CUOTA_RATE,
  CUOTA_YEAR,
  cuotaAutonomos,
  fiscalCalendar,
  GASTOS_GENERICOS,
  nextBusinessDay,
  sueldoNetoAutonomo,
  TARIFA_PLANA_CENTS,
  TRAMOS,
} from "@/lib/tools/autonomos";
import { buildIcs } from "@/lib/tools/ics";
import { facturaQueda } from "@/lib/tools/factura-queda";
import { drawShareCard } from "@/lib/tools/share-card";
import { autonomoVsAsalariado } from "@/lib/tools/vs-asalariado";

const EASE = [0.22, 1, 0.36, 1] as const;
const eur = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", useGrouping: "always" });
const num = (n: number, d = 2) => n.toLocaleString("es-ES", { maximumFractionDigits: d, useGrouping: "always" });
const money = (c: number) => eur.format(c / 100);

/* ---------- Piezas comunes ---------- */

function AnimatedValue({ value, format }: { value: number; format: (n: number) => string }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(value);
  const prev = useRef(value);
  const el = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (reduce) {
      const id = requestAnimationFrame(() => setShown(value));
      prev.current = value;
      return () => cancelAnimationFrame(id);
    }
    const changed = prev.current !== value;
    const c = animate(prev.current, value, { duration: 0.5, ease: EASE, onUpdate: setShown });
    prev.current = value;
    if (changed && el.current) {
      // Pequeño «salto» del número y aviso a la tarjeta 3D para que se balancee.
      animate(el.current, { scale: [1, 1.08, 1], y: [0, -3, 0] }, { duration: 0.45, ease: EASE });
      el.current.dispatchEvent(new CustomEvent("calcpulse", { bubbles: true }));
    }
    return () => c.stop();
  }, [value, reduce]);
  return (
    <span ref={el} style={{ display: "inline-block", fontVariantNumeric: "tabular-nums" }}>
      {format(shown)}
    </span>
  );
}

/**
 * Tarjeta con profundidad: se inclina siguiendo el ratón (con brillo), se
 * balancea en 3D cuando cambia un resultado y entra girando. Sin movimiento si
 * el usuario lo tiene desactivado en su sistema.
 */
function Tilt3D({ children, className = "" }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const rx = useSpring(0, { stiffness: 220, damping: 18 });
  const ry = useSpring(0, { stiffness: 220, damping: 18 });
  const wobble = useMotionValue(0);
  const rotateX = useTransform(() => rx.get() + wobble.get());
  const gx = useMotionValue(50);
  const gy = useMotionValue(30);
  const glare = useMotionTemplate`radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,0.55), rgba(255,255,255,0) 55%)`;

  useEffect(() => {
    const node = ref.current;
    if (!node || reduce) return;
    let stop: (() => void) | undefined;
    const onPulse = () => {
      stop?.();
      stop = animate(wobble, [0, -7, 4, 0], { duration: 0.6, ease: "easeOut" }).stop;
    };
    node.addEventListener("calcpulse", onPulse);
    return () => {
      node.removeEventListener("calcpulse", onPulse);
      stop?.();
    };
  }, [reduce, wobble]);

  return (
    <div style={{ perspective: 900 }} className={className}>
      <motion.div
        ref={ref}
        className="tool-enter-3d group/tilt relative"
        style={reduce ? undefined : { rotateX, rotateY: ry, transformStyle: "preserve-3d" }}
        onPointerMove={(e) => {
          if (reduce || e.pointerType === "touch") return;
          const r = e.currentTarget.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width;
          const py = (e.clientY - r.top) / r.height;
          ry.set((px - 0.5) * 12);
          rx.set(-(py - 0.5) * 10);
          gx.set(px * 100);
          gy.set(py * 100);
        }}
        onPointerLeave={() => {
          rx.set(0);
          ry.set(0);
        }}
      >
        {children}
        <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 group-hover/tilt:opacity-100" style={{ background: glare }} />
      </motion.div>
    </div>
  );
}

function Money({ cents }: { cents: number }) {
  return <AnimatedValue value={cents} format={(n) => money(Math.round(n))} />;
}

function Input({ label, value, onChange, suffix, hint, type = "text" }: { label: string; value: string; onChange: (v: string) => void; suffix?: string; hint?: string; type?: string }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      <div className="relative mt-1">
        <input
          id={id}
          type={type}
          inputMode={type === "text" ? "decimal" : undefined}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="block w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 pr-12 text-base outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
        />
        {suffix && <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-slate-400">{suffix}</span>}
      </div>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

function Chips<T extends string | number>({ label, options, value, onChange, format = (v) => `${v} %` }: { label: string; options: readonly T[]; value: T; onChange: (v: T) => void; format?: (v: T) => string }) {
  const group = useId();
  return (
    <fieldset>
      <legend className="text-sm font-medium text-slate-700">{label}</legend>
      <div className="mt-1 flex flex-wrap gap-1.5">
        <LayoutGroup id={group}>
          {options.map((o) => (
            <motion.button
              key={String(o)}
              type="button"
              aria-pressed={value === o}
              onClick={() => onChange(o)}
              whileHover={{ y: -2 }}
              whileTap={{ y: 2, scale: 0.94 }}
              transition={{ type: "spring", stiffness: 600, damping: 28 }}
              className={`relative rounded-xl px-3 py-2 text-sm font-semibold ring-1 transition-[color,box-shadow] ${value === o ? "text-white shadow-[0_3px_0_0_#3730a3] ring-brand-600" : "bg-white text-slate-700 shadow-[0_3px_0_0_#cbd5e1] ring-slate-200 hover:bg-slate-50 active:shadow-[0_1px_0_0_#cbd5e1]"}`}
            >
              {value === o && <motion.span layoutId="chip" className="absolute inset-0 rounded-xl bg-gradient-to-b from-brand-500 to-brand-700" transition={{ type: "spring", stiffness: 450, damping: 34 }} />}
              <span className="relative">{format(o)}</span>
            </motion.button>
          ))}
        </LayoutGroup>
      </div>
    </fieldset>
  );
}

function Result({ rows, big }: { rows: { label: string; value: ReactNode; tone?: "muted" | "good" | "bad" }[]; big?: { label: string; value: ReactNode } }) {
  return (
    <Tilt3D>
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-white via-slate-50 to-brand-50 p-4 shadow-[0_18px_40px_-18px_rgba(79,70,229,0.45)] ring-1 ring-slate-200/70" aria-live="polite">
      <span aria-hidden="true" className="tool-orb pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-gradient-to-br from-brand-300/50 to-fuchsia-300/40 blur-2xl" />
      {big && (
        <div className="relative mb-3 border-b border-slate-200 pb-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{big.label}</p>
          <p className="font-display text-3xl font-bold text-slate-900 sm:text-4xl" style={{ transform: "translateZ(40px)" }}>{big.value}</p>
        </div>
      )}
      <dl className="relative space-y-1.5 text-sm" style={{ transform: "translateZ(18px)" }}>
        {rows.map((r, i) => (
          <div key={r.label} className="tool-row flex items-baseline justify-between gap-3" style={{ animationDelay: `${0.08 + i * 0.06}s` }}>
            <dt className="text-slate-600">{r.label}</dt>
            <dd className={`font-semibold ${r.tone === "good" ? "text-emerald-700" : r.tone === "bad" ? "text-rose-600" : r.tone === "muted" ? "text-slate-500" : "text-slate-900"}`}>{r.value}</dd>
          </div>
        ))}
      </dl>
    </div>
    </Tilt3D>
  );
}

const Invalid = ({ children = "Escribe importes válidos para ver el resultado." }: { children?: ReactNode }) => (
  <p className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500 ring-1 ring-slate-200">{children}</p>
);

/* ---------- Calculadoras ---------- */

export function VatCalc() {
  const [mode, setMode] = useState<"base" | "total">("base");
  const [amount, setAmount] = useState("100");
  const [rate, setRate] = useState<number>(21);
  const cents = parseMoney(amount);
  const r = cents === null ? null : mode === "base" ? vatFromBase(cents, rate) : vatFromTotal(cents, rate);
  return (
    <Grid>
      <div className="space-y-4">
        <Chips label="Tengo el precio…" options={["base", "total"] as const} value={mode} onChange={setMode} format={(v) => (v === "base" ? "sin IVA" : "con IVA incluido")} />
        <Input label={mode === "base" ? "Precio sin IVA" : "Precio con IVA"} value={amount} onChange={setAmount} suffix="€" />
        <Chips label="Tipo de IVA" options={IVA_RATES} value={rate as 21} onChange={setRate} />
        {cents !== null && cents > 0 && (
          <div className="rounded-2xl bg-slate-50 p-3 ring-1 ring-slate-200">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">El mismo importe con cada tipo</p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {([21, 10, 4] as const).map((t) => {
                const x = mode === "base" ? vatFromBase(cents, t) : vatFromTotal(cents, t);
                return (
                  <motion.button
                    key={t}
                    type="button"
                    onClick={() => setRate(t)}
                    whileHover={{ y: -2 }}
                    whileTap={{ y: 2, scale: 0.95 }}
                    className={`rounded-xl px-2 py-2 text-center transition-colors ${rate === t ? "bg-white shadow-[0_3px_0_0_#a5b4fc] ring-2 ring-brand-400" : "bg-white shadow-[0_3px_0_0_#cbd5e1] ring-1 ring-slate-200"}`}
                    aria-label={`Usar IVA del ${t} %`}
                  >
                    <span className="block text-xs font-semibold text-slate-500">{t} %</span>
                    <span className="block text-sm font-bold text-slate-900">{money(mode === "base" ? x.total : x.base)}</span>
                    <span className="block text-[11px] text-slate-500">IVA {money(x.vat)}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>
        )}
      </div>
      {r ? (
        <Result big={{ label: mode === "base" ? "Precio con IVA" : "Precio sin IVA", value: <Money cents={mode === "base" ? r.total : r.base} /> }} rows={[{ label: "Base imponible", value: <Money cents={r.base} /> }, { label: `IVA (${rate} %)`, value: <Money cents={r.vat} /> }, { label: "Total", value: <Money cents={r.total} /> }]} />
      ) : (
        <Invalid />
      )}
    </Grid>
  );
}

export function InvoiceCalc() {
  const [mode, setMode] = useState<"base" | "neto">("base");
  const [amount, setAmount] = useState("1000");
  const [vat, setVat] = useState<number>(21);
  const [irpf, setIrpf] = useState<number>(15);
  const cents = parseMoney(amount);
  const base = cents === null ? null : mode === "base" ? cents : baseForNet(cents, irpf);
  const r = base === null ? null : invoiceNet(base, vat, irpf);
  return (
    <Grid>
      <div className="space-y-4">
        <Chips label="Quiero calcular…" options={["base", "neto"] as const} value={mode} onChange={setMode} format={(v) => (v === "base" ? "desde la base" : "cuánto facturar para cobrar X")} />
        <Input label={mode === "base" ? "Base de la factura" : "Quiero que me quede limpio"} value={amount} onChange={setAmount} suffix="€" />
        <Chips label="IVA" options={IVA_RATES} value={vat as 21} onChange={setVat} />
        <Chips label="Retención IRPF" options={IRPF_RATES} value={irpf as 15} onChange={setIrpf} />
      </div>
      {r ? (
        <Result
          big={{ label: "Total de la factura (te pagan)", value: <Money cents={r.toReceive} /> }}
          rows={[
            { label: "Base imponible", value: <Money cents={r.base} /> },
            { label: `+ IVA ${vat} %`, value: <Money cents={r.vat} /> },
            { label: `− Retención IRPF ${irpf} %`, value: <>−<Money cents={r.irpf} /></>, tone: "bad" },
            { label: "IVA que guardas para Hacienda", value: <Money cents={r.vat} />, tone: "muted" },
            { label: "Lo que es tuyo de verdad", value: <Money cents={r.yours} />, tone: "good" },
          ]}
        />
      ) : (
        <Invalid />
      )}
    </Grid>
  );
}

export function RateCalc() {
  const [net, setNet] = useState("2000");
  const [exp, setExp] = useState("300");
  const [quota, setQuota] = useState("300");
  const [tax, setTax] = useState("20");
  const [hours, setHours] = useState("25");
  const [off, setOff] = useState("6");
  const v = [parseMoney(net), parseMoney(exp), parseMoney(quota), parseNumber(tax), parseNumber(hours), parseNumber(off)];
  const r = v.every((x) => x !== null && x >= 0)
    ? hourlyRate({ netMonthly: v[0]!, expensesMonthly: v[1]!, quotaMonthly: v[2]!, taxRate: v[3]!, billableHoursWeek: v[4]!, weeksOff: v[5]! })
    : null;
  return (
    <Grid>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Quiero ganar limpio al mes" value={net} onChange={setNet} suffix="€" />
        <Input label="Gastos del negocio al mes" value={exp} onChange={setExp} suffix="€" hint="Software, local, gestoría…" />
        <Input label="Cuota de autónomos al mes" value={quota} onChange={setQuota} suffix="€" />
        <Input label="IRPF medio estimado" value={tax} onChange={setTax} suffix="%" />
        <Input label="Horas facturables por semana" value={hours} onChange={setHours} suffix="h" hint="Solo las que cobras, no reuniones ni gestiones." />
        <Input label="Semanas sin trabajar al año" value={off} onChange={setOff} suffix="sem." hint="Vacaciones, festivos, bajas." />
      </div>
      {r ? (
        <Result
          big={{ label: "Tu precio mínimo por hora (sin IVA)", value: <Money cents={r.perHour} /> }}
          rows={[
            { label: "Por jornada", value: <Money cents={r.perDay} /> },
            { label: "Tienes que facturar al mes", value: <Money cents={r.revenueMonth} /> },
            { label: "Facturación al año", value: <Money cents={r.revenueYear} /> },
            { label: "Horas facturables al año", value: `${num(r.hoursYear, 0)} h`, tone: "muted" },
            { label: "Impuestos estimados al año", value: <Money cents={r.taxesYear} />, tone: "muted" },
          ]}
        />
      ) : (
        <Invalid>Revisa los datos: necesitas al menos alguna hora facturable.</Invalid>
      )}
    </Grid>
  );
}

export function MarginCalc() {
  const [mode, setMode] = useState<"precio" | "margen">("precio");
  const [cost, setCost] = useState("60");
  const [m, setM] = useState("40");
  const [price, setPrice] = useState("100");
  const c = parseMoney(cost);
  const mm = parseNumber(m);
  const p = parseMoney(price);
  const r1 = mode === "precio" && c !== null && mm !== null ? priceForMargin(c, mm) : null;
  const r2 = mode === "margen" && c !== null && p !== null ? marginOf(c, p) : null;
  return (
    <Grid>
      <div className="space-y-4">
        <Chips label="Quiero saber…" options={["precio", "margen"] as const} value={mode} onChange={setMode} format={(v) => (v === "precio" ? "a qué precio vender" : "qué margen tengo")} />
        <Input label="Lo que me cuesta" value={cost} onChange={setCost} suffix="€" />
        {mode === "precio" ? <Input label="Margen que quiero" value={m} onChange={setM} suffix="%" hint="Sobre el precio de venta." /> : <Input label="Precio de venta" value={price} onChange={setPrice} suffix="€" />}
      </div>
      {r1 ? (
        <Result big={{ label: "Precio de venta (sin IVA)", value: <Money cents={r1.price} /> }} rows={[{ label: "Ganancia por unidad", value: <Money cents={r1.profit} />, tone: "good" }, { label: "Recargo sobre el coste", value: `${num(r1.markup, 1)} %` }]} />
      ) : r2 ? (
        <Result big={{ label: "Tu margen", value: <AnimatedValue value={r2.margin} format={(n) => `${num(n, 1)} %`} /> }} rows={[{ label: "Ganancia por unidad", value: <Money cents={r2.profit} />, tone: r2.profit >= 0 ? "good" : "bad" }, { label: "Recargo sobre el coste", value: `${num(r2.markup, 1)} %` }]} />
      ) : (
        <Invalid />
      )}
    </Grid>
  );
}

function PercentCard({ title, children, result }: { title: string; children: ReactNode; result: ReactNode }) {
  return (
    <Tilt3D className="h-full">
      <div className="relative h-full space-y-3 overflow-hidden rounded-2xl bg-gradient-to-br from-white via-slate-50 to-violet-50 p-4 shadow-[0_18px_40px_-20px_rgba(124,58,237,0.45)] ring-1 ring-slate-200">
        <span aria-hidden="true" className="tool-orb pointer-events-none absolute -right-10 -top-12 h-28 w-28 rounded-full bg-gradient-to-br from-violet-300/50 to-fuchsia-300/40 blur-2xl" />
        <h3 className="relative text-sm font-bold uppercase tracking-wider text-violet-700">{title}</h3>
        <div className="relative space-y-3">{children}</div>
        <div className="relative text-sm text-slate-600" style={{ transform: "translateZ(30px)" }} aria-live="polite">{result}</div>
      </div>
    </Tilt3D>
  );
}

export function PercentCalc() {
  const [a, setA] = useState("15");
  const [b, setB] = useState("200");
  const [c, setC] = useState("80");
  const [d, setD] = useState("100");
  const [e, setE] = useState("50");
  const [f, setF] = useState("20");
  const na = parseNumber(a), nb = parseNumber(b), nc = parseNumber(c), nd = parseNumber(d), ne = parseNumber(e), nf = parseNumber(f);
  const ch = nc !== null && nd !== null ? percentChange(nc, nd) : null;
  const wp = na !== null && nb !== null ? whatPercent(na, nb) : null;
  const disc = ne !== null && nf !== null ? ne - percentOf(nf, ne) : null;
  const inc = ne !== null && nf !== null ? ne + percentOf(nf, ne) : null;
  const orig = ne !== null && nf !== null && nf < 100 ? ne / (1 - nf / 100) : null;
  const big = "font-display text-2xl font-bold text-slate-900";
  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      <PercentCard
        title="Porcentaje de una cantidad"
        result={
          <>
            <p>
              El {a || "…"} % de {b || "…"} es <b className={big}>{na !== null && nb !== null ? <AnimatedValue value={percentOf(na, nb)} format={(n) => num(n)} /> : "…"}</b>
            </p>
            <p className="mt-1">
              {a || "…"} es el <b className="text-slate-900">{wp !== null ? <AnimatedValue value={wp} format={(n) => `${num(n)} %`} /> : "…"}</b> de {b || "…"}
            </p>
          </>
        }
      >
        <div className="grid grid-cols-2 gap-3">
          <Input label="Porcentaje" value={a} onChange={setA} suffix="%" />
          <Input label="de la cantidad" value={b} onChange={setB} />
        </div>
      </PercentCard>
      <PercentCard
        title="Descuento o subida"
        result={
          <>
            <p>
              Con un {f || "…"} % de descuento: <b className={big}>{disc !== null ? <AnimatedValue value={disc} format={(n) => num(n)} /> : "…"}</b>
            </p>
            <p className="mt-1">
              Con una subida del {f || "…"} %: <b className="text-slate-900">{inc !== null ? <AnimatedValue value={inc} format={(n) => num(n)} /> : "…"}</b>
            </p>
            <p className="mt-1">
              Si {e || "…"} ya tiene el descuento, el precio original era <b className="text-slate-900">{orig !== null ? <AnimatedValue value={orig} format={(n) => num(n)} /> : "…"}</b>
            </p>
          </>
        }
      >
        <div className="grid grid-cols-2 gap-3">
          <Input label="Precio o cantidad" value={e} onChange={setE} />
          <Input label="Porcentaje" value={f} onChange={setF} suffix="%" />
        </div>
      </PercentCard>
      <PercentCard
        title="Cuánto ha subido o bajado"
        result={
          <p>
            Variación:{" "}
            <b className={`font-display text-2xl font-bold ${ch !== null && ch < 0 ? "text-rose-600" : "text-emerald-700"}`}>{ch !== null ? <AnimatedValue value={ch} format={(n) => `${n > 0 ? "+" : ""}${num(n)} %`} /> : "…"}</b>
          </p>
        }
      >
        <div className="grid grid-cols-2 gap-3">
          <Input label="Antes" value={c} onChange={setC} />
          <Input label="Después" value={d} onChange={setD} />
        </div>
      </PercentCard>
    </div>
  );
}

export function LoanCalc() {
  const [amount, setAmount] = useState("10000");
  const [rate, setRate] = useState("6");
  const [years, setYears] = useState("3");
  const p = parseMoney(amount), r = parseNumber(rate), y = parseNumber(years);
  const res = p !== null && r !== null && y !== null && r >= 0 ? loanPayment(p, r, Math.round(y * 12)) : null;
  const share = res ? (res.interest / res.total) * 100 : 0;
  return (
    <Grid>
      <div className="space-y-4">
        <Input label="Importe del préstamo" value={amount} onChange={setAmount} suffix="€" />
        <Input label="Interés anual (TIN)" value={rate} onChange={setRate} suffix="%" />
        <Input label="Plazo" value={years} onChange={setYears} suffix="años" />
      </div>
      {res ? (
        <div className="space-y-3">
          <Result big={{ label: "Cuota mensual", value: <Money cents={res.payment} /> }} rows={[{ label: "Total a devolver", value: <Money cents={res.total} /> }, { label: "Intereses", value: <Money cents={res.interest} />, tone: "bad" }]} />
          <div className="h-3 overflow-hidden rounded-full bg-brand-100" aria-hidden="true">
            <motion.div className="h-full bg-rose-400" animate={{ width: `${share}%` }} transition={{ duration: 0.6, ease: EASE }} />
          </div>
          <p className="text-xs text-slate-500">En rojo, la parte que son intereses ({num(share, 1)} %). Cálculo orientativo (sistema francés, sin comisiones).</p>
        </div>
      ) : (
        <Invalid />
      )}
    </Grid>
  );
}

export function SavingsCalc() {
  const [initial, setInitial] = useState("1000");
  const [monthly, setMonthly] = useState("150");
  const [rate, setRate] = useState("5");
  const [years, setYears] = useState("10");
  const i = parseMoney(initial), m = parseMoney(monthly), r = parseNumber(rate), y = parseNumber(years);
  const res = i !== null && m !== null && r !== null && y !== null && y > 0 ? savingsGrowth(i, m, r, Math.round(y)) : null;
  const max = res ? Math.max(...res.points.map((p) => p.value), 1) : 1;
  return (
    <Grid>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Dinero inicial" value={initial} onChange={setInitial} suffix="€" />
        <Input label="Aportación mensual" value={monthly} onChange={setMonthly} suffix="€" />
        <Input label="Rentabilidad anual" value={rate} onChange={setRate} suffix="%" />
        <Input label="Años" value={years} onChange={setYears} suffix="años" />
      </div>
      {res ? (
        <div className="space-y-3">
          <Result big={{ label: `Tendrás en ${Math.round(y!)} años`, value: <Money cents={res.final} /> }} rows={[{ label: "Lo que aportas", value: <Money cents={res.contributed} /> }, { label: "Lo que ganan tus ahorros", value: <Money cents={res.gains} />, tone: "good" }]} />
          <div className="flex h-32 items-end gap-1 rounded-2xl bg-white p-3 ring-1 ring-slate-200" role="img" aria-label={`Crecimiento año a año hasta ${money(res.final)}`}>
            {res.points.slice(1).map((p, idx) => (
              <div key={p.year} className="relative flex h-full flex-1 items-end" title={`Año ${p.year}: ${money(p.value)}`}>
                <motion.span className="absolute bottom-0 w-full rounded-t bg-emerald-400" initial={{ height: 0 }} animate={{ height: `${(p.value / max) * 100}%` }} transition={{ duration: 0.6, delay: idx * 0.02, ease: EASE }} />
                <motion.span className="absolute bottom-0 w-full rounded-t bg-brand-500" initial={{ height: 0 }} animate={{ height: `${(p.contributed / max) * 100}%` }} transition={{ duration: 0.6, delay: idx * 0.02, ease: EASE }} />
              </div>
            ))}
          </div>
          <p className="flex gap-4 text-xs text-slate-500">
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-brand-500" />Aportado</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-emerald-400" />Rentabilidad</span>
            <span>· Orientativo: la rentabilidad no está garantizada.</span>
          </p>
        </div>
      ) : (
        <Invalid />
      )}
    </Grid>
  );
}

export function DatesCalc() {
  const today = new Date().toISOString().slice(0, 10);
  const [start, setStart] = useState(today);
  const [days, setDays] = useState("30");
  const [business, setBusiness] = useState(false);
  const [a, setA] = useState(today);
  const [b, setB] = useState(addDays(today, 60));
  const n = parseNumber(days);
  const due = start && n !== null ? addDays(start, Math.round(n), business) : null;
  const between = a && b ? daysBetween(a, b) : null;
  const fmt = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" });
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <div className="space-y-3 rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200">
        <p className="font-semibold text-slate-900">Vencimiento de una factura</p>
        <Input label="Fecha de la factura" value={start} onChange={setStart} type="date" />
        <Chips label="Plazo" options={["15", "30", "45", "60", "90"] as const} value={days as "30"} onChange={setDays} format={(v) => `${v} días`} />
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" checked={business} onChange={(e) => setBusiness(e.target.checked)} className="accent-brand-600" /> Contar solo días laborables
        </label>
        {due && (
          <p className="text-sm text-slate-600" aria-live="polite">
            Vence el <b className="text-slate-900">{weekdayOf(due)}, {fmt(due)}</b>
          </p>
        )}
        <p className="text-xs text-slate-500">En España, el plazo máximo de pago entre empresas es de 60 días.</p>
      </div>
      <div className="space-y-3 rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200">
        <p className="font-semibold text-slate-900">Días entre dos fechas</p>
        <div className="grid grid-cols-2 gap-3">
          <Input label="Desde" value={a} onChange={setA} type="date" />
          <Input label="Hasta" value={b} onChange={setB} type="date" />
        </div>
        {between && (
          <p className="text-sm text-slate-600" aria-live="polite">
            <b className="text-slate-900"><AnimatedValue value={between.natural} format={(x) => num(Math.round(x), 0)} /> días naturales</b> · <AnimatedValue value={between.business} format={(x) => num(Math.round(x), 0)} /> laborables (sin festivos)
          </p>
        )}
      </div>
    </div>
  );
}

export function LateCalc() {
  const today = new Date().toISOString().slice(0, 10);
  const [amount, setAmount] = useState("1210");
  const [due, setDue] = useState(addDays(today, -45));
  const [pay, setPay] = useState(today);
  const [rate, setRate] = useState(String(LATE_RATE.rate).replace(".", ","));
  const cents = parseMoney(amount);
  const r = parseNumber(rate);
  const res = cents !== null && cents > 0 && r !== null && r >= 0 && due && pay ? lateInterest(cents, due, pay, r) : null;
  return (
    <Grid>
      <div className="space-y-4">
        <Input label="Importe de la factura (con IVA)" value={amount} onChange={setAmount} suffix="€" />
        <div className="grid grid-cols-2 gap-3">
          <Input label="Fecha de vencimiento" value={due} onChange={setDue} type="date" />
          <Input label="Fecha de pago (o hoy)" value={pay} onChange={setPay} type="date" />
        </div>
        <Input label="Tipo de interés de demora" value={rate} onChange={setRate} suffix="%" hint={`${String(LATE_RATE.rate).replace(".", ",")} % en el ${LATE_RATE.period} (BCE + 8 puntos). Si el retraso abarca varios semestres, el tipo puede cambiar.`} />
      </div>
      {res ? (
        <Result
          big={{ label: "Puedes reclamar", value: <Money cents={res.total} /> }}
          rows={[
            { label: "Días de retraso", value: num(res.days, 0) },
            { label: "Factura", value: <Money cents={cents as number} /> },
            { label: "Intereses de demora", value: <Money cents={res.interest} />, tone: "bad" },
            { label: "Costes de cobro (fijo)", value: <Money cents={res.fee} />, tone: "bad" },
          ]}
        />
      ) : (
        <p className="text-sm text-slate-500">Escribe el importe y las fechas.</p>
      )}
    </Grid>
  );
}

export function SurchargeCalc() {
  const today = new Date().toISOString().slice(0, 10);
  const [amount, setAmount] = useState("850");
  const [deadline, setDeadline] = useState("2026-10-20");
  const [filed, setFiled] = useState(today);
  const cents = parseMoney(amount);
  const r = cents !== null && cents >= 0 && deadline && filed ? lateFilingSurcharge(cents, deadline, filed) : null;
  const fmt = (n: number) => `${num(n, 0)} ${n === 1 ? "mes" : "meses"}`;
  return (
    <Grid>
      <div className="space-y-4">
        <Input label="Importe a ingresar del modelo" value={amount} onChange={setAmount} suffix="€" hint="Lo que te sale a pagar en el 303, 130, 111, 115… Si te sale a devolver o cero, no hay recargo." />
        <div className="grid grid-cols-2 gap-3">
          <Input label="Fin del plazo" value={deadline} onChange={setDeadline} type="date" hint="Por ejemplo, el 20 de octubre para el 3T." />
          <Input label="Día en que lo presentas" value={filed} onChange={setFiled} type="date" />
        </div>
      </div>
      {r && cents !== null ? (
        r.late ? (
          <Result
            big={{ label: `Recargo del ${r.pct} %`, value: <Money cents={r.surcharge} /> }}
            rows={[
              { label: "Meses completos de retraso", value: fmt(r.months) },
              { label: "Si lo pagas en plazo (−25 %)", value: <Money cents={r.reduced} />, tone: "good" },
              { label: "Total a pagar con el recargo reducido", value: <Money cents={cents + r.reduced} /> },
              ...(r.interest ? [{ label: "Además: intereses de demora", value: "desde el mes 12", tone: "bad" as const }] : []),
            ]}
          />
        ) : (
          <p className="rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-800 ring-1 ring-emerald-200">Estás en plazo: no hay recargo.</p>
        )
      ) : (
        <Invalid />
      )}
    </Grid>
  );
}

const Q303_YEAR = 2027;
const Q303_MONTH = { "1T": 4, "2T": 7, "3T": 10 } as const;
/** Último día del 303 de cada trimestre (el 4T se presenta hasta el 30 de enero del año siguiente). */
function q303Deadline(q: "1T" | "2T" | "3T" | "4T") {
  const iso = q === "4T" ? nextBusinessDay(Q303_YEAR + 1, 1, 30) : nextBusinessDay(Q303_YEAR, Q303_MONTH[q], 20);
  const d = new Date(`${iso}T12:00:00Z`);
  return `hasta el ${d.toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}`;
}

/** Barra 3D: del IVA cobrado, cuánto se va en lo soportado, la compensación y lo que pagas. */
function Vat303Bar({ charged, deductible, carryOver }: { charged: number; deductible: number; carryOver: number }) {
  const ded = Math.min(deductible, charged);
  const comp = Math.min(carryOver, charged - ded);
  const pay = Math.max(0, charged - ded - comp);
  const parts = [
    { k: "soportado", v: ded, c: "from-emerald-500 to-emerald-400", l: "Lo recuperas (soportado)" },
    { k: "comp", v: comp, c: "from-sky-500 to-sky-400", l: "Compensas" },
    { k: "pagar", v: pay, c: "from-indigo-600 to-violet-500", l: "Pagas a Hacienda" },
  ].filter((x) => x.v > 0);
  return (
    <div className="rounded-2xl bg-slate-50 p-3 ring-1 ring-slate-200">
      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Qué pasa con el IVA que has cobrado</p>
      <div className="mt-2 flex h-7 overflow-hidden rounded-lg shadow-[0_4px_0_0_#cbd5e1]" style={{ perspective: 500 }}>
        {parts.map((x) => (
          <motion.div
            key={x.k}
            layout
            initial={false}
            animate={{ flexGrow: x.v }}
            transition={{ type: "spring", stiffness: 160, damping: 22 }}
            whileHover={{ rotateX: 18, y: -2 }}
            className={`h-full min-w-[6px] bg-gradient-to-b ${x.c}`}
            style={{ flexBasis: 0 }}
            title={`${x.l}: ${money(x.v)}`}
          />
        ))}
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-600">
        {parts.map((x) => (
          <li key={x.k} className="flex items-center gap-1.5">
            <span className={`h-2.5 w-2.5 rounded-sm bg-gradient-to-b ${x.c}`} />
            {x.l}: <b className="text-slate-800">{money(x.v)}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Vat303Calc() {
  const [b21, setB21] = useState("6000");
  const [b10, setB10] = useState("0");
  const [b4, setB4] = useState("0");
  const [sop, setSop] = useState("420");
  const [comp, setComp] = useState("0");
  const [q, setQ] = useState<"1T" | "2T" | "3T" | "4T">("1T");
  const vals = [b21, b10, b4, sop, comp].map((v) => (v.trim() === "" ? 0 : parseMoney(v)));
  const ok = vals.every((v) => v !== null && v >= 0);
  const [v21, v10, v4, vs, vc] = vals as number[];
  const r = ok ? vat303({ sales: [{ base: v21, rate: 21 }, { base: v10, rate: 10 }, { base: v4, rate: 4 }], deductibleVat: vs, carryOver: vc }) : null;
  return (
    <Grid>
      <div className="space-y-4">
        <p className="text-sm font-semibold text-slate-900">Lo que has facturado en el trimestre (bases, sin IVA)</p>
        <div className="grid grid-cols-3 gap-3">
          <Input label="Al 21 %" value={b21} onChange={setB21} suffix="€" />
          <Input label="Al 10 %" value={b10} onChange={setB10} suffix="€" />
          <Input label="Al 4 %" value={b4} onChange={setB4} suffix="€" />
        </div>
        <Input label="IVA de tus gastos (soportado)" value={sop} onChange={setSop} suffix="€" hint="La suma del IVA de las facturas de tus compras y gastos del negocio del trimestre." />
        <Input label="A compensar de trimestres anteriores" value={comp} onChange={setComp} suffix="€" hint="Si en otro 303 te salió negativo, ese importe se resta aquí." />
        <Chips label={`Trimestre de ${Q303_YEAR}`} options={["1T", "2T", "3T", "4T"] as const} value={q} onChange={setQ} format={(v) => v} />
        {r && r.charged > 0 && <Vat303Bar charged={r.charged} deductible={r.deductible} carryOver={r.carryOver} />}
      </div>
      {r ? (
        <Result
          big={{ label: r.result > 0 ? "A ingresar a Hacienda" : r.result < 0 ? (q === "4T" ? "A devolver o compensar" : "A compensar en el siguiente trimestre") : "Resultado", value: <Money cents={Math.abs(r.result)} /> }}
          rows={[
            { label: "Plazo para presentarlo", value: q303Deadline(q) },
            ...r.lines.filter((l) => l.base > 0).map((l) => ({ label: `IVA repercutido ${l.rate} %`, value: <Money cents={l.vat} /> })),
            { label: "Total IVA repercutido", value: <Money cents={r.charged} /> },
            { label: "− IVA soportado deducible", value: <>−<Money cents={r.deductible} /></>, tone: "good" as const },
            ...(r.carryOver ? [{ label: "− A compensar de antes", value: <>−<Money cents={r.carryOver} /></>, tone: "good" as const }] : []),
          ]}
        />
      ) : (
        <Invalid />
      )}
    </Grid>
  );
}

export function Irpf130Calc() {
  const [inc, setInc] = useState("15000");
  const [exp, setExp] = useState("4000");
  const [ret, setRet] = useState("0");
  const [prev, setPrev] = useState("0");
  const [ded, setDed] = useState<(typeof DEDUCTION_130)[number]["id"]>("no");
  const vals = [inc, exp, ret, prev].map((v) => (v.trim() === "" ? 0 : parseMoney(v)));
  const ok = vals.every((v) => v !== null && v >= 0);
  const [vi, ve, vr, vp] = vals as number[];
  const r = ok ? irpf130({ income: vi, expenses: ve, withholdings: vr, previousPayments: vp, deduction: DEDUCTION_130.find((d) => d.id === ded)!.cents }) : null;
  return (
    <Grid>
      <div className="space-y-4">
        <p className="text-sm font-semibold text-slate-900">Datos acumulados desde el 1 de enero hasta el final del trimestre</p>
        <Input label="Ingresos (sin IVA)" value={inc} onChange={setInc} suffix="€" />
        <Input label="Gastos deducibles (sin IVA)" value={exp} onChange={setExp} suffix="€" hint="Incluye la cuota de autónomos." />
        <Input label="Retenciones de IRPF que te han hecho" value={ret} onChange={setRet} suffix="€" hint="Las de tus facturas con retención (15 % o 7 %)." />
        <Input label="Pagado en los 130 anteriores de este año" value={prev} onChange={setPrev} suffix="€" />
        <Chips label="Rendimiento neto del año pasado" options={DEDUCTION_130.map((d) => d.id)} value={ded} onChange={setDed} format={(v) => DEDUCTION_130.find((d) => d.id === v)!.label} />
      </div>
      {r ? (
        <Result
          big={{ label: r.toPay > 0 ? "A ingresar este trimestre" : "Resultado (no pagas nada)", value: <Money cents={r.toPay} /> }}
          rows={[
            { label: "Rendimiento neto (ingresos − gastos)", value: <Money cents={r.profit} />, tone: r.profit < 0 ? "bad" : undefined },
            { label: "20 % del rendimiento", value: <Money cents={r.twentyPct} /> },
            ...(r.withholdings ? [{ label: "− Retenciones", value: <>−<Money cents={r.withholdings} /></>, tone: "good" as const }] : []),
            ...(r.previousPayments ? [{ label: "− Pagos de trimestres anteriores", value: <>−<Money cents={r.previousPayments} /></>, tone: "good" as const }] : []),
            ...(r.deduction ? [{ label: "− Deducción por rendimientos bajos", value: <>−<Money cents={r.deduction} /></>, tone: "good" as const }] : []),
          ]}
        />
      ) : (
        <Invalid />
      )}
    </Grid>
  );
}

/** Escala de los 15 tramos: barras en 3D con la cuota de cada uno; pulsar uno pone un importe de ese tramo. */
function TramoScale({ current, onPick }: { current: number; onPick: (eurMes: number) => void }) {
  const max = TRAMOS[TRAMOS.length - 1].base;
  return (
    <div className="rounded-2xl bg-slate-50 p-3 ring-1 ring-slate-200">
      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Tu tramo en la escala</p>
      <div className="mt-3 flex h-24 items-end gap-1" style={{ perspective: 600 }}>
        {TRAMOS.map((t, i) => {
          const n = i + 1;
          const on = n === current;
          const desde = i === 0 ? 0 : TRAMOS[i - 1].hasta;
          const mid = t.hasta === Infinity ? 7000 : Math.round(((desde + t.hasta) / 2) / (1 - GASTOS_GENERICOS / 100));
          return (
            <motion.button
              key={n}
              type="button"
              onClick={() => onPick(mid)}
              aria-label={`Tramo ${n}: cuota de unos ${money(Math.round(t.base * CUOTA_RATE))} al mes`}
              title={`Tramo ${n} · ${money(Math.round(t.base * CUOTA_RATE))}/mes`}
              whileHover={{ y: -3, rotateX: 12 }}
              whileTap={{ y: 2, scale: 0.9 }}
              animate={{ scaleY: on ? 1.06 : 1 }}
              style={{ height: `${Math.max(18, (t.base / max) * 100)}%`, transformOrigin: "bottom" }}
              className={`flex-1 rounded-t-md ${on ? "bg-gradient-to-t from-orange-600 to-amber-400 shadow-[0_3px_0_0_#9a3412]" : "bg-gradient-to-t from-slate-300 to-slate-200 shadow-[0_3px_0_0_#94a3b8] hover:from-orange-300 hover:to-amber-200"}`}
            />
          );
        })}
      </div>
      <div className="mt-1.5 flex justify-between text-[11px] text-slate-500">
        <span>Tramo 1</span>
        <span className="font-semibold text-orange-700">Estás en el {current}</span>
        <span>Tramo 15</span>
      </div>
    </div>
  );
}

export function CuotaCalc() {
  const [net, setNet] = useState("1500");
  const cents = parseMoney(net);
  const r = cents === null || cents < 0 ? null : cuotaAutonomos(cents);
  const eurN = (n: number) => num(n, 2);
  return (
    <Grid>
      <div className="space-y-4">
        <Input label="Lo que ganas al mes (ingresos − gastos)" value={net} onChange={setNet} suffix="€" hint="Rendimiento neto medio mensual, sin restar la propia cuota de autónomos." />
        <p className="text-xs text-slate-500">
          Se resta un {GASTOS_GENERICOS} % por gastos genéricos y se busca tu tramo. Tipo de cotización {CUOTA_YEAR}: {num(CUOTA_RATE, 1)} % sobre la base mínima del tramo.
        </p>
        {r && <TramoScale current={r.tramo} onPick={(eurMes) => setNet(String(eurMes))} />}
        <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900 ring-1 ring-amber-200">
          🆕 Si te das de alta por primera vez (o no has sido autónomo en los últimos 2 años), pagas la tarifa plana de {money(TARIFA_PLANA_CENTS)} al mes durante 12 meses.
        </p>
      </div>
      {r ? (
        <Result
          big={{ label: `Cuota mínima al mes en ${CUOTA_YEAR}`, value: <Money cents={r.cuota} /> }}
          rows={[
            { label: "Rendimiento computable", value: <Money cents={r.computable} /> },
            { label: "Tu tramo", value: `${r.tramo} de 15 (tabla ${r.tabla})` },
            { label: "Ingresos del tramo", value: r.hasta === Infinity ? `más de ${eurN(r.desde)} €` : `${eurN(r.desde)} – ${eurN(r.hasta)} €` },
            { label: "Base mínima de cotización", value: <Money cents={r.base} /> },
            { label: "Al año", value: <Money cents={r.anual} />, tone: "muted" },
            ...(r.hasta !== Infinity
              ? [{ label: "Para subir al tramo siguiente", value: `+${money(Math.max(1, Math.round((r.hasta / (1 - GASTOS_GENERICOS / 100)) * 100 - (cents ?? 0))))}/mes`, tone: "muted" as const }]
              : []),
          ]}
        />
      ) : (
        <Invalid />
      )}
    </Grid>
  );
}

export function NetoCalc() {
  const [inc, setInc] = useState("30000");
  const [exp, setExp] = useState("5000");
  const [cuota, setCuota] = useState("");
  const vi = parseMoney(inc);
  const ve = exp.trim() ? parseMoney(exp) : 0;
  const auto = vi !== null && ve !== null ? cuotaAutonomos(Math.round((vi - ve) / 12)).cuota : null;
  const vc = cuota.trim() ? parseMoney(cuota) : auto;
  const r = vi !== null && ve !== null && vc !== null && vi >= 0 && ve >= 0 && vc >= 0 ? sueldoNetoAutonomo({ ingresos: vi, gastos: ve, cuotaMensual: vc }) : null;
  return (
    <Grid>
      <div className="space-y-4">
        <Input label="Lo que facturas al año (sin IVA)" value={inc} onChange={setInc} suffix="€" />
        <Input label="Gastos del negocio al año (sin IVA)" value={exp} onChange={setExp} suffix="€" hint="Sin contar la cuota de autónomos." />
        <Input label="Cuota de autónomos al mes" value={cuota} onChange={setCuota} suffix="€" hint={auto !== null ? `Vacío = la de tu tramo (${money(auto)}). Pon 80 si tienes tarifa plana.` : undefined} />
      </div>
      {r ? (
        <Result
          big={{ label: "Te queda limpio al mes (aprox.)", value: <Money cents={r.netoMensual} /> }}
          rows={[
            { label: "Ingresos − gastos", value: <Money cents={(vi ?? 0) - (ve ?? 0)} /> },
            { label: "− Cuota de autónomos (año)", value: <>−<Money cents={r.cuotaAnual} /></>, tone: "bad" },
            { label: "= Rendimiento neto", value: <Money cents={r.rendimiento} /> },
            { label: `− IRPF estimado (${num(r.tipoEfectivo, 1)} % efectivo)`, value: <>−<Money cents={r.irpf} /></>, tone: "bad" },
            { label: "Te queda limpio al año", value: <Money cents={r.netoAnual} />, tone: "good" },
          ]}
        />
      ) : (
        <Invalid />
      )}
    </Grid>
  );
}

export function FiscalCalendar() {
  const thisYear = new Date().getFullYear();
  const [year, setYear] = useState(thisYear + (new Date().getMonth() === 11 ? 1 : 0));
  const dates = fiscalCalendar(year);
  const today = new Date().toISOString().slice(0, 10);
  const fmt = new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
  function download() {
    const ics = buildIcs(
      dates.map((d, i) => ({
        uid: `fiscal-${year}-${i}`,
        title: d.title,
        description: `${d.detail}\n\nCalcula tus modelos gratis en https://masquedf.es/herramientas-gratis`,
        start: new Date(`${d.date}T00:00:00Z`),
        allDay: true,
        alarmMinutesBefore: 5 * 24 * 60,
      })),
    );
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `calendario-fiscal-autonomos-${year}.ics` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <div className="space-y-5">
      <Chips label="Año" options={[thisYear, thisYear + 1] as const} value={year} onChange={setYear} format={(v) => String(v)} />
      <ol className="space-y-3">
        {dates.map((d) => (
          <li key={d.date + d.title} className={`flex gap-4 rounded-2xl p-4 ring-1 ${d.date < today ? "bg-slate-50 text-slate-400 ring-slate-100" : "bg-white ring-slate-200"}`}>
            <div className="w-14 shrink-0 text-center">
              <p className="text-2xl font-bold leading-none text-brand-700">{Number(d.date.slice(8))}</p>
              <p className="text-xs uppercase text-slate-500">{new Intl.DateTimeFormat("es-ES", { month: "short", timeZone: "UTC" }).format(new Date(`${d.date}T00:00:00Z`))}</p>
            </div>
            <div>
              <p className="font-semibold text-slate-900">{d.title}</p>
              <p className="text-sm text-slate-600">Hasta el {fmt.format(new Date(`${d.date}T00:00:00Z`))}. {d.detail}</p>
            </div>
          </li>
        ))}
      </ol>
      <button type="button" onClick={download} data-track="Calendario fiscal (.ics)" className="w-full rounded-xl bg-brand-600 px-5 py-3 font-semibold text-white transition hover:bg-brand-700 sm:w-auto">
        📅 Añadir a mi calendario (Google, Apple, Outlook)
      </button>
      <p className="text-xs text-slate-500">Descarga un archivo con todas las fechas y un aviso 5 días antes de cada una. Si un plazo acaba en fin de semana, pasa al lunes siguiente.</p>
    </div>
  );
}

const Grid = ({ children }: { children: ReactNode }) => <div className="grid gap-6 lg:grid-cols-2 lg:items-start">{children}</div>;

/* ---------- Selector ---------- */

const CALCS = [
  { id: "iva", title: "IVA", text: "Añade o quita el IVA", emoji: "％", color: "from-brand-500 to-indigo-400", el: <VatCalc /> },
  { id: "factura", title: "Factura con IRPF", text: "Cuánto cobras de verdad", emoji: "🧾", color: "from-fuchsia-500 to-pink-400", el: <InvoiceCalc /> },
  { id: "tarifa", title: "Precio por hora", text: "Cuánto deberías cobrar", emoji: "⏱", color: "from-amber-500 to-orange-400", el: <RateCalc /> },
  { id: "303", title: "Modelo 303", text: "IVA del trimestre", emoji: "🧮", color: "from-indigo-500 to-blue-400", el: <Vat303Calc /> },
  { id: "130", title: "Modelo 130", text: "Pago de IRPF trimestral", emoji: "📑", color: "from-teal-500 to-emerald-400", el: <Irpf130Calc /> },
  { id: "cuota", title: "Cuota de autónomos", text: `Tu tramo en ${CUOTA_YEAR}`, emoji: "🧾", color: "from-orange-500 to-amber-400", el: <CuotaCalc /> },
  { id: "neto", title: "Sueldo neto", text: "Lo que te queda limpio", emoji: "💶", color: "from-green-600 to-emerald-400", el: <NetoCalc /> },
  { id: "margen", title: "Margen y precio", text: "A cuánto vender", emoji: "🏷", color: "from-emerald-500 to-teal-400", el: <MarginCalc /> },
  { id: "fechas", title: "Plazos y fechas", text: "Vencimientos y días", emoji: "📅", color: "from-sky-500 to-cyan-400", el: <DatesCalc /> },
  { id: "porcentajes", title: "Porcentajes", text: "Descuentos y subidas", emoji: "↗", color: "from-violet-500 to-purple-400", el: <PercentCalc /> },
  { id: "prestamo", title: "Préstamo", text: "Cuota mensual", emoji: "🏦", color: "from-rose-500 to-red-400", el: <LoanCalc /> },
  { id: "ahorro", title: "Ahorro", text: "Interés compuesto", emoji: "🌱", color: "from-lime-500 to-green-400", el: <SavingsCalc /> },
] as const;

export function Calculators() {
  const [active, setActive] = useState<(typeof CALCS)[number]["id"]>("iva");
  const current = CALCS.find((c) => c.id === active)!;
  return (
    <div className="tool-press space-y-6">
      <LayoutGroup id="calcs">
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Calculadoras">
          {CALCS.map((c, i) => (
            <motion.li key={c.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04, ease: EASE, duration: 0.45 }}>
              <button
                type="button"
                aria-pressed={active === c.id}
                onClick={() => setActive(c.id)}
                className={`group relative flex h-full w-full items-center gap-2.5 overflow-hidden rounded-2xl border p-2.5 sm:gap-3 sm:p-3 text-left transition-all ${active === c.id ? "border-transparent text-white shadow-lg" : "border-slate-200 bg-white hover:-translate-y-0.5 hover:shadow-md"}`}
              >
                {active === c.id && <motion.span layoutId="calc-active" className={`absolute inset-0 bg-gradient-to-br ${c.color}`} transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                <span className={`relative grid h-9 w-9 shrink-0 place-items-center rounded-xl text-base sm:h-10 sm:w-10 sm:text-lg ${active === c.id ? "bg-white/20" : `bg-gradient-to-br ${c.color} text-white`}`} aria-hidden="true">
                  {c.emoji}
                </span>
                <span className="relative min-w-0">
                  <span className="block text-sm font-bold leading-tight sm:truncate">{c.title}</span>
                  <span className={`mt-0.5 block text-xs leading-snug line-clamp-2 sm:truncate ${active === c.id ? "text-white/85" : "text-slate-500"}`}>{c.text}</span>
                </span>
              </button>
            </motion.li>
          ))}
        </ul>
      </LayoutGroup>
      <AnimatePresence mode="wait">
        <motion.section
          key={current.id}
          initial={{ opacity: 0, y: 14, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
          transition={{ duration: 0.35, ease: EASE }}
          className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
          aria-labelledby="calc-titulo"
        >
          <h2 id="calc-titulo" className="mb-5 font-display text-2xl font-bold text-slate-900">
            {current.title}
          </h2>
          {current.el}
        </motion.section>
      </AnimatePresence>
      <p className="text-xs text-slate-500">Resultados orientativos. Para decisiones fiscales, consulta con tu gestoría.</p>
    </div>
  );
}

/* ---------- ¿Cuánto me queda de una factura? (con imagen para compartir) ---------- */

const QUEDA_URL = "masquedf.es/herramientas-gratis/cuanto-me-queda-de-una-factura";

export function QuedaCalc() {
  const [amount, setAmount] = useState("1000");
  const [vat, setVat] = useState<number>(21);
  const [ret, setRet] = useState<number>(15);
  const [monthly, setMonthly] = useState("2500");
  const [gastosPct, setGastosPct] = useState<number>(10);
  const [cuota, setCuota] = useState("");
  const [img, setImg] = useState<string | null>(null);
  const [canShareFile, setCanShareFile] = useState(false);
  const canvas = useRef<HTMLCanvasElement | null>(null);

  const base = parseMoney(amount);
  const mensual = parseMoney(monthly);
  const vc = cuota.trim() ? parseMoney(cuota) : null;
  const ok = base !== null && base > 0 && mensual !== null && mensual > 0 && (cuota.trim() === "" || (vc !== null && vc >= 0));
  const r = ok ? facturaQueda({ base, vat, retencion: ret, mensual, gastosPct, cuotaMensual: vc }) : null;

  useEffect(() => {
    if (!r) return;
    let cancel = false;
    const t = setTimeout(async () => {
      await document.fonts?.ready;
      if (cancel) return;
      const c = canvas.current ?? document.createElement("canvas");
      canvas.current = c;
      drawShareCard(c, r, QUEDA_URL);
      setImg(c.toDataURL("image/png"));
    }, 250);
    return () => {
      cancel = true;
      clearTimeout(t);
    };
    // r cambia en cada render; dependemos de sus cifras.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [r?.base, r?.queda, r?.irpf, r?.cuota, r?.gastos, r?.iva]);

  useEffect(() => {
    try {
      const f = new File([new Blob(["x"], { type: "image/png" })], "x.png", { type: "image/png" });
      const id = requestAnimationFrame(() => setCanShareFile(Boolean(navigator.canShare?.({ files: [f] }))));
      return () => cancelAnimationFrame(id);
    } catch {
      /* sin Web Share */
    }
  }, []);

  async function blob(): Promise<Blob | null> {
    const c = canvas.current;
    if (!c) return null;
    return new Promise((res) => c.toBlob((b) => res(b), "image/png"));
  }
  async function download() {
    const b = await blob();
    if (!b) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(b);
    a.download = "lo-que-me-queda-de-una-factura.png";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  async function share() {
    const b = await blob();
    if (!b || !r) return;
    const file = new File([b], "lo-que-me-queda-de-una-factura.png", { type: "image/png" });
    try {
      await navigator.share({ files: [file], text: `De una factura de ${money(r.base)} me quedan ${money(r.queda)} 🥲 ¿Y a ti? https://${QUEDA_URL}` });
    } catch {
      /* cancelado */
    }
  }

  return (
    <div className="space-y-8">
      <Grid>
        <div className="space-y-4">
          <Input label="Base de la factura (sin IVA)" value={amount} onChange={setAmount} suffix="€" />
          <Chips label="IVA" options={IVA_RATES} value={vat as 21} onChange={setVat} />
          <Chips label="Retención IRPF del cliente" options={IRPF_RATES} value={ret as 15} onChange={setRet} />
          <Input label="Lo que facturas al mes, más o menos (sin IVA)" value={monthly} onChange={setMonthly} suffix="€" hint="Sirve para calcular tu IRPF y tu cuota de autónomos." />
          <Chips label="Gastos del negocio" options={[0, 5, 10, 20, 30] as const} value={gastosPct as 10} onChange={setGastosPct} />
          <Input label="Cuota de autónomos al mes" value={cuota} onChange={setCuota} suffix="€" hint={r ? `Vacío = la de tu tramo (${money(r.cuotaMes)}). Pon 80 si tienes tarifa plana.` : undefined} />
        </div>
        {r ? (
          <Result
            big={{ label: `De ${money(r.base)} te quedan (${num(r.pct, 0)} %)`, value: <Money cents={r.queda} /> }}
            rows={[
              { label: "Te ingresa el cliente", value: <Money cents={r.cobras} /> },
              { label: `− IVA ${vat} % (para el 303)`, value: <>−<Money cents={r.iva} /></>, tone: "muted" },
              { label: `− Gastos (${gastosPct} %)`, value: <>−<Money cents={r.gastos} /></>, tone: "bad" },
              { label: "− Parte de la cuota de autónomos", value: <>−<Money cents={r.cuota} /></>, tone: "bad" },
              { label: `− IRPF (${num(r.tipoEfectivo, 1)} % efectivo)`, value: <>−<Money cents={r.irpf} /></>, tone: "bad" },
              ...(ret ? [{ label: "· ya te lo retuvo el cliente", value: <Money cents={Math.min(r.retenido, r.irpf)} />, tone: "muted" as const }] : []),
              { label: "· aparta para Hacienda (IRPF)", value: <Money cents={r.irpfApartar} />, tone: "muted" },
              { label: "Lo que es tuyo de verdad", value: <Money cents={r.queda} />, tone: "good" },
            ]}
          />
        ) : (
          <Invalid />
        )}
      </Grid>

      {r && img && (
        <div className="grid items-center gap-6 rounded-3xl bg-gradient-to-br from-brand-50 via-white to-fuchsia-50 p-5 ring-1 ring-brand-100 sm:grid-cols-[minmax(0,280px)_1fr] sm:p-7">
          <Tilt3D>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img} alt={`Imagen para compartir: de una factura de ${money(r.base)} me quedan ${money(r.queda)}`} className="w-full rounded-2xl shadow-[0_24px_50px_-20px_rgba(76,29,149,0.6)]" />
          </Tilt3D>
          <div>
            <p className="font-display text-2xl font-bold text-slate-900">Tu imagen para compartir 📸</p>
            <p className="mt-2 text-slate-600">
              Súbela a tus stories, TikTok o al grupo de autónomos y pregunta: «¿Y a ti cuánto te queda?». Se actualiza sola con tus cifras.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {canShareFile && (
                <motion.button type="button" onClick={share} data-track="Queda: compartir imagen" whileHover={{ y: -2 }} whileTap={{ y: 2, scale: 0.96 }}
                  className="rounded-xl bg-gradient-to-b from-brand-500 to-brand-700 px-5 py-3 font-semibold text-white shadow-[0_4px_0_0_#3730a3]">
                  Compartir imagen
                </motion.button>
              )}
              <motion.button type="button" onClick={download} data-track="Queda: descargar imagen" whileHover={{ y: -2 }} whileTap={{ y: 2, scale: 0.96 }}
                className={`rounded-xl px-5 py-3 font-semibold shadow-[0_4px_0_0_#cbd5e1] ring-1 ring-slate-200 ${canShareFile ? "bg-white text-slate-800" : "bg-gradient-to-b from-brand-500 to-brand-700 text-white shadow-[0_4px_0_0_#3730a3] ring-brand-600"}`}>
                Descargar imagen
              </motion.button>
              <a href={`https://wa.me/?text=${encodeURIComponent(`De una factura de ${money(r.base)} me quedan ${money(r.queda)} 🥲 ¿Y a ti? Calcúlalo gratis: https://${QUEDA_URL}`)}`}
                target="_blank" rel="noopener noreferrer" data-track="Queda: WhatsApp"
                className="tool-press rounded-xl bg-emerald-500 px-5 py-3 font-semibold text-white shadow-[0_4px_0_0_#047857] hover:bg-emerald-600">
                Enviar por WhatsApp
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- ¿Autónomo o asalariado? ---------- */

type Seg = { label: string; value: number; color: string };

/** Columna 3D apilada: cara frontal con los tramos y un lateral más oscuro. */
function Column3D({ title, segs, max, accent }: { title: string; segs: Seg[]; max: number; accent: string }) {
  const H = 300;
  const total = segs.reduce((n, s) => n + Math.max(0, s.value), 0);
  return (
    <div className="flex flex-col items-center">
      <div style={{ perspective: 800, height: H + 30 }} className="flex items-end">
        <motion.div
          className="relative w-28 sm:w-32"
          style={{ transformStyle: "preserve-3d", rotateY: -22, rotateX: 6 }}
          initial={{ scaleY: 0.2, opacity: 0 }}
          animate={{ scaleY: 1, opacity: 1, height: Math.max(24, (total / max) * H) }}
          transition={{ type: "spring", stiffness: 120, damping: 16 }}
        >
          <div className="absolute inset-0 flex flex-col-reverse overflow-hidden rounded-t-xl shadow-[0_20px_40px_-15px_rgba(15,23,42,0.5)]">
            {segs.map((s) => (
              <motion.div key={s.label} title={`${s.label}: ${money(s.value)}`} className="relative w-full" style={{ background: s.color }}
                animate={{ height: `${total > 0 ? (Math.max(0, s.value) / total) * 100 : 0}%` }} transition={{ type: "spring", stiffness: 140, damping: 20 }}>
                <span className="absolute inset-0 bg-gradient-to-r from-white/30 to-transparent" />
              </motion.div>
            ))}
          </div>
          <div aria-hidden="true" className="absolute right-0 top-0 h-full w-5 origin-left rounded-tr-md bg-slate-900/35" style={{ transform: "translateX(100%) skewY(-30deg) translateY(4px)", transformOrigin: "left top" }} />
          <div aria-hidden="true" className="absolute left-0 top-0 h-4 w-full rounded-t-xl" style={{ background: segs[segs.length - 1]?.color ?? accent, transform: "translateY(-100%) skewX(-45deg) translateX(8px)", transformOrigin: "left bottom", filter: "brightness(1.15)" }} />
        </motion.div>
      </div>
      <p className="mt-3 font-display text-lg font-bold text-slate-900">{title}</p>
      <ul className="mt-2 w-full space-y-1 text-sm">
        {segs.map((s) => (
          <li key={s.label} className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-slate-600"><span className="h-3 w-3 rounded" style={{ background: s.color }} />{s.label}</span>
            <span className="font-semibold text-slate-900"><Money cents={s.value} /></span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const VS_URL = "https://masquedf.es/herramientas-gratis/autonomo-o-asalariado";

export function VsCalc() {
  const [bruto, setBruto] = useState("30000");
  const [gastosPct, setGastosPct] = useState<number>(10);
  const [vac, setVac] = useState<"si" | "no">("si");
  const [cuota, setCuota] = useState("");
  const b = parseMoney(bruto);
  const vc = cuota.trim() ? parseMoney(cuota) : null;
  const ok = b !== null && b > 0 && (cuota.trim() === "" || (vc !== null && vc >= 0));
  const r = ok ? autonomoVsAsalariado({ brutoAnual: b, gastosPct, meses: vac === "si" ? 11 : 12, cuotaMensual: vc }) : null;
  const max = r ? Math.max(r.nomina.bruto, r.mismoBruto.ingresos) : 1;
  return (
    <div className="space-y-8">
      <Grid>
        <div className="space-y-4">
          <Input label="Sueldo bruto anual como asalariado" value={bruto} onChange={setBruto} suffix="€" hint="El bruto de tu nómina (o de la oferta) al año, con pagas extra." />
          <Chips label="Tus gastos como autónomo" options={[0, 5, 10, 20, 30] as const} value={gastosPct as 10} onChange={setGastosPct} />
          <Chips label="¿Descuento un mes de vacaciones sin facturar?" options={["si", "no"] as const} value={vac} onChange={setVac} format={(v) => (v === "si" ? "Sí (11 meses)" : "No (12 meses)")} />
          <Input label="Cuota de autónomos al mes" value={cuota} onChange={setCuota} suffix="€" hint={r ? `Vacío = la de tu tramo (${money(r.igual.cuotaMes)}). Pon 80 si tienes tarifa plana.` : undefined} />
        </div>
        {r ? (
          <Result
            big={{ label: "Para quedarte lo mismo, como autónomo factura al año", value: <Money cents={r.igual.ingresos} /> }}
            rows={[
              { label: `Al mes (${vac === "si" ? "11" : "12"} meses facturando)`, value: <Money cents={r.facturarMes} /> },
              { label: "Es más que tu bruto de asalariado", value: <>+{num(r.extraPct, 0)} %</>, tone: "bad" },
              { label: "Neto de la nómina al año", value: <Money cents={r.nomina.neto} />, tone: "good" },
              { label: "Neto al mes (12 pagas)", value: <Money cents={Math.round(r.nomina.neto / 12)} />, tone: "muted" },
              { label: "Lo que le cuestas a la empresa", value: <Money cents={r.nomina.costeEmpresa} />, tone: "muted" },
            ]}
          />
        ) : (
          <Invalid />
        )}
      </Grid>

      {r && (
        <div className="rounded-3xl bg-gradient-to-br from-slate-50 via-white to-brand-50 p-5 ring-1 ring-slate-200 sm:p-7">
          <p className="text-center font-display text-xl font-bold text-slate-900 sm:text-2xl">Con el mismo dinero: {money(r.nomina.bruto)} al año</p>
          <p className="mt-1 text-center text-sm text-slate-500">Así se reparte si lo cobras en nómina o si lo facturas como autónomo.</p>
          <div className="mt-6 grid gap-8 sm:grid-cols-2">
            <Column3D title="Asalariado" max={max} accent="#22c55e" segs={[
              { label: "Te queda", value: r.nomina.neto, color: "#22c55e" },
              { label: "IRPF", value: r.nomina.irpf, color: "#f97316" },
              { label: "Seguridad Social", value: r.nomina.ss, color: "#ec4899" },
            ]} />
            <Column3D title="Autónomo" max={max} accent="#22c55e" segs={[
              { label: "Te queda", value: r.mismoBruto.neto, color: "#22c55e" },
              { label: "IRPF", value: r.mismoBruto.irpf, color: "#f97316" },
              { label: "Cuota de autónomos", value: r.mismoBruto.cuota, color: "#ec4899" },
              { label: "Gastos", value: r.mismoBruto.gastos, color: "#38bdf8" },
            ]} />
          </div>
          <p className="mt-6 text-center text-sm text-slate-600">
            Facturando lo mismo, como autónomo te quedan <b className="text-rose-600">{money(r.nomina.neto - r.mismoBruto.neto)} menos</b> al año, sin contar
            vacaciones pagadas, paro ni bajas mejor cubiertas. Por eso hay que cobrar más.
          </p>
          <div className="mt-5 flex justify-center">
            <a href={`https://wa.me/?text=${encodeURIComponent(`Para cobrar lo mismo que con un sueldo de ${money(r.nomina.bruto)}, como autónomo tendría que facturar ${money(r.igual.ingresos)} al año 😳 Calcúlalo tú: ${VS_URL}`)}`}
              target="_blank" rel="noopener noreferrer" data-track="VS: WhatsApp"
              className="tool-press rounded-xl bg-emerald-500 px-5 py-3 font-semibold text-white shadow-[0_4px_0_0_#047857] hover:bg-emerald-600">
              Compartir el resultado por WhatsApp
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
