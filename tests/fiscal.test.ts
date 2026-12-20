import { writeFileSync, mkdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { unzipSync, strFromU8 } from "fflate";
import { filingDeadline, model130, parseQuarter, previousQuarter, quarterFigures, quarterOf, taxPiggy, vatIncluded } from "@/lib/tools/fiscal";
import { quarterSheets, issuedInQuarter, gestoriaEmailText } from "@/lib/tools/gestoria";
import { buildQuarterZip } from "@/lib/tools/gestoria-zip";
import { invoicePdf, pdfFileName } from "@/lib/tools/invoice-pdf";
import { buildFiscalContext } from "@/lib/ia/fiscal-context";
import { newPublicToken, PUBLIC_TOKEN_RE } from "@/lib/quotes/token";
import { invoiceFromQuote, type InvoiceRow } from "@/lib/tools/invoice";
import type { Transaction } from "@/lib/tools/finance";

const inv = (n: string, date: string, extra: Partial<InvoiceRow> = {}): InvoiceRow =>
  ({
    id: n, user_id: "u", kind: "factura", number: n, issue_date: date, due_date: "", status: "pendiente", created_at: date,
    issuer: { name: "Ana López", tax_id: "12345678Z", address: "Calle Mayor 1\nMálaga", email: "ana@example.com", color: "#0f766e" },
    client: { name: "Cliente; SL", tax_id: "B1", address: "", email: "c@example.com" },
    lines: [{ description: "Diseño de logotipo y manual de marca con tipografías", quantity: 1, unit_price_cents: 100000 }],
    vat_rate: 21, irpf_rate: 15, notes: "", subtotal_cents: 100000, vat_cents: 21000, irpf_cents: 15000, total_cents: 106000, ...extra,
  }) as InvoiceRow;
const tx = (date: string, amount: number, extra: Partial<Transaction> = {}): Transaction =>
  ({ id: date + amount, kind: "gasto", amount_cents: amount, category: "Material y suministros", date, description: "", ...extra }) as Transaction;

describe("cálculos fiscales", () => {
  it("trimestres, plazos y parseo", () => {
    expect(quarterOf("2026-12-16")).toEqual({ year: 2026, q: 4 });
    expect(previousQuarter({ year: 2027, q: 1 })).toEqual({ year: 2026, q: 4 });
    expect(filingDeadline({ year: 2026, q: 1 })).toBe("2026-04-20");
    expect(filingDeadline({ year: 2026, q: 4 })).toBe("2027-02-01");
    expect(parseQuarter("2026-3")).toEqual({ year: 2026, q: 3 });
    expect(parseQuarter("2026-5")).toBeNull();
    expect(vatIncluded(12100, 21)).toBe(2100);
    expect(vatIncluded(5000, 0)).toBe(0);
  });

  it("303: devengado por tipos menos soportado; ignora anuladas y presupuestos", () => {
    const f = quarterFigures(
      [
        inv("F-1", "2026-10-05"),
        inv("F-2", "2026-11-01", { status: "anulada" }),
        inv("P-1", "2026-11-02", { kind: "presupuesto" }),
        inv("F-3", "2026-11-03", { vat_rate: 10, vat_cents: 10000 }),
        inv("F-4", "2026-12-01", { tax: "igic", vat_rate: 7, vat_cents: 7000 }),
      ],
      [tx("2026-10-10", 12100, { vat_rate: 21 }), tx("2026-10-11", 5000)],
      { year: 2026, q: 4 },
    );
    expect(f.facturas).toBe(3);
    expect(f.m303.devengado).toEqual([
      { rate: 21, base_cents: 100000, cuota_cents: 21000 },
      { rate: 10, base_cents: 100000, cuota_cents: 10000 },
    ]);
    expect(f.m303.soportado_cents).toBe(2100);
    expect(f.m303.resultado_cents).toBe(31000 - 2100);
    expect(f.m303.gastos_sin_iva).toBe(1);
    expect(f.igic?.devengado_cents).toBe(7000);
  });

  it("130: 20 % acumulado menos retenciones y pagos anteriores", () => {
    const invoices = [inv("F-1", "2026-02-01", { irpf_rate: 0, irpf_cents: 0 }), inv("F-2", "2026-05-01", { irpf_rate: 0, irpf_cents: 0 })];
    const txs = [tx("2026-02-10", 20000), tx("2026-02-11", 50000, { category: "Impuestos" })];
    // 1T: (1000 − 200) × 20 % = 160 €
    expect(model130(invoices, txs, { year: 2026, q: 1 }).resultado_cents).toBe(16000);
    // 2T: (2000 − 200) × 20 % = 360 € − 160 € ya pagados = 200 €
    const m2 = model130(invoices, txs, { year: 2026, q: 2 });
    expect(m2.pagos_anteriores_cents).toBe(16000);
    expect(m2.resultado_cents).toBe(20000);
    // Con retención del 15 %: 200 € − 150 € = 50 €; si las retenciones superan el 20 %, 0 (nunca negativo).
    expect(model130([inv("F-1", "2026-02-01")], [], { year: 2026, q: 1 }).resultado_cents).toBe(5000);
    expect(model130([inv("F-1", "2026-02-01", { irpf_cents: 30000 })], [], { year: 2026, q: 1 }).resultado_cents).toBe(0);
  });
});

describe("hucha de impuestos", () => {
  it("suma 303 + 130 del trimestre y calcula cuánto apartar de cada 100 €", () => {
    // 1 factura de 1.000 € + 21 % IVA − 15 % IRPF = 1.060 €; gasto de 121 € con IVA.
    const h = taxPiggy([inv("F-1", "2026-10-05")], [tx("2026-10-10", 12100, { vat_rate: 21 })], { year: 2026, q: 4 });
    expect(h.iva_cents).toBe(21000 - 2100);
    // 130: (1000 − 100) × 20 % = 180 € − 150 € retenidos = 30 €
    expect(h.irpf_cents).toBe(3000);
    expect(h.total_cents).toBe(18900 + 3000);
    expect(h.deadline).toBe("2027-02-01");
    expect(h.por_cada_100).toBe(Math.round((21900 / 106000) * 100));
  });

  it("IVA negativo no resta y sin facturas da 0", () => {
    const h = taxPiggy([], [tx("2026-10-10", 12100, { vat_rate: 21 })], { year: 2026, q: 4 });
    expect(h.iva_cents).toBe(0);
    expect(h.total_cents).toBe(0);
    expect(h.por_cada_100).toBe(0);
  });
});

describe("paquete para la gestoría", () => {
  const invoices = [inv("F-1", "2026-10-05"), inv("F-2", "2026-11-01", { status: "anulada" }), inv("F-3", "2026-09-30"), inv("F-4", "2026-12-01", { tax: "igic", vat_rate: 7, vat_cents: 7000 })];
  const txs = [tx("2026-10-10", 5000)];

  it("hojas de Excel con las facturas del trimestre y el resumen", () => {
    const qt = { year: 2026, q: 4 } as const;
    expect(issuedInQuarter(invoices, qt).map((d) => d.number)).toEqual(["F-1", "F-4"]);
    const [facturas, movs, resumen] = quarterSheets(invoices, txs, qt);
    expect(facturas.rows).toHaveLength(3);
    expect(facturas.rows[1][4]).toBe("1000.00");
    expect(movs.rows[1]).toContain("50.00");
    expect(resumen.rows.flat()).toContain("Resultado estimado del 130");
    expect(gestoriaEmailText(quarterFigures(invoices, txs, qt), "Ana", 4)).toContain("Las 2 facturas emitidas");
  });

  it("ZIP con PDF de cada factura, Excel y resumen", async () => {
    const pack = await buildQuarterZip(invoices, txs, { year: 2026, q: 4 });
    const files = unzipSync(pack.zip);
    const names = Object.keys(files).sort();
    expect(names).toEqual([
      "Facturas emitidas/Factura F-1.pdf",
      "Facturas emitidas/Factura F-4.pdf",
      "Libro 4T-2026 (facturas, ingresos y gastos).xlsx",
      "Resumen 4T-2026 (303 y 130).pdf",
    ]);
    expect(strFromU8(files["Facturas emitidas/Factura F-1.pdf"].subarray(0, 5))).toBe("%PDF-");
    expect(pack.filename).toBe("masquedf-gestoria-4T-2026.zip");
    mkdirSync(".mock-data", { recursive: true });
    writeFileSync(".mock-data/test-resumen.pdf", files["Resumen 4T-2026 (303 y 130).pdf"]);
  });
});

describe("PDF de factura y presupuesto", () => {
  it("genera un PDF con muchas líneas, acentos y euros", async () => {
    const lines = Array.from({ length: 40 }, (_, i) => ({ description: `Concepto número ${i + 1} — revisión «ñandú» ${"texto largo ".repeat(i % 5)}`, quantity: 1.5, unit_price_cents: 1999 }));
    const pdf = await invoicePdf(inv("P-2026-0001", "2026-12-01", { kind: "presupuesto", lines, due_date: "2026-12-31", notes: "Válido 30 días.\nPago 50 % por adelantado." }));
    expect(pdf.length).toBeGreaterThan(2000);
    writeFileSync(".mock-data/test-presupuesto.pdf", pdf);
    expect(pdfFileName({ kind: "presupuesto", number: "P/2026 1" })).toBe("Presupuesto P_2026_1.pdf");
  });
});

describe("presupuestos compartidos", () => {
  it("token secreto con formato fijo", () => {
    const a = newPublicToken();
    expect(a).toMatch(PUBLIC_TOKEN_RE);
    expect(newPublicToken()).not.toBe(a);
  });
  it("la factura hereda conceptos e impuestos del presupuesto", () => {
    const f = invoiceFromQuote(inv("P-1", "2026-11-01", { kind: "presupuesto", tax: "igic", vat_rate: 7 }), "F-2026-0009", "2026-12-17");
    expect(f).toMatchObject({ kind: "factura", number: "F-2026-0009", issue_date: "2026-12-17", tax: "igic", vat_rate: 7, status: "pendiente" });
    expect(f.notes).toContain("Según presupuesto P-1");
  });
});

describe("contexto del asistente con tus datos", () => {
  it("incluye trimestres, pendientes de cobro y comparativa", () => {
    const ctx = buildFiscalContext(
      [inv("F-1", "2026-10-05", { due_date: "2026-11-01" }), inv("F-0", "2025-10-05", { status: "pagada" })],
      [tx("2026-10-10", 12100, { vat_rate: 21 })],
      "2026-12-17",
    );
    expect(ctx).toContain("4T 2026 (en curso)");
    expect(ctx).toContain("1T 2025");
    expect(ctx).toContain("F-1 · Cliente; SL");
    expect(ctx).toContain("VENCIDA");
    expect(ctx).toContain("2025 hasta el mismo día");
    expect(ctx.length).toBeLessThan(6000);
  });
  it("sin datos lo dice", () => {
    expect(buildFiscalContext([], [], "2026-12-17")).toContain("todavía no tiene facturas");
  });
});

describe("enlace de pago", () => {
  it("añade el importe a PayPal.me y deja otros enlaces igual", async () => {
    const { payLink, brandSchema } = await import("@/lib/tools/invoice-brand");
    expect(payLink("https://paypal.me/anadiseno", 106000)).toBe("https://paypal.me/anadiseno/1060.00EUR");
    expect(payLink("https://www.paypal.me/anadiseno/50", 106000)).toBe("https://www.paypal.me/anadiseno/50");
    expect(payLink("https://buy.stripe.com/abc123", 106000)).toBe("https://buy.stripe.com/abc123");
    expect(payLink("javascript:alert(1)", 100)).toBeNull();
    expect(payLink("", 100)).toBeNull();
    expect(brandSchema.parse({ pay_url: "paypal.me/ana" }).pay_url).toBe("https://paypal.me/ana");
    expect(brandSchema.safeParse({ pay_url: "http://inseguro.com/pagar" }).success).toBe(false);
    expect(brandSchema.safeParse({ pay_url: "javascript:alert(1)" }).success).toBe(false);
  });
});

describe("filingDeadline con días hábiles", () => {
  it("pasa al lunes si el plazo cae en fin de semana", async () => {
    const { filingDeadline, nextWorkingDay } = await import("@/lib/tools/fiscal");
    expect(filingDeadline({ year: 2026, q: 4 })).toBe("2027-02-01"); // 30/01/2027 es sábado
    expect(filingDeadline({ year: 2027, q: 4 })).toBe("2028-01-31"); // 30/01/2028 es domingo
    expect(filingDeadline({ year: 2027, q: 1 })).toBe("2027-04-20"); // martes
    expect(filingDeadline({ year: 2026, q: 3 })).toBe("2026-10-20");
    expect(nextWorkingDay("2027-02-28")).toBe("2027-03-01");
  });
});
