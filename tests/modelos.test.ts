import { describe, expect, it } from "vitest";
import { irpf130, vat303 } from "@/lib/tools/calculators";
import { FREE_TOOLS } from "@/lib/free-tools";

describe("modelo 303", () => {
  it("repercutido menos soportado y compensaciones", () => {
    const r = vat303({
      sales: [
        { base: 600000, rate: 21 },
        { base: 100000, rate: 10 },
        { base: 0, rate: 4 },
      ],
      deductibleVat: 42000,
      carryOver: 10000,
    });
    expect(r.charged).toBe(126000 + 10000);
    expect(r.result).toBe(136000 - 42000 - 10000);
  });
  it("negativo si soportas más de lo que repercutes", () => {
    expect(vat303({ sales: [{ base: 10000, rate: 21 }], deductibleVat: 5000, carryOver: 0 }).result).toBe(-2900);
  });
});

describe("modelo 130", () => {
  it("20 % del rendimiento acumulado menos retenciones y pagos", () => {
    const r = irpf130({ income: 1500000, expenses: 400000, withholdings: 50000, previousPayments: 80000 });
    expect(r.profit).toBe(1100000);
    expect(r.twentyPct).toBe(220000);
    expect(r.result).toBe(90000);
    expect(r.toPay).toBe(90000);
  });
  it("con pérdidas o negativo no se paga", () => {
    expect(irpf130({ income: 100000, expenses: 300000, withholdings: 0, previousPayments: 0 }).toPay).toBe(0);
    expect(irpf130({ income: 1000000, expenses: 0, withholdings: 300000, previousPayments: 0 }).toPay).toBe(0);
  });
  it("la deducción por rendimientos bajos no deja el resultado por debajo de cero", () => {
    expect(irpf130({ income: 300000, expenses: 0, withholdings: 0, previousPayments: 0, deduction: 10000 }).result).toBe(50000);
    expect(irpf130({ income: 30000, expenses: 0, withholdings: 0, previousPayments: 0, deduction: 10000 }).result).toBe(0);
  });
});

describe("herramientas gratis", () => {
  it("slugs únicos y relacionadas existentes", () => {
    const slugs = FREE_TOOLS.map((t) => t.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const t of FREE_TOOLS) for (const r of t.related) expect(slugs).toContain(r);
  });
});

import { cuotaAutonomos, fiscalCalendar, nextBusinessDay, sueldoNetoAutonomo } from "@/lib/tools/autonomos";

describe("cuota de autónomos 2027", () => {
  it("tramo y cuota según el rendimiento neto", () => {
    expect(cuotaAutonomos(50000)).toMatchObject({ tramo: 1, cuota: 20653 });
    expect(cuotaAutonomos(100000)).toMatchObject({ tramo: 3, cuota: 26850 });
    expect(cuotaAutonomos(150000)).toMatchObject({ tramo: 5 });
    expect(cuotaAutonomos(700000)).toMatchObject({ tramo: 15, cuota: 60928 });
  });
});

describe("sueldo neto del autónomo", () => {
  it("resta gastos, cuota e IRPF", () => {
    const r = sueldoNetoAutonomo({ ingresos: 3000000, gastos: 500000, cuotaMensual: 30000 });
    expect(r.rendimiento).toBe(2140000);
    expect(r.irpf).toBeGreaterThan(0);
    expect(r.netoAnual).toBe(r.rendimiento - r.irpf);
  });
  it("sin beneficio no hay IRPF", () => {
    expect(sueldoNetoAutonomo({ ingresos: 100000, gastos: 200000, cuotaMensual: 8000 }).irpf).toBe(0);
  });
});

describe("calendario fiscal", () => {
  it("los plazos en fin de semana pasan al lunes", () => {
    expect(nextBusinessDay(2027, 1, 30)).toBe("2027-02-01");
    expect(nextBusinessDay(2027, 4, 20)).toBe("2027-04-20");
    expect(fiscalCalendar(2027)).toHaveLength(5);
  });
});
