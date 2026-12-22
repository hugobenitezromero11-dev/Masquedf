import { describe, expect, it } from "vitest";
import { normalizePaper } from "@/lib/ia/paper";
import { PAPER_EXAMPLES, PAPER_FREE_USES } from "@/lib/ia/paper-shared";
import { paperCookieValue, paperUsed } from "@/lib/ia/paper-quota";

describe("normalizePaper", () => {
  it("nunca lanza y marca ilegible lo que no trae conclusión", () => {
    expect(normalizePaper("basura").legible).toBe(false);
    expect(normalizePaper(null).legible).toBe(false);
    expect(normalizePaper({ legible: true, titulo: " " }).legible).toBe(false);
  });
  it("rellena lo que falta y recorta", () => {
    const r = normalizePaper({ legible: true, titulo: "Te  suben\nel seguro", pasos: ["a", "", 3, "b", "c", "d", "e", "f"] });
    expect(r).toMatchObject({ legible: true, titulo: "Te suben el seguro", importe: "No aparece", tipo: "Documento", carta: "" });
    expect(r.pasos).toEqual(["a", "b", "c", "d", "e"]);
  });
  it("los ejemplos cuadran", () => {
    for (const e of PAPER_EXAMPLES) expect(normalizePaper(e.result)).toEqual(e.result);
    const cents = PAPER_EXAMPLES[0].rows.reduce((a, r) => a + Math.round(parseFloat(r.v.replace(",", ".")) * 100), 0);
    expect(cents).toBe(6470);
  });
});

describe("cookie de papeles gratis", () => {
  it("lee los usos firmados y no acepta cookies cambiadas", () => {
    expect(paperUsed(undefined)).toBe(0);
    expect(paperUsed(paperCookieValue(2))).toBe(2);
    expect(paperUsed("0." + paperCookieValue(2).split(".")[1])).toBe(PAPER_FREE_USES);
    expect(paperUsed("0")).toBe(PAPER_FREE_USES);
    expect(paperUsed("-5.x")).toBe(PAPER_FREE_USES);
  });
});
