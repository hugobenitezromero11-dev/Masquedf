import { describe, expect, it } from "vitest";
import { computeTotals, invoiceInputSchema, nextDocNumber, taxOf } from "@/lib/tools/invoice";
import { bestStreak, currentStreak, lastNDays } from "@/lib/tools/habits";
import { byCategory, monthlySeries, portfolioTotals, shiftMonth, summarizeMonth, type Transaction } from "@/lib/tools/finance";
import { buildIcs } from "@/lib/tools/ics";
import { parseAmountToCents, centsToInput } from "@/lib/money";
import { addDays, todayISO, utcToZonedLocalInput, zonedLocalToUtc } from "@/lib/time";

describe("facturas", () => {
  it("calcula base, IVA, IRPF y total redondeando a céntimo", () => {
    const t = computeTotals(
      [
        { description: "Diseño", quantity: 3, unit_price_cents: 3333 },
        { description: "Hosting", quantity: 1.5, unit_price_cents: 1001 },
      ],
      21,
      15,
    );
    // 3*33,33 = 99,99 ; 1,5*10,01 = 15,015 → 15,02 ; base 115,01
    expect(t.subtotal_cents).toBe(11501);
    expect(t.vat_cents).toBe(2415); // 24,1521 → 24,15
    expect(t.irpf_cents).toBe(1725); // 17,2515 → 17,25
    expect(t.total_cents).toBe(11501 + 2415 - 1725);
  });

  it("numera de forma correlativa por tipo y año", () => {
    const existing = ["F-2026-0001", "F-2026-0007", "P-2026-0003", "F-2025-0099"];
    expect(nextDocNumber(existing, "factura", 2026)).toBe("F-2026-0008");
    expect(nextDocNumber(existing, "presupuesto", 2026)).toBe("P-2026-0004");
    expect(nextDocNumber(existing, "factura", 2027)).toBe("F-2027-0001");
  });

  it("valida la entrada en el servidor", () => {
    const base = {
      kind: "factura",
      number: "F-2026-0001",
      issue_date: "2026-12-01",
      due_date: "",
      issuer: { name: "Ana", tax_id: "12345678Z", address: "", email: "" },
      client: { name: "Cliente SL", tax_id: "B12345678", address: "", email: "x@y.es" },
      lines: [{ description: "Trabajo", quantity: 1, unit_price_cents: 10000 }],
      vat_rate: "21",
      irpf_rate: "15",
      notes: "",
    };
    expect(invoiceInputSchema.safeParse(base).success).toBe(true);
    expect(invoiceInputSchema.safeParse({ ...base, vat_rate: "18" }).success).toBe(false);
    expect(invoiceInputSchema.safeParse({ ...base, lines: [] }).success).toBe(false);
    expect(invoiceInputSchema.safeParse({ ...base, due_date: "2026-11-01" }).success).toBe(false);
  });

  it("admite IGIC de Canarias con sus propios tipos", () => {
    const base = {
      kind: "factura",
      number: "F-2026-0001",
      issue_date: "2026-12-01",
      due_date: "",
      issuer: { name: "Ana", tax_id: "12345678Z", address: "", email: "" },
      client: { name: "Cliente SL", tax_id: "B12345678", address: "", email: "" },
      lines: [{ description: "Trabajo", quantity: 1, unit_price_cents: 100000 }],
      vat_rate: "21",
      irpf_rate: "15",
      notes: "",
    };
    // Sin impuesto indicado, es IVA (documentos antiguos).
    const old = invoiceInputSchema.safeParse(base);
    expect(old.success && old.data.tax).toBe("iva");
    expect(invoiceInputSchema.safeParse({ ...base, tax: "igic", vat_rate: "7" }).success).toBe(true);
    expect(invoiceInputSchema.safeParse({ ...base, tax: "igic", vat_rate: "21" }).success).toBe(false);
    expect(invoiceInputSchema.safeParse({ ...base, tax: "iva", vat_rate: "7" }).success).toBe(false);
    expect(invoiceInputSchema.safeParse({ ...base, tax: "otro" }).success).toBe(false);
    // 1.000 € + IGIC 7 % − IRPF 15 % = 920 €.
    expect(computeTotals(base.lines, 7, 15).total_cents).toBe(92000);
    expect(taxOf({})).toBe("iva");
    expect(taxOf({ tax: "igic" })).toBe("igic");
  });
});

describe("hábitos", () => {
  it("calcula la racha actual (contando hasta ayer si hoy no está marcado)", () => {
    const days = ["2026-12-10", "2026-12-12", "2026-12-13", "2026-12-14"];
    expect(currentStreak(days, "2026-12-14")).toBe(3);
    expect(currentStreak(days, "2026-12-15")).toBe(3);
    expect(currentStreak(days, "2026-12-16")).toBe(0);
    expect(bestStreak(days)).toBe(3);
    expect(lastNDays("2026-12-02", 3)).toEqual(["2026-11-30", "2026-12-01", "2026-12-02"]);
  });
});

describe("dinero", () => {
  it.each([
    ["1.234,56", 123456],
    ["1234,5", 123450],
    ["1,234.56", 123456],
    ["12", 1200],
    ["1.234", 123400],
    ["-3,10", -310],
    ["12,345", null],
    ["abc", null],
    ["", null],
  ])("parsea %s", (input, expected) => {
    expect(parseAmountToCents(input)).toBe(expected);
  });
  it("formatea para edición", () => expect(centsToInput(-1205)).toBe("-12,05"));
});

describe("finanzas", () => {
  const txs: Transaction[] = [
    { id: "1", kind: "ingreso", amount_cents: 200000, category: "Servicios", date: "2026-12-01", description: "" },
    { id: "2", kind: "gasto", amount_cents: 29400, category: "Cuota de autónomos", date: "2026-12-02", description: "" },
    { id: "3", kind: "gasto", amount_cents: 5000, category: "Software y suscripciones", date: "2026-12-05", description: "" },
    { id: "4", kind: "gasto", amount_cents: 1000, category: "Software y suscripciones", date: "2026-11-05", description: "" },
  ];
  it("resume el mes", () => {
    expect(summarizeMonth(txs, "2026-12")).toEqual({ month: "2026-12", income: 200000, expenses: 34400, balance: 165600 });
  });
  it("agrupa por categoría y genera la serie mensual", () => {
    expect(byCategory(txs, "2026-12")[0]).toEqual({ category: "Cuota de autónomos", cents: 29400 });
    const s = monthlySeries(txs, "2026-12", 3);
    expect(s.map((m) => m.month)).toEqual(["2026-10", "2026-11", "2026-12"]);
    expect(s[1].expenses).toBe(1000);
    expect(shiftMonth("2026-01", -1)).toBe("2025-12");
  });
  it("calcula la rentabilidad de la cartera", () => {
    const p = portfolioTotals([
      { id: "a", name: "Fondo", ticker: "", quantity: 10, buy_price_cents: 10000, current_price_cents: 11000 },
    ]);
    expect(p.gain_cents).toBe(10000);
    expect(p.gain_pct).toBeCloseTo(10);
  });
});

describe("fechas en Europe/Madrid", () => {
  it("convierte hora local a UTC respetando el horario de verano", () => {
    expect(zonedLocalToUtc("2026-01-15T10:00")?.toISOString()).toBe("2026-01-15T09:00:00.000Z");
    expect(zonedLocalToUtc("2026-07-15T10:00")?.toISOString()).toBe("2026-07-15T08:00:00.000Z");
    expect(utcToZonedLocalInput("2026-07-15T08:00:00.000Z")).toBe("2026-07-15T10:00");
    expect(zonedLocalToUtc("no-es-fecha")).toBeNull();
  });
  it("calcula el día de hoy en Madrid", () => {
    expect(todayISO(new Date("2026-12-31T23:30:00Z"))).toBe("2027-01-01");
    expect(addDays("2026-02-28", 1)).toBe("2026-03-01");
  });
});

describe("calendario .ics", () => {
  it("genera eventos con alarma y escapa el texto", () => {
    const ics = buildIcs(
      [{ uid: "1", title: "Reunión, cliente; nuevo", start: new Date("2026-12-20T09:00:00Z"), alarmMinutesBefore: 30 }],
      new Date("2026-12-15T00:00:00Z"),
    );
    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("SUMMARY:Reunión\\, cliente\\; nuevo");
    expect(ics).toContain("DTSTART:20261220T090000Z");
    expect(ics).toContain("TRIGGER:-PT30M");
    expect(ics).toContain("\r\n");
  });
});

describe("paquete para la gestoría", () => {
  it("resume solo las facturas del trimestre", async () => {
    const { quarterPack, quarterOf, previousQuarter } = await import("@/lib/tools/gestoria");
    expect(quarterOf("2026-12-16")).toEqual({ year: 2026, q: 4 });
    expect(previousQuarter({ year: 2027, q: 1 })).toEqual({ year: 2026, q: 4 });
    const inv = (n: string, date: string, extra = {}) => ({
      id: n, user_id: "u", kind: "factura", number: n, issue_date: date, due_date: "", status: "pendiente", created_at: date,
      issuer: { name: "Ana", tax_id: "", address: "", email: "" }, client: { name: "Cliente; SL", tax_id: "B1", address: "", email: "" },
      lines: [], vat_rate: 21, irpf_rate: 15, notes: "", subtotal_cents: 100000, vat_cents: 21000, irpf_cents: 15000, total_cents: 106000, ...extra,
    }) as never;
    const files = quarterPack(
      [inv("F-1", "2026-10-05"), inv("F-2", "2026-11-01", { status: "anulada" }), inv("F-3", "2026-09-30"), inv("F-4", "2026-12-01", { tax: "igic", vat_rate: 7, vat_cents: 7000 })],
      [{ id: "t", kind: "gasto", amount_cents: 5000, category: "Material", date: "2026-10-10", description: "Papel" }],
      { year: 2026, q: 4 },
    );
    const rows = files["facturas-emitidas.csv"].trim().split("\r\n");
    expect(rows).toHaveLength(3); // cabecera + F-1 + F-4
    expect(rows[1]).toContain('"Cliente; SL"');
    expect(files["LEEME-resumen.txt"]).toContain("IVA repercutido: 210,00 €");
    expect(files["LEEME-resumen.txt"]).toContain("IGIC repercutido: 70,00 €");
    expect(files["LEEME-resumen.txt"]).toContain("Gastos anotados en Finanzas: 50,00 €");
  });
});
