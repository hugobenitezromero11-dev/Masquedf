import { describe, expect, it } from "vitest";
import { EMAIL_KINDS, renderEmail, taxCampaign } from "@/lib/emails/templates";
import { safeEqual, unsubscribeToken, verifyUnsubscribe } from "@/lib/emails/token";

const base = "https://masquedf.es";
const unsubscribe = "https://masquedf.es/api/emails/baja?u=x&t=y";

describe("emails automáticos", () => {
  it("todas las plantillas tienen asunto, botón y enlace de baja", () => {
    for (const kind of EMAIL_KINDS) {
      const e = renderEmail(kind, { base, unsubscribe });
      expect(e.subject.length).toBeGreaterThan(10);
      expect(e.html).toContain("https://masquedf.es/email/logo.png");
      expect(e.html).toContain("u=x&amp;t=y");
      expect(e.text).toContain(unsubscribe);
      expect(e.text).not.toMatch(/<[a-z]/);
    }
  });
  it("el aviso de fin de prueba resume lo que ha hecho", () => {
    const e = renderEmail("fin_prueba", { base, unsubscribe, extra: { facturas: 4, tareas: 9, notas: 2, movimientos: 0 } });
    expect(e.html).toContain(">4<");
    expect(e.html).toContain("facturas");
    const empty = renderEmail("fin_prueba", { base, unsubscribe, extra: {} });
    expect(empty.html).not.toContain("movimientos</div>");
  });
  it("el recordatorio de impuestos se manda solo en sus fechas", () => {
    expect(taxCampaign(new Date("2027-04-10T09:00:00Z"))).toEqual({ kind: "impuestos_2027_1", year: 2027, quarter: 1 });
    expect(taxCampaign(new Date("2027-10-17T09:00:00Z"))?.kind).toBe("impuestos_2027_3");
    expect(taxCampaign(new Date("2028-01-20T09:00:00Z"))).toEqual({ kind: "impuestos_2027_4", year: 2027, quarter: 4 });
    expect(taxCampaign(new Date("2027-04-19T09:00:00Z"))).toBeNull();
    expect(taxCampaign(new Date("2027-05-10T09:00:00Z"))).toBeNull();
    const e = renderEmail("impuestos_2027_4", { base, unsubscribe });
    expect(e.subject).toContain("31 de enero"); // 30/01/2028 es domingo
    expect(e.html).toContain("2028");
    expect(e.html).toContain("390");
    expect(e.text).toContain(unsubscribe);
    expect(renderEmail("impuestos_2027_2", { base, unsubscribe }).subject).toContain("20 de julio");
  });
  it("el enlace de baja va firmado", async () => {
    const t = await unsubscribeToken("secreto", "u1");
    expect(t).toMatch(/^[0-9a-f]{32}$/);
    expect(await verifyUnsubscribe("secreto", "u1", t)).toBe(true);
    expect(await verifyUnsubscribe("secreto", "u2", t)).toBe(false);
    expect(await verifyUnsubscribe("otro", "u1", t)).toBe(false);
    expect(await verifyUnsubscribe("secreto", "u1", "zz")).toBe(false);
    expect(safeEqual("a", "a")).toBe(true);
    expect(safeEqual("a", "b")).toBe(false);
  });
});
