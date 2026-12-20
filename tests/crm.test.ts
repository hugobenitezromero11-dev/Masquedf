import { describe, expect, it } from "vitest";
import { nextStage, pipeline } from "@/lib/crm/core";

describe("crm", () => {
  it("avanza por el embudo", () => {
    expect(nextStage("nuevo")).toBe("contactado");
    expect(nextStage("propuesta")).toBe("ganado");
    expect(nextStage("ganado")).toBeNull();
  });
  it("resume el embudo", () => {
    const p = pipeline([
      { stage: "nuevo", value_cents: 1000 },
      { stage: "propuesta", value_cents: 2000 },
      { stage: "ganado", value_cents: 5000 },
      { stage: "perdido", value_cents: 700 },
      { stage: "ganado", value_cents: 100 },
    ]);
    expect(p).toEqual({ openCents: 3000, wonCents: 5100, winRate: 67 });
    expect(pipeline([]).winRate).toBeNull();
  });
});
