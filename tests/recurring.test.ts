import { describe, expect, it } from "vitest";
import { addMonths, invoiceFromTemplate, nextAfter } from "@/lib/recurring/core";
import type { InvoiceRow } from "@/lib/tools/invoice";

describe("facturas recurrentes", () => {
  it("suma meses respetando el día y los meses cortos", () => {
    expect(addMonths("2026-01-15", 1)).toBe("2026-02-15");
    expect(addMonths("2026-01-31", 1)).toBe("2026-02-28");
    expect(addMonths("2026-02-28", 1, 31)).toBe("2026-03-31");
    expect(addMonths("2026-11-30", 3)).toBe("2027-02-28");
    expect(addMonths("2028-01-31", 1)).toBe("2028-02-29");
    expect(addMonths("2026-12-01", 12)).toBe("2027-12-01");
  });

  it("la siguiente fecha salta los periodos atrasados", () => {
    expect(nextAfter("2026-12-01", "mensual", "2026-12-01", 1)).toBe("2027-01-01");
    expect(nextAfter("2026-08-01", "mensual", "2026-12-18", 1)).toBe("2027-01-01");
    expect(nextAfter("2026-10-31", "trimestral", "2026-10-31", 31)).toBe("2027-01-31");
    expect(nextAfter("2026-12-18", "anual", "2026-12-18", 18)).toBe("2027-12-18");
  });

  it("copia la plantilla con número, fecha y vencimiento nuevos", () => {
    const src = {
      id: "s", user_id: "u", kind: "factura", number: "F-2026-0003", issue_date: "2026-11-01", due_date: "2026-11-16", status: "pagada",
      issuer: { name: "Ana" }, client: { name: "Cliente" }, lines: [], vat_rate: 21, irpf_rate: 15, notes: "Cuota mensual",
      subtotal_cents: 100, vat_cents: 21, irpf_cents: 15, total_cents: 106, public_token: "x".repeat(32),
    } as unknown as InvoiceRow;
    const r = invoiceFromTemplate(src, "F-2026-0010", "2026-12-01");
    expect(r).toMatchObject({ number: "F-2026-0010", issue_date: "2026-12-01", due_date: "2026-12-16", status: "pendiente", total_cents: 106, notes: "Cuota mensual" });
    expect(r).not.toHaveProperty("public_token");
    expect(invoiceFromTemplate({ ...src, due_date: "" }, "F-1", "2026-12-01").due_date).toBeNull();
  });
});
