import { describe, expect, it } from "vitest";
import { autonomoVsAsalariado, nominaNeta } from "@/lib/tools/vs-asalariado";

describe("autónomo o asalariado", () => {
  it("una nómina de 30.000 € deja un neto razonable", () => {
    const n = nominaNeta(3000000);
    expect(n.neto).toBeGreaterThan(2200000);
    expect(n.neto).toBeLessThan(2500000);
    expect(n.costeEmpresa).toBeGreaterThan(3900000);
  });
  it("el autónomo necesita facturar más que el bruto para el mismo neto", () => {
    const r = autonomoVsAsalariado({ brutoAnual: 3000000, gastosPct: 10, meses: 11, cuotaMensual: null });
    expect(Math.abs(r.igual.neto - r.nomina.neto)).toBeLessThan(100);
    expect(r.igual.ingresos).toBeGreaterThan(3000000);
    expect(r.mismoBruto.neto).toBeLessThan(r.nomina.neto);
    expect(r.facturarMes).toBe(Math.round(r.igual.ingresos / 11));
  });
  it("la tarifa plana reduce lo que hay que facturar", () => {
    const a = autonomoVsAsalariado({ brutoAnual: 2400000, gastosPct: 10, meses: 12, cuotaMensual: null });
    const b = autonomoVsAsalariado({ brutoAnual: 2400000, gastosPct: 10, meses: 12, cuotaMensual: 8000 });
    expect(b.igual.ingresos).toBeLessThan(a.igual.ingresos);
  });
});
