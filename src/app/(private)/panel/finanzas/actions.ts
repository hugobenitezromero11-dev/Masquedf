"use server";

import { z } from "zod";
import type { ActionResult } from "@/lib/action-result";
import { parseAmountToCents } from "@/lib/money";
import { subscriberAction } from "@/lib/server/action-helpers";
import { isISODate } from "@/lib/time";
import { EXPENSE_CATEGORIES, EXPENSE_VAT_RATES, INCOME_CATEGORIES } from "@/lib/tools/finance";
import { idSchema, str } from "@/lib/validation/common";

const PATHS = ["/panel/finanzas", "/panel"];
const MAX_CENTS = 100_000_000_000; // 1.000 millones €

const positiveAmount = (msg: string) =>
  z
    .string()
    .transform((s) => parseAmountToCents(s))
    .refine((c): c is number => c !== null, { error: msg })
    .refine((c) => c! > 0 && c! <= MAX_CENTS, { error: "El importe debe ser mayor que 0." });

const txSchema = z
  .object({
    kind: z.enum(["ingreso", "gasto"], { error: "Elige ingreso o gasto." }),
    amount: positiveAmount("Importe no válido. Ej.: 49,90"),
    category: str(60),
    date: z.string().refine(isISODate, { error: "Fecha no válida." }),
    description: str(200),
    vat_rate: z.coerce
      .number()
      .refine((v) => (EXPENSE_VAT_RATES as readonly number[]).includes(v), { error: "Tipo de IVA no válido." }),
  })
  .refine((t) => (t.kind === "ingreso" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).includes(t.category), {
    path: ["category"],
    error: "Elige una categoría de la lista.",
  })
  .transform(({ amount, vat_rate, ...t }) => ({
    ...t,
    amount_cents: amount,
    // Solo se guarda si hay IVA: así funciona aunque falte la columna en la base de datos.
    ...(t.kind === "gasto" && vat_rate > 0 ? { vat_rate } : {}),
  }));

export async function createTransaction(_: ActionResult, fd: FormData) {
  return subscriberAction(
    fd,
    txSchema,
    {
      kind: fd.get("kind"),
      amount: fd.get("amount") ?? "",
      category: fd.get("category") ?? "",
      date: fd.get("date") ?? "",
      description: fd.get("description") ?? "",
      vat_rate: fd.get("vat_rate") || 0,
    },
    async (data, { repo }) => {
      await repo.insert("transactions", data);
      return { ok: true, message: data.kind === "ingreso" ? "Ingreso añadido." : "Gasto añadido." };
    },
    PATHS,
  );
}

export async function deleteTransaction(_: ActionResult, fd: FormData) {
  return subscriberAction(fd, z.object({ id: idSchema }), { id: fd.get("id") }, async ({ id }, { repo }) => {
    await repo.remove("transactions", id);
  }, PATHS);
}

const quantity = z
  .string()
  .trim()
  .transform((s) => Number(s.replace(",", ".")))
  .refine((n) => Number.isFinite(n) && n > 0 && n <= 1e9, { error: "Cantidad no válida." })
  .transform((n) => Math.round(n * 1e6) / 1e6);

const investmentSchema = z
  .object({
    name: str(100).min(1, { error: "Escribe un nombre." }),
    ticker: str(20).transform((s) => s.toUpperCase()),
    quantity,
    buy_price: positiveAmount("Precio de compra no válido."),
    current_price: positiveAmount("Precio actual no válido."),
  })
  .transform(({ buy_price, current_price, ...rest }) => ({
    ...rest,
    buy_price_cents: buy_price,
    current_price_cents: current_price,
  }));

export async function createInvestment(_: ActionResult, fd: FormData) {
  return subscriberAction(
    fd,
    investmentSchema,
    {
      name: fd.get("name") ?? "",
      ticker: fd.get("ticker") ?? "",
      quantity: fd.get("quantity") ?? "",
      buy_price: fd.get("buy_price") ?? "",
      // Si no se indica precio actual, se usa el de compra.
      current_price: (fd.get("current_price") as string) || (fd.get("buy_price") ?? ""),
    },
    async (data, { repo }) => {
      if ((await repo.list("investments")).length >= 100) return { ok: false, error: "Máximo 100 inversiones." };
      await repo.insert("investments", { ...data, price_updated_at: new Date().toISOString() });
      return { ok: true, message: "Inversión añadida." };
    },
    PATHS,
  );
}

export async function updateInvestmentPrice(_: ActionResult, fd: FormData) {
  return subscriberAction(
    fd,
    z.object({ id: idSchema, current_price: positiveAmount("Precio no válido.") }),
    { id: fd.get("id"), current_price: fd.get("current_price") ?? "" },
    async ({ id, current_price: current_price_cents }, { repo }) => {
      const row = await repo.update("investments", id, { current_price_cents, price_updated_at: new Date().toISOString() });
      if (!row) return { ok: false, error: "La inversión no existe." };
      return { ok: true, message: "Precio actualizado." };
    },
    PATHS,
  );
}

export async function deleteInvestment(_: ActionResult, fd: FormData) {
  return subscriberAction(fd, z.object({ id: idSchema }), { id: fd.get("id") }, async ({ id }, { repo }) => {
    await repo.remove("investments", id);
  }, PATHS);
}
