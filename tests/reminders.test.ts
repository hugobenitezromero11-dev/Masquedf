import { describe, expect, it } from "vitest";
import { daysOverdue, nextReminderDate, reminderText } from "@/lib/reminders/core";
import { claimLetterBlocks } from "@/lib/reminders/letter";
import { lateInterest } from "@/lib/tools/calculators";
import type { InvoiceRow } from "@/lib/tools/invoice";

describe("reclamar impagos", () => {
  it("programa los avisos a 1, 7 y 15 días del vencimiento", () => {
    expect(nextReminderDate("2026-12-01", 0, "2026-11-20")).toBe("2026-12-02");
    expect(nextReminderDate("2026-12-01", 1, "2026-12-02")).toBe("2026-12-08");
    expect(nextReminderDate("2026-12-01", 2, "2026-12-08")).toBe("2026-12-16");
    expect(nextReminderDate("2026-12-01", 3, "2026-12-16")).toBeNull();
  });

  it("si se activa tarde, el aviso sale hoy", () => {
    expect(nextReminderDate("2026-11-01", 0, "2026-12-18")).toBe("2026-12-18");
  });

  it("deja días entre avisos aunque se activen tarde", () => {
    // Vencida hace semanas: el 1.º sale hoy, el 2.º 6 días después y el 3.º 8 días más tarde.
    expect(nextReminderDate("2026-11-01", 1, "2026-12-18", "2026-12-18")).toBe("2026-12-24");
    expect(nextReminderDate("2026-11-01", 2, "2026-12-24", "2026-12-24")).toBe("2027-01-01");
  });

  it("cuenta los días de retraso", () => {
    expect(daysOverdue("2026-12-01", "2026-12-18")).toBe(17);
    expect(daysOverdue("2026-12-20", "2026-12-18")).toBe(0);
  });

  it("los avisos van de amable a firme", () => {
    const d = { who: "Ana", client: "Juan", number: "F-1", total: "100,00 €", due: "1 dic 2026", days: 17 };
    expect(reminderText(1, d).subject).toMatch(/^Recordatorio/);
    expect(reminderText(2, d).subject).toMatch(/^Segundo aviso/);
    expect(reminderText(3, d).paras.join(" ")).toMatch(/10 días/);
  });

  it("la carta cita la Ley 3/2004 solo si el cliente es empresa o autónomo", () => {
    const inv = {
      kind: "factura",
      number: "F-2026-0007",
      issue_date: "2026-11-01",
      due_date: "2026-12-01",
      status: "pendiente",
      issuer: { name: "Ana García", tax_id: "12345678Z", address: "Calle Mayor 1, Madrid", email: "ana@example.com", iban: "ES00 0000 0000 0000 0000 0000" },
      client: { name: "Cliente SL", tax_id: "B12345678", address: "", email: "c@example.com" },
      lines: [],
      total_cents: 30000,
    } as unknown as InvoiceRow;
    const text = (b: boolean) => JSON.stringify(claimLetterBlocks(inv, { business: b, today: "2026-12-18" }));
    expect(text(true)).toMatch(/Ley 3\/2004/);
    expect(text(true)).toMatch(/40 euros/);
    expect(text(false)).not.toMatch(/Ley 3\/2004/);
    expect(text(false)).toMatch(/F-2026-0007/);
    expect(text(false)).toMatch(/17 días de retraso/);
  });
});

describe("intereses de demora", () => {
  it("calcula interés simple más 40 €", () => {
    const r = lateInterest(100000, "2026-01-01", "2026-12-27", 10.4);
    expect(r.days).toBe(360);
    expect(r.interest).toBe(Math.round((100000 * 0.104 * 360) / 365));
    expect(r.fee).toBe(4000);
    expect(lateInterest(100000, "2026-02-01", "2026-01-01", 10.4)).toMatchObject({ days: 0, interest: 0, fee: 0 });
  });
});
