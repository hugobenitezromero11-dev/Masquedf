import { describe, expect, it } from "vitest";
import {
  cleanTable,
  defaultCleanOptions,
  detectDelimiter,
  extractContactsFromText,
  neutralizeFormula,
  normalizePhone,
  parseCsv,
  parseVcf,
  titleCase,
  toCsv,
  toTable,
  toVcf,
} from "@/lib/tools/data-cleaner";

describe("CSV", () => {
  it("detecta el separador", () => {
    expect(detectDelimiter("a;b;c\n1;2;3")).toBe(";");
    expect(detectDelimiter("a,b\n1,2")).toBe(",");
    expect(detectDelimiter("a\tb\n1\t2")).toBe("\t");
    expect(detectDelimiter("solo una columna\notra")).toBeNull();
  });

  it("respeta comillas, comillas escapadas, saltos de línea y BOM", () => {
    const rows = parseCsv('﻿nombre,nota\r\n"Pérez, Ana","dijo ""hola""\nadiós"\r\nLuis,ok');
    expect(rows).toEqual([
      ["nombre", "nota"],
      ["Pérez, Ana", 'dijo "hola"\nadiós'],
      ["Luis", "ok"],
    ]);
  });

  it("exporta CSV escapando y neutralizando fórmulas", () => {
    const csv = toCsv({ headers: ["a", "b"], rows: [["=HYPERLINK(\"x\")", "1,5"], ["-12", "@cmd"]] });
    expect(csv).toContain(`"'=HYPERLINK(""x"")"`);
    expect(csv).toContain('"1,5"');
    expect(csv).toContain("-12,'@cmd");
    expect(neutralizeFormula("+34600000000")).toBe("+34600000000");
  });
});

describe("limpieza", () => {
  const table = toTable(
    parseCsv(
      [
        "Nombre,Email,Teléfono",
        "  ana  GARCÍA ,ANA@Example.com , 600 11 22 33",
        "Ana García,ana@example.com,600112233",
        ",,",
        "luis de la fuente,correo-malo,0034 699 000 111",
      ].join("\n"),
    ),
    true,
  );

  it("normaliza emails y teléfonos y elimina duplicados y vacías", () => {
    const { table: out, stats, kinds } = cleanTable(table, { ...defaultCleanOptions, capitalizeNames: true });
    expect(kinds).toEqual(["name", "email", "phone"]);
    expect(out.rows).toEqual([
      ["Ana García", "ana@example.com", "+34600112233"],
      ["Luis de la Fuente", "correo-malo", "+34699000111"],
    ]);
    expect(stats).toMatchObject({ inputRows: 4, outputRows: 2, emptyRemoved: 1, duplicatesRemoved: 1, invalidEmails: 1 });
  });

  it("puede descartar filas con email inválido y deduplicar por columna", () => {
    const { table: out, stats } = cleanTable(table, {
      ...defaultCleanOptions,
      dropInvalidEmails: true,
      dedupe: "column",
      dedupeColumn: 1,
    });
    expect(out.rows).toHaveLength(1);
    expect(stats.invalidEmailRowsRemoved).toBe(1);
  });

  it("normaliza teléfonos y nombres", () => {
    expect(normalizePhone("(+34) 912-345-678")).toEqual({ value: "+34912345678", valid: true });
    expect(normalizePhone("123")).toEqual({ value: "123", valid: false });
    expect(titleCase("maría josé de los ríos")).toBe("María José de los Ríos");
  });
});

describe("vCard y PDF", () => {
  it("lee y escribe vCard", () => {
    const vcf = "BEGIN:VCARD\r\nVERSION:3.0\r\nN:García;Ana;;;\r\nFN:Ana García\r\nEMAIL;TYPE=WORK:ana@x.es\r\nTEL:+34600000000\r\nORG:Acme\\, SL\r\nEND:VCARD\r\n";
    const t = parseVcf(vcf);
    expect(t.rows).toEqual([["Ana García", "ana@x.es", "+34600000000", "Acme, SL", ""]]);
    const out = toVcf(t, ["name", "email", "phone", "other", "other"]);
    expect(out).toContain("FN:Ana García");
    expect(out).toContain("EMAIL;TYPE=INTERNET:ana@x.es");
  });

  it("extrae contactos de texto libre", () => {
    const t = extractContactsFromText("Contacto: Pepe <PEPE@Empresa.es>, tel. 600 123 456 o +34 911 222 333.");
    expect(t.rows).toEqual([
      ["email", "pepe@empresa.es"],
      ["teléfono", "+34600123456"],
      ["teléfono", "+34911222333"],
    ]);
  });
});

describe("readInputTable", () => {
  it("detecta CSV con punto y coma y cabecera", async () => {
    const { readInputTable } = await import("@/lib/tools/data-cleaner");
    const r = readInputTable("nombre;email\nAna;a@b.es\n", { format: "auto", hasHeader: true, delimiter: "auto" });
    expect(r.format).toBe("csv");
    expect(r.delimiter).toBe(";");
    expect(r.table.headers).toEqual(["nombre", "email"]);
    expect(r.table.rows).toEqual([["Ana", "a@b.es"]]);
  });
  it("detecta vCard por contenido", async () => {
    const { readInputTable } = await import("@/lib/tools/data-cleaner");
    const r = readInputTable("BEGIN:VCARD\nFN:Ana\nEMAIL:a@b.es\nEND:VCARD", { format: "auto", hasHeader: true, delimiter: "auto" });
    expect(r.format).toBe("vcf");
    expect(r.table.rows[0][0]).toBe("Ana");
  });
  it("toJson usa las cabeceras como claves", async () => {
    const { toJson } = await import("@/lib/tools/data-cleaner");
    expect(JSON.parse(toJson({ headers: ["a", "b"], rows: [["1", "2"]] }))).toEqual([{ a: "1", b: "2" }]);
  });
});
