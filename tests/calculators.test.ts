import { describe, expect, it } from "vitest";
import {
  addDays, baseForNet, daysBetween, hourlyRate, invoiceNet, loanPayment, marginOf, parseMoney, parseNumber,
  percentChange, percentOf, priceForMargin, savingsGrowth, vatFromBase, vatFromTotal, weekdayOf, whatPercent,
} from "@/lib/tools/calculators";

describe("calculadoras", () => {
  it("lee importes escritos a la española y a la inglesa", () => {
    expect(parseMoney("1.234,56 €")).toBe(123456);
    expect(parseMoney("1234.5")).toBe(123450);
    expect(parseMoney("1,234.50")).toBe(123450);
    expect(parseMoney("12,3")).toBe(1230);
    expect(parseMoney("-5")).toBe(-500);
    expect(parseMoney("abc")).toBeNull();
    expect(parseMoney("")).toBeNull();
    expect(parseNumber("21 %")).toBe(21);
    expect(parseNumber("7,5")).toBe(7.5);
  });
  it("IVA desde la base y desglose desde el total", () => {
    expect(vatFromBase(10000, 21)).toEqual({ base: 10000, vat: 2100, total: 12100 });
    expect(vatFromTotal(12100, 21)).toEqual({ base: 10000, vat: 2100, total: 12100 });
    expect(vatFromTotal(499, 21)).toEqual({ base: 412, vat: 87, total: 499 });
    expect(vatFromTotal(1000, 0).vat).toBe(0);
  });
  it("factura con IRPF (coincide con la herramienta de facturas)", () => {
    expect(invoiceNet(65099, 21, 15)).toEqual({ base: 65099, vat: 13671, irpf: 9765, toReceive: 69005, yours: 55334 });
    expect(baseForNet(85000, 15)).toBe(100000);
  });
  it("tarifa por hora", () => {
    const r = hourlyRate({ netMonthly: 200000, expensesMonthly: 30000, quotaMonthly: 30000, taxRate: 20, billableHoursWeek: 25, weeksOff: 6 })!;
    // 24.000 € netos → 30.000 € de beneficio; + 7.200 € de gastos = 37.200 € al año; 46 × 25 = 1.150 h.
    expect(r.revenueYear).toBe(3720000);
    expect(r.hoursYear).toBe(1150);
    expect(r.perHour).toBe(3235);
    expect(r.taxesYear).toBe(600000);
    expect(hourlyRate({ netMonthly: 1, expensesMonthly: 0, quotaMonthly: 0, taxRate: 0, billableHoursWeek: 0, weeksOff: 0 })).toBeNull();
  });
  it("margen y precio", () => {
    expect(priceForMargin(6000, 40)).toEqual({ price: 10000, profit: 4000, markup: (4000 / 6000) * 100 });
    expect(marginOf(6000, 10000)?.margin).toBe(40);
    expect(priceForMargin(1, 100)).toBeNull();
  });
  it("porcentajes", () => {
    expect(percentOf(15, 200)).toBe(30);
    expect(percentChange(80, 100)).toBe(25);
    expect(percentChange(0, 5)).toBeNull();
    expect(whatPercent(25, 200)).toBe(12.5);
  });
  it("préstamo (sistema francés)", () => {
    const l = loanPayment(1000000, 6, 12)!;
    expect(l.payment).toBe(86066);
    expect(loanPayment(120000, 0, 12)?.payment).toBe(10000);
  });
  it("ahorro con interés compuesto", () => {
    const s = savingsGrowth(0, 10000, 0, 2);
    expect(s.final).toBe(240000);
    expect(s.points).toHaveLength(3);
    expect(savingsGrowth(100000, 0, 12, 1).final).toBe(112683);
  });
  it("fechas y plazos", () => {
    expect(addDays("2026-12-15", 30)).toBe("2027-01-14");
    expect(addDays("2026-12-18", 1, true)).toBe("2026-12-21"); // viernes + 1 laborable = lunes
    expect(daysBetween("2026-12-14", "2026-12-21")).toEqual({ natural: 7, business: 5, weeks: 1 });
    expect(weekdayOf("2026-12-15")).toBe("martes");
  });
});
