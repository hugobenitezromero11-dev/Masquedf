/** Dividir gastos entre amigos: quién debe a quién, con el menor número de pagos. */

export type SplitExpense = {
  description: string;
  amount: number; // céntimos
  paidBy: number; // índice del participante
  /** Índices entre los que se reparte; vacío = todos. */
  among: number[];
};

export type Transfer = { from: number; to: number; amount: number };

/** Saldo de cada persona en céntimos: positivo = le deben, negativo = debe. */
export function balances(people: number, expenses: SplitExpense[]): number[] {
  const bal = Array<number>(people).fill(0);
  for (const e of expenses) {
    const among = (e.among.length ? e.among : [...Array(people).keys()]).filter((i) => i >= 0 && i < people);
    if (!among.length || e.amount <= 0 || e.paidBy < 0 || e.paidBy >= people) continue;
    // Reparto en céntimos sin perder ninguno: los primeros pagan 1 céntimo más si no es exacto.
    const base = Math.floor(e.amount / among.length);
    let rest = e.amount - base * among.length;
    bal[e.paidBy] += e.amount;
    for (const i of among) {
      bal[i] -= base + (rest > 0 ? 1 : 0);
      if (rest > 0) rest--;
    }
  }
  return bal;
}

/** Transferencias mínimas (algoritmo voraz: el que más debe paga al que más le deben). */
export function settle(bal: number[]): Transfer[] {
  const debt = bal.map((v, i) => ({ i, v })).filter((x) => x.v < 0).map((x) => ({ ...x, v: -x.v }));
  const cred = bal.map((v, i) => ({ i, v })).filter((x) => x.v > 0);
  const out: Transfer[] = [];
  debt.sort((a, b) => b.v - a.v);
  cred.sort((a, b) => b.v - a.v);
  let d = 0;
  let c = 0;
  while (d < debt.length && c < cred.length) {
    const amount = Math.min(debt[d].v, cred[c].v);
    if (amount > 0) out.push({ from: debt[d].i, to: cred[c].i, amount });
    debt[d].v -= amount;
    cred[c].v -= amount;
    if (debt[d].v === 0) d++;
    if (cred[c].v === 0) c++;
  }
  return out;
}
