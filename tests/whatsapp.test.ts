import { describe, expect, it } from "vitest";
import { botSystem, fallbackReply, parseWebhook, validSignature, wantsHuman } from "@/lib/whatsapp/core";

const facts = { price: "4,99 €/mes", trialDays: 3, verifactuListo: false, email: "a@example.com", url: "https://masquedf.es" };

describe("bot de WhatsApp", () => {
  it("lee los mensajes del webhook e ignora los estados", () => {
    const body = {
      entry: [
        {
          changes: [
            {
              field: "messages",
              value: {
                contacts: [{ wa_id: "34600000000", profile: { name: "Lucía" } }],
                messages: [
                  { id: "m1", from: "34600000000", type: "text", text: { body: " ¿Cuánto cuesta? " } },
                  { id: "m2", from: "34600000000", type: "image", image: {} },
                ],
              },
            },
            { field: "messages", value: { statuses: [{ id: "s1", status: "read" }] } },
          ],
        },
      ],
    };
    expect(parseWebhook(body)).toEqual([
      { id: "m1", from: "34600000000", name: "Lucía", text: "¿Cuánto cuesta?", type: "text" },
      { id: "m2", from: "34600000000", name: "Lucía", text: null, type: "image" },
    ]);
    expect(parseWebhook({})).toEqual([]);
  });

  it("comprueba la firma de Meta", async () => {
    const raw = '{"a":1}';
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode("secreto"), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    const sig = "sha256=" + Array.from(new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(raw))), (b) => b.toString(16).padStart(2, "0")).join("");
    expect(await validSignature(raw, sig, "secreto")).toBe(true);
    expect(await validSignature(raw + " ", sig, "secreto")).toBe(false);
    expect(await validSignature(raw, null, "secreto")).toBe(false);
  });

  it("detecta cuándo piden una persona y responde sin IA", () => {
    expect(wantsHuman("Quiero hablar con una persona")).toBe(true);
    expect(wantsHuman("¿Cuánto cuesta?")).toBe(false);
    expect(fallbackReply("¿cuánto cuesta?", facts)).toContain("4,99 €/mes");
    expect(fallbackReply("y lo de verifactu?", facts)).toContain("/verifactu");
    expect(botSystem(facts)).toContain("muy pronto");
  });
});
