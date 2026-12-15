import { describe, expect, it } from "vitest";
import { loginSchema, registerSchema, safeNextPath } from "@/lib/validation/auth";
import {
  createMockSessionToken,
  hashPassword,
  verifyMockSessionToken,
  verifyPassword,
} from "@/lib/mock/session";

describe("safeNextPath (protección contra redirecciones abiertas)", () => {
  it.each([
    ["/panel/tareas", "/panel/tareas"],
    ["https://evil.com", "/panel"],
    ["//evil.com", "/panel"],
    ["/\\evil.com", "/panel"],
    [undefined, "/panel"],
    ["/x\r\nSet-Cookie: a=b", "/panel"],
  ])("%s → %s", (input, expected) => {
    expect(safeNextPath(input)).toBe(expected);
  });
});

describe("validación de formularios de acceso", () => {
  it("normaliza el email y exige contraseña", () => {
    const r = loginSchema.safeParse({ email: "  Ana@Example.COM ", password: "x" });
    expect(r.success && r.data.email).toBe("ana@example.com");
    expect(loginSchema.safeParse({ email: "no-es-email", password: "x" }).success).toBe(false);
  });

  it("el registro exige contraseña de 8+, confirmación y aceptar términos", () => {
    const base = { email: "a@b.es", password: "12345678", confirm: "12345678", terms: "on" };
    expect(registerSchema.safeParse(base).success).toBe(true);
    expect(registerSchema.safeParse({ ...base, password: "corta", confirm: "corta" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, confirm: "otra-cosa" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, terms: null }).success).toBe(false);
  });
});

describe("sesión simulada (modo de prueba)", () => {
  it("firma y verifica el token", () => {
    const t = createMockSessionToken("user-1");
    expect(verifyMockSessionToken(t)).toBe("user-1");
  });

  it("rechaza tokens manipulados", () => {
    const t = createMockSessionToken("user-1");
    const [data, sig] = t.split(".");
    const forged = Buffer.from(JSON.stringify({ uid: "admin", exp: 9e9 })).toString("base64url");
    expect(verifyMockSessionToken(`${forged}.${sig}`)).toBeNull();
    const flipped = (sig[0] === "x" ? "y" : "x") + sig.slice(1);
    expect(verifyMockSessionToken(`${data}.${flipped}`)).toBeNull();
    expect(verifyMockSessionToken("basura")).toBeNull();
  });

  it("hashea contraseñas con sal", () => {
    const h = hashPassword("secreto123");
    expect(h).not.toContain("secreto123");
    expect(verifyPassword("secreto123", h)).toBe(true);
    expect(verifyPassword("otra", h)).toBe(false);
  });
});
