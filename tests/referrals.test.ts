import { describe, expect, it } from "vitest";
import {
  canonicalEmail,
  inviteUrl,
  makeCode,
  normalizeCode,
  randomCode,
  referralProgress,
  REFERRALS_NEEDED,
} from "@/lib/referrals/rules";

describe("invitaciones: códigos", () => {
  it("genera códigos válidos y sin caracteres confusos", () => {
    for (let i = 0; i < 200; i++) {
      const c = randomCode();
      expect(normalizeCode(c)).toBe(c);
      expect(c).not.toMatch(/[01OIL]/);
    }
    expect(makeCode(new Uint8Array([0, 1, 2, 3, 4, 5, 6]))).toBe("ABCDEFG");
  });

  it("normaliza y rechaza códigos raros", () => {
    expect(normalizeCode(" abcd234 ")).toBe("ABCD234");
    expect(normalizeCode("abc")).toBeNull();
    expect(normalizeCode("ABC-123")).toBeNull();
    expect(normalizeCode("<script>")).toBeNull();
    expect(normalizeCode(undefined)).toBeNull();
  });

  it("construye el enlace", () => {
    expect(inviteUrl("https://masquedf.es/", "ABCD234")).toBe("https://masquedf.es/i/ABCD234");
  });
});

describe("invitaciones: alias del mismo email", () => {
  it("detecta alias de Gmail y etiquetas +", () => {
    expect(canonicalEmail("A.n.a+test@Gmail.com")).toBe(canonicalEmail("ana@gmail.com"));
    expect(canonicalEmail("ana@googlemail.com")).toBe("ana@gmail.com");
    expect(canonicalEmail("ana+1@empresa.es")).toBe("ana@empresa.es");
    expect(canonicalEmail("a.na@empresa.es")).not.toBe(canonicalEmail("ana@empresa.es"));
  });
});

describe("invitaciones: progreso", () => {
  it("pendiente, ganado y aplicado", () => {
    expect(REFERRALS_NEEDED).toBe(3);
    expect(referralProgress(0, null)).toMatchObject({ status: "pending", remaining: 3 });
    expect(referralProgress(2, null)).toMatchObject({ status: "pending", remaining: 1 });
    expect(referralProgress(3, null)).toMatchObject({ status: "earned", remaining: 0 });
    expect(referralProgress(5, null)).toMatchObject({ status: "earned", remaining: 0 });
    expect(referralProgress(3, "2026-12-16T00:00:00Z").status).toBe("applied");
  });
});
