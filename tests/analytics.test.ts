import { describe, expect, it } from "vitest";
import { cleanPath, deviceOf, freeInvoiceFunnel, isBot, isTrialClick, normalizeRef, summarize, toEvent, type StoredEvent } from "@/lib/analytics/events";

const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1";
const MAC = "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 Chrome/131.0 Safari/537.36";

describe("estadísticas: limpieza de datos", () => {
  it("guarda solo la ruta, sin parámetros, y no cuenta la zona privada", () => {
    expect(cleanPath("/?ref=tiktok&email=a@b.c")).toBe("/");
    expect(cleanPath("/precios/#x")).toBe("/precios");
    expect(cleanPath("/panel/facturas")).toBeNull();
    expect(cleanPath("/cuenta")).toBeNull();
    expect(cleanPath("/estadisticas")).toBeNull();
    expect(cleanPath("/api/a")).toBeNull();
    expect(cleanPath("/registro")).toBe("/registro");
  });

  it("reconoce de dónde viene la visita", () => {
    expect(normalizeRef(undefined)).toBe("directo");
    expect(normalizeRef("ref:TikTok")).toBe("tiktok");
    expect(normalizeRef("ref:<script>")).toBe("script");
    expect(normalizeRef("https://www.google.es/")).toBe("google");
    expect(normalizeRef("https://l.instagram.com/?u=x")).toBe("instagram");
    expect(normalizeRef("https://vm.tiktok.com/abc")).toBe("tiktok");
    expect(normalizeRef("https://t.co/xyz")).toBe("x");
    expect(normalizeRef("https://masquedf.netlify.app/registro", "masquedf.netlify.app")).toBe("directo");
    expect(normalizeRef("https://blog.ejemplo.com/post")).toBe("blog.ejemplo.com");
    expect(normalizeRef("no es url")).toBe("directo");
  });

  it("distingue dispositivos y descarta robots", () => {
    expect(deviceOf(IPHONE)).toBe("movil");
    expect(deviceOf("Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)")).toBe("tablet");
    expect(deviceOf(MAC)).toBe("escritorio");
    expect(isBot("Googlebot/2.1")).toBe(true);
    expect(isBot("")).toBe(true);
    expect(isBot(IPHONE)).toBe(false);
  });

  it("convierte el evento del navegador y rechaza clics sin nombre", () => {
    expect(toEvent({ k: "view", p: "/?x=1", r: "ref:ig" }, IPHONE)).toEqual({ kind: "view", path: "/", name: null, ref: "ig", device: "movil" });
    expect(toEvent({ k: "click", p: "/", n: "Empezar (portada)" }, MAC)?.name).toBe("Empezar (portada)");
    expect(toEvent({ k: "click", p: "/", n: "<>" }, MAC)).toBeNull();
    expect(toEvent({ k: "view", p: "/panel" }, MAC)).toBeNull();
  });
});

describe("estadísticas: resumen", () => {
  const now = new Date("2026-12-15T12:00:00Z");
  const ev = (p: Partial<StoredEvent>): StoredEvent => ({
    kind: "view", path: "/", name: null, ref: "directo", device: "movil", visitor: "a", created_at: "2026-12-15T10:00:00Z", ...p,
  });

  it("cuenta visitas, personas únicas por día, orígenes y clics", () => {
    const s = summarize(
      [
        ev({}),
        ev({ path: "/registro" }),
        ev({ visitor: "b", ref: "tiktok", device: "escritorio" }),
        ev({ visitor: "a", created_at: "2026-12-14T10:00:00Z" }),
        ev({ kind: "click", name: "Empezar (portada)" }),
        ev({ kind: "click", name: "Empezar (portada)" }), // misma persona, mismo día
        ev({ kind: "click", name: "Empezar (precio)" }),
        ev({ created_at: "2026-10-01T10:00:00Z" }), // fuera del periodo
      ],
      [
        { created_at: "2026-12-15T09:00:00Z", confirmed: true },
        { created_at: "2026-01-01T09:00:00Z", confirmed: false },
      ],
      [
        { status: "active", cancel_at_period_end: false },
        { status: "active", cancel_at_period_end: true },
        { status: "past_due", cancel_at_period_end: false },
        { status: "canceled", cancel_at_period_end: false },
      ],
      7,
      now,
    );
    expect(s.visitas).toBe(4);
    expect(s.personas).toBe(3); // a y b hoy, a ayer
    expect(s.porDia).toHaveLength(7);
    expect(s.porDia.at(-1)).toEqual({ dia: "2026-12-15", visitas: 3, personas: 2, registros: 1 });
    expect(s.paginas[0]).toEqual({ clave: "/", n: 3 });
    expect(s.origenes).toEqual([{ clave: "directo", n: 2 }, { clave: "tiktok", n: 1 }]);
    expect(s.clics).toEqual([{ clave: "Empezar (portada)", n: 1 }, { clave: "Empezar (precio)", n: 1 }]);
    expect(s.empezar).toBe(1);
    expect(s.registros).toEqual({ total: 2, confirmados: 1, enPeriodo: 1 });
    expect(s.suscripciones).toEqual({ activas: 2, seCancelan: 1, impagadas: 1, canceladas: 1 });
  });
});

describe("factura gratis → prueba", () => {
  it("reconoce los botones de la prueba (con la flecha ya quitada)", () => {
    expect(isTrialClick("Empezar (portada)")).toBe(true);
    expect(isTrialClick("Prueba gratis (barra fija)")).toBe(true);
    expect(isTrialClick("Límite factura gratis  registro")).toBe(true);
    expect(isTrialClick("Factura gratis (registro)")).toBe(false);
    expect(isTrialClick("Factura gratis (PDF)")).toBe(false);
  });

  it("cuenta solo a quien pulsa la prueba después de su factura, el mismo día", () => {
    const at = (h: number) => `2026-12-18T${String(h).padStart(2, "0")}:00:00.000Z`;
    const r = freeInvoiceFunnel(
      [
        { created_at: at(9), visitor: "a", name: "Factura gratis (PDF)" },
        { created_at: at(10), visitor: "a", name: "Límite factura gratis  registro" },
        { created_at: at(9), visitor: "b", name: "Empezar (portada)" },
        { created_at: at(10), visitor: "b", name: "Factura gratis (PDF)" },
        { created_at: at(11), visitor: "c", name: "Factura gratis (PDF)" },
        { created_at: at(12), visitor: "c", name: "Factura gratis (PDF)" },
      ],
      "2026-12-01",
    );
    expect(r).toEqual({ facturasGratis: 3, facturasGratisPrueba: 1 });
  });
});
