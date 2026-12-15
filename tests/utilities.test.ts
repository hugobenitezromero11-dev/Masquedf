import { describe, expect, it } from "vitest";
import { balances, settle } from "@/lib/tools/split";
import { generatePassword, passphrase, passwordBits, strengthLabel, WORDS } from "@/lib/tools/passwords";
import { contactPayload, emailPayload, normalizeUrl, whatsappPayload, wifiPayload } from "@/lib/tools/qr";
import { encodeMp3 } from "@/lib/tools/mp3";

describe("dividir gastos", () => {
  it("reparte sin perder céntimos y salda con pocos pagos", () => {
    // Ana paga la cena (90 €) para los 3; Luis paga el taxi (20 €) para Ana y Luis.
    const bal = balances(3, [
      { description: "Cena", amount: 9000, paidBy: 0, among: [] },
      { description: "Taxi", amount: 2000, paidBy: 1, among: [0, 1] },
    ]);
    expect(bal.reduce((a, b) => a + b, 0)).toBe(0);
    expect(bal).toEqual([5000, -2000, -3000]);
    expect(settle(bal)).toEqual([
      { from: 2, to: 0, amount: 3000 },
      { from: 1, to: 0, amount: 2000 },
    ]);
  });
  it("reparte importes no divisibles exactamente", () => {
    const bal = balances(3, [{ description: "x", amount: 1000, paidBy: 0, among: [] }]);
    expect(bal.reduce((a, b) => a + b, 0)).toBe(0);
    expect(bal[1] + bal[2]).toBe(-666);
    expect(bal[0]).toBe(666);
  });
  it("ignora gastos no válidos", () => {
    expect(balances(2, [{ description: "x", amount: -5, paidBy: 0, among: [] }, { description: "y", amount: 100, paidBy: 9, among: [] }])).toEqual([0, 0]);
  });
});

describe("contraseñas", () => {
  const opts = { length: 16, lower: true, upper: true, digits: true, symbols: true, avoidSimilar: false };
  it("incluye todos los tipos elegidos y respeta la longitud", () => {
    for (let k = 0; k < 50; k++) {
      const p = generatePassword(opts);
      expect(p).toHaveLength(16);
      expect(p).toMatch(/[a-z]/);
      expect(p).toMatch(/[A-Z]/);
      expect(p).toMatch(/\d/);
      expect(p).toMatch(/[^a-zA-Z0-9]/);
    }
  });
  it("evita caracteres parecidos", () => {
    for (let k = 0; k < 30; k++) expect(generatePassword({ ...opts, length: 40, avoidSimilar: true })).not.toMatch(/[il1Lo0O]/);
  });
  it("frases de paso y fuerza", () => {
    const p = passphrase(5);
    expect(p.split("-")).toHaveLength(5);
    expect(WORDS.length).toBeGreaterThan(250);
    expect(new Set(WORDS).size).toBe(WORDS.length);
    expect(strengthLabel(passwordBits(opts)).label).toBe("Muy fuerte");
    expect(strengthLabel(30).label).toBe("Débil");
  });
});

describe("contenido de QR", () => {
  it("wifi escapa caracteres especiales", () => {
    expect(wifiPayload({ ssid: "Casa;Pepe", password: 'a"b', security: "WPA", hidden: false })).toBe(String.raw`WIFI:T:WPA;S:Casa\;Pepe;P:a\"b;;`);
    expect(wifiPayload({ ssid: "Bar", password: "x", security: "nopass", hidden: true })).toBe("WIFI:T:nopass;S:Bar;H:true;;");
  });
  it("vCard, urls, email y WhatsApp", () => {
    const v = contactPayload({ name: "Ana López", phone: "+34 600 11 22 33", email: "ana@x.es", company: "Lúa, S.L.", website: "lua.es" });
    expect(v).toContain("TEL;TYPE=CELL:+34600112233");
    expect(v).toContain("ORG:Lúa\\, S.L.");
    expect(v).toContain("URL:https://lua.es");
    expect(normalizeUrl("mailto:a@b.es")).toBe("mailto:a@b.es");
    expect(emailPayload("a@b.es", "Hola qué tal", "")).toBe("mailto:a@b.es?subject=Hola%20qu%C3%A9%20tal");
    expect(whatsappPayload("+34 600-11-22-33", "Hola")).toBe("https://wa.me/34600112233?text=Hola");
  });
});

describe("mp3", () => {
  it("codifica audio a un MP3 válido", async () => {
    const sr = 44100;
    const tone = new Float32Array(sr).map((_, i) => 0.5 * Math.sin((2 * Math.PI * 440 * i) / sr));
    const blob = await encodeMp3([tone, tone], sr, 128);
    const bytes = new Uint8Array(await blob.arrayBuffer());
    expect(bytes.length).toBeGreaterThan(10_000);
    // Cabecera de trama MPEG: 11 bits a 1
    expect(bytes[0]).toBe(0xff);
    expect(bytes[1] & 0xe0).toBe(0xe0);
  });
});
