"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { formatCents, parseAmountToCents } from "@/lib/money";
import { balances, settle } from "@/lib/tools/split";
import { cx, inputClass } from "../ui";
import { CopyButton, Panel } from "./shared";

type Exp = { id: number; description: string; amount: string; paidBy: number; among: number[] };
const KEY = "masquedf:gastos";
let seq = 100;

export function SplitTool() {
  const [people, setPeople] = useState<string[]>(["Ana", "Luis", "Marta"]);
  const [exps, setExps] = useState<Exp[]>([
    { id: 1, description: "Cena", amount: "90", paidBy: 0, among: [] },
    { id: 2, description: "Gasolina", amount: "45,60", paidBy: 1, among: [] },
  ]);
  const [newName, setNewName] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        const raw = localStorage.getItem(KEY);
        if (raw) {
          const d = JSON.parse(raw) as { people?: unknown; exps?: unknown };
          if (Array.isArray(d.people) && d.people.every((p) => typeof p === "string")) setPeople(d.people.slice(0, 20));
          if (Array.isArray(d.exps)) setExps((d.exps as Exp[]).slice(0, 200));
        }
      } catch {
        /* datos antiguos o dañados: se ignoran */
      }
      setLoaded(true);
    });
    return () => cancelAnimationFrame(id);
  }, []);
  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify({ people, exps }));
  }, [people, exps, loaded]);

  const parsed = exps.map((e) => ({ ...e, cents: parseAmountToCents(e.amount) ?? 0 }));
  const total = parsed.reduce((s, e) => s + Math.max(0, e.cents), 0);
  const bal = balances(people.length, parsed.map((e) => ({ description: e.description, amount: e.cents, paidBy: e.paidBy, among: e.among })));
  const transfers = settle(bal);
  const summary = transfers.map((t) => `${people[t.from]} → ${people[t.to]}: ${formatCents(t.amount)}`).join("\n");

  const upd = (id: number, p: Partial<Exp>) => setExps((all) => all.map((e) => (e.id === id ? { ...e, ...p } : e)));
  function addPerson() {
    const n = newName.trim().slice(0, 30);
    if (!n || people.length >= 20) return;
    setPeople([...people, n]);
    setNewName("");
  }
  function removePerson(i: number) {
    if (people.length <= 2) return;
    setPeople(people.filter((_, k) => k !== i));
    setExps((all) =>
      all.map((e) => ({ ...e, paidBy: e.paidBy === i ? 0 : e.paidBy > i ? e.paidBy - 1 : e.paidBy, among: e.among.filter((x) => x !== i).map((x) => (x > i ? x - 1 : x)) })),
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_22rem]">
      <div className="space-y-5">
        <Panel title="¿Quiénes sois?">
          <ul className="flex flex-wrap gap-2">
            <AnimatePresence initial={false}>
              {people.map((p, i) => (
                <motion.li key={`${p}-${i}`} layout initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }} className="flex items-center gap-1 rounded-full bg-brand-50 py-1 pl-3 pr-1 text-sm font-semibold text-brand-800">
                  {p}
                  <button type="button" onClick={() => removePerson(i)} disabled={people.length <= 2} aria-label={`Quitar a ${p}`} className="grid h-6 w-6 place-items-center rounded-full text-brand-500 hover:bg-brand-100 disabled:opacity-30">✕</button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); addPerson(); }}>
            <label htmlFor="sp-new" className="sr-only">Nombre</label>
            <input id="sp-new" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Añadir persona" maxLength={30} className={cx(inputClass, "flex-1")} />
            <button type="submit" className="rounded-lg bg-slate-900 px-4 text-sm font-semibold text-white">Añadir</button>
          </form>
        </Panel>
        <Panel title="Gastos">
          <ul className="space-y-3">
            <AnimatePresence initial={false}>
              {exps.map((e) => (
                <motion.li key={e.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -30 }} className="rounded-xl bg-slate-50 p-3">
                  <div className="grid gap-2 sm:grid-cols-[1fr_7rem_9rem_auto]">
                    <input aria-label="Concepto" value={e.description} maxLength={60} onChange={(ev) => upd(e.id, { description: ev.target.value })} className={inputClass} placeholder="Concepto" />
                    <input aria-label="Importe en euros" inputMode="decimal" value={e.amount} onChange={(ev) => upd(e.id, { amount: ev.target.value })} className={inputClass} placeholder="0,00 €" />
                    <select aria-label="Pagado por" value={e.paidBy} onChange={(ev) => upd(e.id, { paidBy: Number(ev.target.value) })} className={inputClass}>
                      {people.map((p, i) => <option key={i} value={i}>Pagó {p}</option>)}
                    </select>
                    <button type="button" onClick={() => setExps(exps.filter((x) => x.id !== e.id))} aria-label="Quitar gasto" className="rounded-lg px-2 text-slate-400 hover:bg-slate-200">✕</button>
                  </div>
                  <fieldset className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                    <legend className="sr-only">Entre quiénes se reparte</legend>
                    <span>Entre:</span>
                    {people.map((p, i) => {
                      const on = e.among.length === 0 || e.among.includes(i);
                      return (
                        <label key={i} className="flex items-center gap-1">
                          <input
                            type="checkbox"
                            checked={on}
                            className="accent-brand-600"
                            onChange={() => {
                              const cur = e.among.length ? e.among : people.map((_, k) => k);
                              const next = on ? cur.filter((x) => x !== i) : [...cur, i].sort();
                              if (next.length) upd(e.id, { among: next.length === people.length ? [] : next });
                            }}
                          />
                          {p}
                        </label>
                      );
                    })}
                  </fieldset>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          <button type="button" onClick={() => setExps([...exps, { id: seq++, description: "", amount: "", paidBy: 0, among: [] }])} disabled={exps.length >= 200} className="mt-3 rounded-lg border border-dashed border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
            + Añadir gasto
          </button>
        </Panel>
      </div>
      <Panel title="Cuentas claras" className="self-start lg:sticky lg:top-24">
        <p className="text-sm text-slate-600">Total: <b className="text-slate-900">{formatCents(total)}</b> · {formatCents(Math.round(total / Math.max(1, people.length)))} por persona si se reparte todo a partes iguales</p>
        <ul className="mt-4 space-y-1.5 text-sm">
          {people.map((p, i) => (
            <li key={i} className="flex justify-between">
              <span>{p}</span>
              <span className={cx("font-semibold tabular-nums", bal[i] > 0 ? "text-emerald-700" : bal[i] < 0 ? "text-rose-600" : "text-slate-500")}>
                {bal[i] > 0 ? "le deben " : bal[i] < 0 ? "debe " : ""}{formatCents(Math.abs(bal[i]))}
              </span>
            </li>
          ))}
        </ul>
        <h4 className="mt-5 text-xs font-bold uppercase tracking-wider text-slate-500">Para quedar en paz</h4>
        <ul className="mt-2 space-y-2" aria-live="polite">
          <AnimatePresence initial={false}>
            {transfers.length === 0 ? (
              <motion.li key="ok" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">Estáis en paz ✓</motion.li>
            ) : (
              transfers.map((t, k) => (
                <motion.li key={`${t.from}-${t.to}-${t.amount}`} layout initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ delay: k * 0.05 }} className="flex items-center gap-2 rounded-xl bg-slate-900 p-3 text-sm text-white">
                  <b>{people[t.from]}</b>
                  <span className="text-slate-400" aria-label="paga a">→</span>
                  <b>{people[t.to]}</b>
                  <span className="ml-auto font-display text-lg font-bold tabular-nums">{formatCents(t.amount)}</span>
                </motion.li>
              ))
            )}
          </AnimatePresence>
        </ul>
        {transfers.length > 0 && <CopyButton text={`Cuentas (Masquedf)\n${summary}`} label="Copiar para WhatsApp" className="mt-4 w-full" />}
      </Panel>
    </div>
  );
}
