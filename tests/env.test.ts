import { afterEach, describe, expect, it, vi } from "vitest";
import { authMode, mockAllowed, paymentsMode } from "@/lib/env";

afterEach(() => vi.unstubAllEnvs());

describe("modo de prueba", () => {
  it("nunca se activa en Vercel Production, aunque se fuerce", () => {
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("ALLOW_MOCK_MODE", "true");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("STRIPE_SECRET_KEY", "");
    expect(mockAllowed()).toBe(false);
    expect(authMode()).toBe("unconfigured");
    expect(paymentsMode()).toBe("unconfigured");
  });

  it("nunca se activa en producción de Cloudflare, aunque se fuerce", () => {
    vi.stubEnv("APP_ENV", "production");
    vi.stubEnv("ALLOW_MOCK_MODE", "true");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("STRIPE_SECRET_KEY", "");
    expect(mockAllowed()).toBe(false);
    expect(authMode()).toBe("unconfigured");
  });

  it("se activa en desarrollo si faltan claves", () => {
    vi.stubEnv("VERCEL_ENV", "");
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("STRIPE_SECRET_KEY", "");
    expect(authMode()).toBe("mock");
    expect(paymentsMode()).toBe("mock");
  });

  it("usa los servicios reales cuando están configurados", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://x.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "service");
    vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_x");
    vi.stubEnv("STRIPE_WEBHOOK_SECRET", "whsec_x");
    vi.stubEnv("STRIPE_PRICE_ID", "price_x");
    expect(authMode()).toBe("supabase");
    expect(paymentsMode()).toBe("stripe");
  });

  it("no se activa con next start salvo que se pida explícitamente", () => {
    vi.stubEnv("VERCEL_ENV", "");
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("ALLOW_MOCK_MODE", "");
    expect(mockAllowed()).toBe(false);
    vi.stubEnv("ALLOW_MOCK_MODE", "true");
    expect(mockAllowed()).toBe(true);
  });
});
