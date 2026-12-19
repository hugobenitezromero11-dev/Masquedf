import { describe, expect, it } from "vitest";
import { lateFilingSurcharge } from "@/lib/tools/calculators";

describe("recargo por presentar fuera de plazo", () => {
  it("1 % el primer mes, +1 % por mes completo y 15 % pasado un año", () => {
    expect(lateFilingSurcharge(85000, "2026-10-20", "2026-10-20").late).toBe(false);
    expect(lateFilingSurcharge(85000, "2026-10-20", "2026-11-19")).toMatchObject({ pct: 1, surcharge: 850, reduced: 638 });
    expect(lateFilingSurcharge(85000, "2026-10-20", "2026-11-20")).toMatchObject({ months: 1, pct: 2 });
    expect(lateFilingSurcharge(85000, "2026-10-20", "2027-10-21")).toMatchObject({ pct: 15, interest: true });
  });
});
