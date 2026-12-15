"use client";

import { useState } from "react";
import { formatCents } from "@/lib/money";

/** Colores por significado (validados para daltonismo): ingresos azul, gastos naranja. */
export const SERIES = {
  income: { label: "Ingresos", color: "#257de0" },
  expenses: { label: "Gastos", color: "#f47230" },
} as const;

export type MonthPoint = { month: string; label: string; income: number; expenses: number };

const compact = (cents: number) =>
  new Intl.NumberFormat("es-ES", { notation: "compact", maximumFractionDigits: 1 }).format(cents / 100) + " €";

/** Escala con 4 tramos de valor "redondo" (1, 2, 2,5 o 5 × 10ⁿ). */
function niceScale(v: number): { max: number; ticks: number[] } {
  const raw = Math.max(v, 10000) / 4;
  const exp = Math.pow(10, Math.floor(Math.log10(raw)));
  const n = raw / exp;
  const step = (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * exp;
  const max = Math.ceil(v / step) * step || step * 4;
  return { max, ticks: Array.from({ length: Math.round(max / step) + 1 }, (_, i) => i * step) };
}

export function Legend() {
  return (
    <ul className="flex flex-wrap gap-4 text-sm text-slate-700" aria-label="Leyenda">
      {Object.values(SERIES).map((s) => (
        <li key={s.label} className="flex items-center gap-2">
          <span aria-hidden="true" className="inline-block h-3 w-3 rounded-sm" style={{ background: s.color }} />
          {s.label}
        </li>
      ))}
    </ul>
  );
}

/** Barras agrupadas por mes (ingresos vs gastos) con tooltip al pasar el ratón o el foco. */
export function MonthlyChart({ data, selected }: { data: MonthPoint[]; selected: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 720;
  const H = 260;
  const pad = { l: 56, r: 8, t: 12, b: 28 };
  const { max, ticks } = niceScale(Math.max(...data.map((d) => Math.max(d.income, d.expenses))));
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;
  const slot = iw / data.length;
  const barW = Math.min(18, (slot - 10) / 2);
  const y = (v: number) => pad.t + ih - (v / max) * ih;

  const bar = (x: number, v: number, color: string, faded: boolean) => {
    if (v <= 0) return null;
    const top = y(v);
    const h = pad.t + ih - top;
    const r = Math.min(4, h);
    // Barra con las esquinas superiores redondeadas y la base recta.
    const d = `M${x},${pad.t + ih} V${top + r} Q${x},${top} ${x + r},${top} H${x + barW - r} Q${x + barW},${top} ${x + barW},${top + r} V${pad.t + ih} Z`;
    return <path d={d} fill={color} opacity={faded ? 0.35 : 1} />;
  };

  const hd = hover !== null ? data[hover] : null;
  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Ingresos y gastos de los últimos 12 meses. Los datos exactos están en la tabla.">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="#e2e8f0" strokeWidth={1} />
            <text x={pad.l - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-slate-500 text-[11px]">
              {compact(t)}
            </text>
          </g>
        ))}
        {data.map((d, i) => {
          const x0 = pad.l + i * slot + (slot - (barW * 2 + 2)) / 2;
          const faded = hover !== null && hover !== i;
          return (
            <g key={d.month}>
              {bar(x0, d.income, SERIES.income.color, faded)}
              {bar(x0 + barW + 2, d.expenses, SERIES.expenses.color, faded)}
              <text
                x={pad.l + i * slot + slot / 2}
                y={H - 8}
                textAnchor="middle"
                className={d.month === selected ? "fill-slate-900 text-[11px] font-semibold" : "fill-slate-500 text-[11px]"}
              >
                {d.label}
              </text>
              {/* Zona de interacción más grande que las barras */}
              <rect
                x={pad.l + i * slot}
                y={pad.t}
                width={slot}
                height={ih}
                fill="transparent"
                tabIndex={0}
                aria-label={`${d.label}: ingresos ${formatCents(d.income)}, gastos ${formatCents(d.expenses)}`}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                className="cursor-default outline-none focus-visible:stroke-slate-400"
              />
            </g>
          );
        })}
      </svg>
      {hd && hover !== null && (
        <div
          role="tooltip"
          className="pointer-events-none absolute top-2 z-10 min-w-40 rounded-lg border border-slate-200 bg-white p-3 text-xs shadow-lg"
          style={{
            left: `${((pad.l + hover * slot + slot / 2) / W) * 100}%`,
            transform: hover > data.length / 2 ? "translateX(calc(-100% - 12px))" : "translateX(12px)",
          }}
        >
          <p className="mb-1 font-semibold text-slate-900">{hd.label}</p>
          {(["income", "expenses"] as const).map((k) => (
            <p key={k} className="flex items-center justify-between gap-4 text-slate-700">
              <span className="flex items-center gap-1.5">
                <span aria-hidden="true" className="inline-block h-2 w-2 rounded-sm" style={{ background: SERIES[k].color }} />
                {SERIES[k].label}
              </span>
              <span className="tabular-nums">{formatCents(hd[k])}</span>
            </p>
          ))}
          <p className="mt-1 flex justify-between gap-4 border-t border-slate-100 pt-1 font-medium text-slate-900">
            <span>Balance</span>
            <span className="tabular-nums">{formatCents(hd.income - hd.expenses)}</span>
          </p>
        </div>
      )}
    </div>
  );
}

/** Gastos por categoría: barras horizontales de una sola serie con el valor escrito. */
export function CategoryBars({ items, total }: { items: Array<{ category: string; cents: number }>; total: number }) {
  const max = Math.max(...items.map((i) => i.cents), 1);
  return (
    <ul className="space-y-3">
      {items.map((it) => (
        <li key={it.category} title={`${it.category}: ${formatCents(it.cents)}`}>
          <div className="flex justify-between gap-2 text-sm">
            <span className="text-slate-700">{it.category}</span>
            <span className="tabular-nums text-slate-900">
              {formatCents(it.cents)} <span className="text-slate-500">· {Math.round((it.cents / total) * 100)} %</span>
            </span>
          </div>
          <div className="mt-1 h-2 rounded-full bg-slate-100" aria-hidden="true">
            <div className="h-2 rounded-full" style={{ width: `${(it.cents / max) * 100}%`, background: SERIES.expenses.color }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
