import { describe, expect, it } from "vitest";
import { onboardingProgress } from "@/lib/onboarding";

const doc = (issuer: Record<string, unknown>, client: Record<string, unknown> = { name: "" }) =>
  ({ kind: "factura", issuer, client }) as never;

describe("onboardingProgress", () => {
  it("sin datos no hay nada hecho", () => {
    const p = onboardingProgress([], 0);
    expect(p).toMatchObject({ done: 0, total: 5, percent: 0, complete: false });
  });

  it("detecta datos, marca, cliente, factura y gasto", () => {
    const p = onboardingProgress([doc({ name: "Ana", tax_id: "12345678Z", color: "#059669" }, { name: "Cliente SL" })], 2);
    expect(p.steps.map((s) => s.done)).toEqual([true, true, true, true, true]);
    expect(p).toMatchObject({ percent: 100, complete: true });
  });

  it("el color por defecto no cuenta como marca", () => {
    const p = onboardingProgress([doc({ name: "Ana", tax_id: "", color: "#4F46E5", template: "moderna" })], 0);
    expect(p.steps.find((s) => s.id === "marca")?.done).toBe(false);
    expect(p.steps.find((s) => s.id === "datos")?.done).toBe(false);
    expect(p.done).toBe(1);
  });
});
