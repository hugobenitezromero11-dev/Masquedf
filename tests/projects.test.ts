import { describe, expect, it } from "vitest";
import { amountFor, formatMinutes, hoursQuantity, invoiceLinesFor, parseDuration, summarize, type TimeEntry } from "@/lib/projects/core";

const entry = (p: Partial<TimeEntry>): TimeEntry => ({
  id: "e", project_id: "p1", day: "2026-12-01", minutes: 60, description: "", invoice_id: null, created_at: "", ...p,
});

describe("parseDuration", () => {
  it.each([
    ["1,5", 90], ["1.5", 90], ["1:30", 90], ["90m", 90], ["2h", 120], ["2h15", 135], ["0,25", 15], ["3", 180], ["45min", 45],
  ])("%s → %i min", (s, m) => expect(parseDuration(s)).toBe(m));
  it.each(["", "abc", "0", "25h", "-1", "1:75"])("%s no es válida", (s) => expect(parseDuration(s)).toBeNull());
});

describe("horas", () => {
  it("formatea", () => {
    expect(formatMinutes(90)).toBe("1 h 30 min");
    expect(formatMinutes(120)).toBe("2 h");
    expect(formatMinutes(20)).toBe("20 min");
  });
  it("calcula importes", () => {
    expect(amountFor(90, 4000)).toBe(6000);
    expect(amountFor(20, 3000)).toBe(1000);
    expect(hoursQuantity(20)).toBe("0,333");
    expect(hoursQuantity(90)).toBe("1,5");
  });
  it("resume solo lo pendiente de facturar", () => {
    const s = summarize({ id: "p1", hourly_rate_cents: 3000 }, [
      entry({ minutes: 60 }),
      entry({ minutes: 30, invoice_id: "f1" }),
      entry({ minutes: 90, project_id: "otro" }),
    ]);
    expect(s.totalMinutes).toBe(90);
    expect(s.unbilledMinutes).toBe(60);
    expect(s.unbilledCents).toBe(3000);
  });
  it("crea líneas de factura", () => {
    const lines = invoiceLinesFor({ name: "Web", hourly_rate_cents: 3500 }, [entry({ day: "2026-12-03", minutes: 90, description: "Maquetación" })]);
    expect(lines).toEqual([{ description: "03/12 · Maquetación", quantity: "1,5", unit_price: "35,00" }]);
  });
});
