import { describe, expect, it } from "vitest";
import { facturaQueda, quedaMood } from "@/lib/tools/factura-queda";

const base = { base: 100000, vat: 21, retencion: 15, mensual: 200000, gastosPct: 10, cuotaMensual: null };

describe("¿Cuánto me queda de una factura?", () => {
  it("reparte la base entre gastos, cuota, IRPF y lo que queda", () => {
    const r = facturaQueda(base);
    expect(r.gastos + r.cuota + r.irpf + r.queda).toBe(r.base);
    expect(r.iva).toBe(21000);
    expect(r.cobras).toBe(100000 + 21000 - 15000);
    expect(r.queda).toBeGreaterThan(50000);
    expect(r.queda).toBeLessThan(90000);
  });
  it("con más ingresos queda menos por cada factura", () => {
    expect(facturaQueda({ ...base, mensual: 600000 }).pct).toBeLessThan(facturaQueda(base).pct);
  });
  it("la tarifa plana deja más", () => {
    expect(facturaQueda({ ...base, cuotaMensual: 8000 }).queda).toBeGreaterThan(facturaQueda(base).queda);
  });
  it("lo retenido se descuenta de lo que hay que apartar", () => {
    const r = facturaQueda(base);
    expect(r.irpfApartar).toBe(Math.max(0, r.irpf - 15000));
    expect(quedaMood(80)).toContain("Nada mal");
  });
});
