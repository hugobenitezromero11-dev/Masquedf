import { describe, expect, it } from "vitest";
import { isLow, num, parseQty, stockOutFor, stockValueCents } from "@/lib/inventory/core";

describe("inventario", () => {
  it("lee cantidades", () => {
    expect(parseQty("3")).toBe(3);
    expect(parseQty("1,5")).toBe(1.5);
    expect(parseQty("-2", { allowNegative: true })).toBe(-2);
    expect(parseQty("-2")).toBeNull();
    expect(parseQty("0")).toBeNull();
    expect(parseQty("abc")).toBeNull();
  });
  it("convierte numeric de Postgres", () => {
    expect(num("2.500")).toBe(2.5);
    expect(num(null)).toBe(0);
  });
  it("avisa de stock bajo solo si hay mínimo", () => {
    expect(isLow({ stock: "2", min_stock: "5" })).toBe(true);
    expect(isLow({ stock: 6, min_stock: 5 })).toBe(false);
    expect(isLow({ stock: 0, min_stock: 0 })).toBe(false);
  });
  it("descuenta stock por nombre de producto", () => {
    const products = [{ id: "a", name: "Champú sólido" }, { id: "b", name: "Peine" }];
    const moves = stockOutFor(
      [
        { description: "champú  sólido", quantity: 2 },
        { description: "Corte de pelo", quantity: 1 },
        { description: "Champú sólido", quantity: 1 },
      ],
      products,
    );
    expect(moves).toEqual([{ product_id: "a", qty: -3 }]);
  });
  it("valora el inventario", () => {
    expect(stockValueCents([{ stock: "2", price_cents: 1000 }, { stock: -1, price_cents: 500 }])).toBe(2000);
  });
});
