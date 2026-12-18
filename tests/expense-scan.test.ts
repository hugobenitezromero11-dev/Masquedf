import { describe, expect, it } from "vitest";
import { normalizeScan, sampleScan } from "@/lib/ia/expense-scan";

const today = "2026-12-18";

describe("normalizeScan", () => {
  it("convierte el total a céntimos y monta la descripción", () => {
    const g = normalizeScan(
      { legible: true, proveedor: " Bar  Pepe ", nif_proveedor: "b1234", fecha: "2026-12-01", total: 12.345, tipo_iva: 10, base: 0, cuota: 0, categoria: "Comidas", concepto: "Menú del día" },
      today,
    );
    expect(g).toMatchObject({ legible: true, totalCents: 1235, iva: 10, categoria: "Comidas", fecha: "2026-12-01", nif: "B1234" });
    expect(g.descripcion).toBe("Bar Pepe — Menú del día");
  });

  it("corrige IVA, categoría y fechas no válidas", () => {
    const g = normalizeScan({ legible: true, total: 5, tipo_iva: 7, categoria: "Inventada", fecha: "2026-13-40" }, today);
    expect(g.iva).toBe(0);
    expect(g.categoria).toBe("Otros");
    expect(g.fecha).toBe(today);
    expect(normalizeScan({ total: 5, fecha: "2027-01-05" }, today).fecha).toBe(today);
    expect(normalizeScan({ total: 5, fecha: "2015-01-05" }, today).fecha).toBe(today);
  });

  it("usa base + cuota si falta el total, y marca ilegible sin importe", () => {
    expect(normalizeScan({ base: 10, cuota: 2.1 }, today).totalCents).toBe(1210);
    expect(normalizeScan({ legible: true, total: 0 }, today).legible).toBe(false);
    expect(normalizeScan("basura", today).legible).toBe(false);
  });

  it("el ejemplo del modo de prueba es válido", () => {
    expect(sampleScan(today)).toMatchObject({ legible: true, totalCents: 3630, iva: 21 });
  });
});
