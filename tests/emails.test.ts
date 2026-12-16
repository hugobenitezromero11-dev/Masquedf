import { describe, expect, it } from "vitest";
import { EMAIL_KINDS, renderEmail } from "@/lib/emails/templates";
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
