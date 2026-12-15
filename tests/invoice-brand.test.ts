import { describe, expect, it } from "vitest";
import { brandOf, brandSchema, formatIban, ibanValid, initials, inkFor, textOn } from "@/lib/tools/invoice-brand";
import { invoiceInputSchema } from "@/lib/tools/invoice";

const PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";

describe("marca de factura", () => {
  it("valida IBAN con dígito de control", () => {
    expect(ibanValid("ES91 2100 0418 4502 0005 1332")).toBe(true);
    expect(ibanValid("es9121000418450200051332")).toBe(true);
    expect(ibanValid("ES91 2100 0418 4502 0005 1333")).toBe(false);
    expect(ibanValid("ES91 2100")).toBe(false);
    expect(ibanValid("DE89370400440532013000")).toBe(true);
    expect(formatIban("es9121000418450200051332")).toBe("ES91 2100 0418 4502 0005 1332");
  });

  it("todo es opcional y tiene valores por defecto", () => {
    const b = brandSchema.parse({});
    expect(b).toMatchObject({ template: "moderna", color: "#4f46e5", logo: "", iban: "" });
    expect(brandOf(undefined).template).toBe("moderna");
  });

  it("rechaza logos que no son imágenes rasterizadas (p. ej. SVG o HTML)", () => {
    expect(brandSchema.safeParse({ logo: PNG }).success).toBe(true);
    expect(brandSchema.safeParse({ logo: "data:image/svg+xml;base64,PHN2Zz4=" }).success).toBe(false);
    expect(brandSchema.safeParse({ logo: "javascript:alert(1)" }).success).toBe(false);
    expect(brandSchema.safeParse({ logo: "data:image/png;base64," + "A".repeat(400_000) }).success).toBe(false);
  });

  it("rechaza color, plantilla y web no válidos", () => {
    expect(brandSchema.safeParse({ color: "red" }).success).toBe(false);
    expect(brandSchema.safeParse({ color: "#ABCDEF" }).data?.color).toBe("#abcdef");
    expect(brandSchema.safeParse({ template: "otra" }).success).toBe(false);
    expect(brandSchema.safeParse({ website: "www.ejemplo.es" }).success).toBe(true);
    expect(brandSchema.safeParse({ website: "no es una web" }).success).toBe(false);
  });

  it("brandOf conserva los campos válidos de documentos antiguos", () => {
    const b = brandOf({ name: "Ana", color: "#123456", template: "rara", logo: "x" });
    expect(b.color).toBe("#123456");
    expect(b.template).toBe("moderna");
    expect(b.logo).toBe("");
  });

  it("elige colores legibles", () => {
    expect(textOn("#4f46e5")).toBe("#ffffff");
    expect(textOn("#fde047")).toBe("#0f172a");
    expect(inkFor("#fde047")).toBe("#0f172a");
    expect(inkFor("#4f46e5")).toBe("#4f46e5");
  });

  it("genera iniciales para el monograma", () => {
    expect(initials("Estudio Lúa Diseño")).toBe("EL");
    expect(initials("Talleres Costa S.L.")).toBe("TC");
    expect(initials("")).toBe("·");
  });

  it("el esquema de factura acepta la marca dentro del emisor", () => {
    const r = invoiceInputSchema.safeParse({
      kind: "factura",
      number: "F-1",
      issue_date: "2026-12-15",
      due_date: "",
      issuer: { name: "Ana", tax_id: "", address: "", email: "", logo: PNG, iban: "es9121000418450200051332", template: "elegante" },
      client: { name: "Cliente", tax_id: "", address: "", email: "" },
      lines: [{ description: "Diseño", quantity: 1, unit_price_cents: 1000 }],
      vat_rate: 21,
      irpf_rate: 15,
      notes: "",
    });
    expect(r.success).toBe(true);
    expect(r.data?.issuer.iban).toBe("ES91 2100 0418 4502 0005 1332");
    expect(r.data?.issuer.template).toBe("elegante");
  });
});
