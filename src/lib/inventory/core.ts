/** Inventario básico: cálculos sin dependencias (probados en tests/inventory.test.ts). */

export type Product = {
  id: string;
  name: string;
  sku: string;
  price_cents: number;
  stock: number | string;
  min_stock: number | string;
  unit: string;
  created_at: string;
};

export type StockMove = {
  id: string;
  product_id: string;
  qty: number | string;
  reason: string;
  invoice_id: string | null;
  created_at: string;
};

/** Postgres devuelve los numeric como texto: siempre a número. */
export const num = (v: number | string | null | undefined) => {
  const n = typeof v === "string" ? Number(v) : (v ?? 0);
  return Number.isFinite(n) ? n : 0;
};

/** «1,5» → 1.5 · admite hasta 3 decimales y signo opcional. */
export function parseQty(input: string, { allowNegative = false } = {}): number | null {
  const s = input.trim().replace(",", ".");
  if (!(allowNegative ? /^-?\d{1,9}(\.\d{1,3})?$/ : /^\d{1,9}(\.\d{1,3})?$/).test(s)) return null;
  const n = Number(s);
  return n === 0 ? null : n;
}

export const formatQty = (n: number) => new Intl.NumberFormat("es-ES", { maximumFractionDigits: 3 }).format(n);

export const isLow = (p: Pick<Product, "stock" | "min_stock">) => num(p.min_stock) > 0 && num(p.stock) <= num(p.min_stock);

const norm = (s: string) => s.trim().toLocaleLowerCase("es").replace(/\s+/g, " ");

/**
 * Salidas de stock de una factura: cada línea cuyo concepto se llame igual
 * que un producto (sin mayúsculas ni espacios de más) descuenta su cantidad.
 */
export function stockOutFor(lines: { description: string; quantity: number }[], products: Pick<Product, "id" | "name">[]) {
  const byName = new Map(products.map((p) => [norm(p.name), p.id]));
  const out = new Map<string, number>();
  for (const l of lines) {
    const id = byName.get(norm(l.description));
    if (id && l.quantity > 0) out.set(id, (out.get(id) ?? 0) + l.quantity);
  }
  return [...out].map(([product_id, qty]) => ({ product_id, qty: -qty }));
}

/** Valor del inventario a precio de venta, en céntimos. */
export const stockValueCents = (products: Pick<Product, "stock" | "price_cents">[]) =>
  Math.round(products.reduce((s, p) => s + Math.max(0, num(p.stock)) * p.price_cents, 0));
