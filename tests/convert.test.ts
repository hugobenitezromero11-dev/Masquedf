import { describe, expect, it } from "vitest";
import { strFromU8, unzipSync } from "fflate";
import { PDFDocument } from "pdf-lib";
import { extractText } from "unpdf";
import mammoth from "mammoth";
import readXlsxFile from "read-excel-file/node";
// @ts-expect-error -- sin tipos; es el DOM que usa turndown en Node.
import domino from "@mixmark-io/domino";
import { blocksToHtmlBody, blocksToText, elementToBlocks, pdfPagesToBlocks, tableMarkdown, textToBlocks, type Block } from "@/lib/convert/blocks";
import { detectSource, FORMATS, searchConversions, targetsFor, type FormatId } from "@/lib/convert/formats";
import { cellText, readDelimited, readJson, readVcf, tidy, writeAlignedText, writeDelimited, writeJson, writeVcf } from "@/lib/convert/table";
import { asNumber, columnName, safeSheetNames, writeXlsx } from "@/lib/convert/xlsx-writer";
import { blocksToPdf } from "@/lib/convert/pdf-writer";
import { blocksToDocx } from "@/lib/convert/docx-writer";
import { blocksToOdt, sheetsToOds } from "@/lib/convert/odf";
import { blocksToEpub, blocksToRtf, pngsToIco, rgbaToBmp, rtfToText, textToTableRows, writeSql, writeXml, writeYaml, xmlName } from "@/lib/convert/extra-formats";
import { extractPages, imagesToPdf, mergePdfs, parseRanges, removePages, rotatePages } from "@/lib/convert/pdf-tools";

const DOC: Block[] = [
  { t: "h", level: 1, text: "Informe de diciembre" },
  { t: "p", text: "Resumen con acentos: camión, año, ¿qué tal? 100 €." },
  { t: "li", text: "Primero", ordered: false, n: 1, depth: 0 },
  { t: "li", text: "Segundo", ordered: false, n: 2, depth: 0 },
  { t: "table", rows: [["Concepto", "Importe"], ["Diseño", "450,00"], ["Web", "200,99"]] },
  { t: "pagebreak" },
  { t: "h", level: 2, text: "Anexo" },
  { t: "p", text: "Texto final del anexo." },
];

const SHEET = { name: "Clientes", rows: [["Nombre", "Email", "Teléfono", "Importe"], ["Ana López", "ana@correo.es", "+34 600 111 222", "12.5"], ["Luis", "luis@x.com", "655333444", "007"]] };

describe("catálogo y buscador", () => {
  it("cada formato tiene destinos y los de solo escritura no son origen", () => {
    for (const id of Object.keys(FORMATS) as FormatId[]) {
      const t = targetsFor(id);
      if (FORMATS[id].writeOnly) expect(t).toEqual([]);
      else expect(t.length).toBeGreaterThan(2);
      expect(t).not.toContain(id);
      for (const x of t) expect(FORMATS[x].readOnly).toBeFalsy();
    }
  });
  it("entiende búsquedas en español", () => {
    expect(searchConversions("pdf a word")[0]).toEqual({ from: "pdf", to: "docx" });
    expect(searchConversions("excel en csv")[0]).toEqual({ from: "xlsx", to: "csv" });
    expect(searchConversions("libro").some((p) => p.to === "epub")).toBe(true);
    expect(searchConversions("favicon").some((p) => p.to === "ico")).toBe(true);
    expect(searchConversions("a pdf").every((p) => p.to === "pdf")).toBe(true);
    expect(searchConversions("hoja de calculo").length).toBeGreaterThan(3);
  });
  it("detecta el formato del archivo y explica los que no se pueden leer", () => {
    expect(detectSource("Factura.PDF")).toEqual({ ok: true, format: "pdf" });
    expect(detectSource("notas.odt")).toEqual({ ok: true, format: "odt" });
    expect(detectSource("viejo.doc").ok).toBe(false);
    expect(detectSource("libro.epub").ok).toBe(false);
    expect(detectSource("audio.mp3").ok).toBe(false);
  });
});

describe("documentos", () => {
  it("une las líneas de un PDF en párrafos y detecta listas", () => {
    const b = pdfPagesToBlocks(["Esto es una frase que sigue\nen la línea siguiente.\n\n• Punto uno\n2. Punto dos", "Otra página."]);
    expect(b[0]).toEqual({ t: "p", text: "Esto es una frase que sigue en la línea siguiente." });
    expect(b[1]).toMatchObject({ t: "li", text: "Punto uno", ordered: false });
    expect(b[2]).toMatchObject({ t: "li", text: "Punto dos", ordered: true, n: 2 });
    expect(b[3]).toEqual({ t: "pagebreak" });
  });
  it("HTML → bloques (títulos, listas anidadas, tablas) y vuelta", () => {
    const w = domino.createWindow("<h2>Hola</h2><p>uno<br>dos</p><ul><li>a<ul><li>b</li></ul></li></ul><table><tr><th>x</th></tr><tr><td>1</td></tr></table><script>mal()</script>");
    const b = elementToBlocks(w.document.body);
    expect(b).toEqual([
      { t: "h", level: 2, text: "Hola" },
      { t: "p", text: "uno\ndos" },
      { t: "li", text: "a", ordered: false, n: 1, depth: 0 },
      { t: "li", text: "b", ordered: false, n: 1, depth: 1 },
      { t: "table", rows: [["x"], ["1"]] },
    ]);
    expect(blocksToHtmlBody(b)).toContain("<li>b</li>");
    expect(blocksToHtmlBody([{ t: "p", text: "<img onerror=x>" }])).toBe("<p>&lt;img onerror=x&gt;</p>");
  });
  it("texto plano", () => {
    expect(textToBlocks("a\nb\n\n\nc")).toEqual([{ t: "p", text: "a\nb" }, { t: "p", text: "c" }]);
    expect(blocksToText(DOC)).toContain("• Primero\n• Segundo");
  });
  it("PDF con texto en español que se puede volver a leer", async () => {
    const pdf = await blocksToPdf(DOC, { title: "Informe" });
    const { text, totalPages } = await extractText(new Uint8Array(pdf), { mergePages: true });
    expect(totalPages).toBe(2);
    expect(text).toContain("camión, año, ¿qué tal? 100 €");
    expect(text).toContain("Diseño");
    // Caracteres que la fuente no tiene: no rompen el PDF.
    await expect(blocksToPdf([{ t: "p", text: "Emoji 😀 y chino 中文 — «comillas»" }])).resolves.toBeInstanceOf(Uint8Array);
  });
  it("Word que Word (mammoth) puede abrir", async () => {
    const docx = await blocksToDocx(DOC, "Informe");
    const { value } = await mammoth.extractRawText({ buffer: Buffer.from(docx) });
    expect(value).toContain("Informe de diciembre");
    expect(value).toContain("¿qué tal?");
    expect(value).toContain("450,00");
  });
  it("OpenDocument (.odt) bien empaquetado", () => {
    const files = unzipSync(blocksToOdt(DOC, "Informe"));
    expect(strFromU8(files.mimetype)).toBe("application/vnd.oasis.opendocument.text");
    const content = strFromU8(files["content.xml"]);
    expect(content).toContain("<text:h text:style-name=\"Heading_20_1\" text:outline-level=\"1\">Informe de diciembre</text:h>");
    expect(content).toContain("<table:table ");
  });
  it("RTF de ida y vuelta conserva acentos y símbolos", () => {
    const rtf = blocksToRtf(DOC);
    expect(rtf.startsWith("{\\rtf1")).toBe(true);
    const back = rtfToText(rtf);
    expect(back).toContain("Resumen con acentos: camión, año, ¿qué tal? 100 €.");
    expect(back).toContain("Diseño\t450,00");
    expect(rtfToText("{\\rtf1\\ansi{\\fonttbl{\\f0 Arial;}}Hola \\'e1rbol\\par Adi\\'f3s}")).toBe("Hola árbol\n\nAdiós");
  });
  it("EPUB con capítulos, índice y mimetype sin comprimir al principio", () => {
    const epub = blocksToEpub(DOC, "Mi libro");
    expect(strFromU8(epub.slice(30, 38))).toBe("mimetype");
    const files = unzipSync(epub);
    expect(Object.keys(files)).toEqual(expect.arrayContaining(["OEBPS/cap1.xhtml", "OEBPS/cap2.xhtml", "OEBPS/nav.xhtml", "OEBPS/content.opf"]));
    expect(strFromU8(files["OEBPS/nav.xhtml"])).toContain("Anexo");
  });
});

describe("tablas", () => {
  it("lee CSV con punto y coma, BOM y comillas", () => {
    const [s] = readDelimited('﻿a;b\n"1;5";x\n\n');
    expect(s.rows).toEqual([["a", "b"], ["1;5", "x"]]);
  });
  it("lee JSON de objetos anidados y de varias hojas", () => {
    expect(readJson('[{"n":"Ana","dir":{"ciudad":"Málaga"},"tags":["a","b"]}]')[0].rows).toEqual([["n", "dir.ciudad", "tags"], ["Ana", "Málaga", "a, b"]]);
    expect(readJson('{"a":[[1,2]],"b":[{"x":1}]}').map((s) => s.name)).toEqual(["a", "b"]);
    expect(() => readJson("{mal")).toThrow(/no es válido/);
  });
  it("lee vCard", () => {
    const [s] = readVcf("BEGIN:VCARD\nVERSION:3.0\nFN:Ana\nEMAIL:ana@x.es\nEND:VCARD");
    expect(s.rows[1]).toContain("Ana");
  });
  it("tidy, celdas y fechas", () => {
    expect(tidy([["a", "", ""], ["b", "c", ""], ["", "", ""]])).toEqual([["a", ""], ["b", "c"]]);
    expect(cellText(new Date(Date.UTC(2026, 11, 15)))).toBe("15/12/2026");
    expect(cellText(0.1 + 0.2)).toBe("0.3");
  });
  it("escribe CSV seguro (sin inyección de fórmulas), JSON, texto y vCard", () => {
    const csv = writeDelimited({ name: "x", rows: [["=SUMA(A1)", "1"]] }, ",");
    expect(csv).toBe("﻿'=SUMA(A1),1\r\n");
    expect(JSON.parse(writeJson([SHEET]))[0]).toMatchObject({ Nombre: "Ana López", Importe: "12.5" });
    expect(writeAlignedText([SHEET]).split("\n")[1]).toMatch(/^-+ {2}-+/);
    expect(writeVcf(SHEET)).toContain("FN:Ana López");
    expect(tableMarkdown([["a|b", "c"], ["1", "2"]])).toBe("| a\\|b | c |\n| --- | --- |\n| 1 | 2 |");
  });
  it("Excel (.xlsx) que se puede volver a leer, con números y varias hojas", async () => {
    const xlsx = writeXlsx([SHEET, { name: "Hoja:2/raro", rows: [["x"], ["<&>"]] }]);
    const sheets = await readXlsxFile(Buffer.from(xlsx));
    expect(sheets.map((s) => s.sheet)).toEqual(["Clientes", "Hoja 2 raro"]);
    expect(sheets[0].data[1]).toEqual(["Ana López", "ana@correo.es", "+34 600 111 222", 12.5]);
    // «007» no es un número de verdad (ceros a la izquierda): se queda como texto.
    expect(sheets[0].data[2][3]).toBe("007");
    expect(sheets[1].data[1][0]).toBe("<&>");
    expect(columnName(0)).toBe("A");
    expect(columnName(27)).toBe("AB");
    expect(asNumber("1e5")).toBeNull();
    expect(asNumber("600112233")).toBeNull();
    expect(asNumber("-12.75")).toBe(-12.75);
    expect(safeSheetNames(["a", "A", ""])).toEqual(["a", "A (2)", "Hoja3"]);
  });
  it("hoja ODS, XML, YAML y SQL", () => {
    const ods = strFromU8(unzipSync(sheetsToOds([SHEET], "t"))["content.xml"]);
    expect(ods).toContain('office:value-type="float" office:value="12.5"');
    expect(writeXml([SHEET])).toContain("<Telefono>+34 600 111 222</Telefono>");
    expect(xmlName("1ª columna", 0)).toBe("_1a_columna");
    const yaml = writeYaml([SHEET]);
    expect(yaml).toContain("- Nombre: Ana López");
    expect(yaml).toContain("  Teléfono: +34 600 111 222");
    expect(writeYaml([{ name: "x", rows: [["a"], ["sí: no"], ["true"]] }])).toBe('- a: "sí: no"\n- a: "true"\n');
    const sql = writeSql([{ name: "Clientes", rows: [["Nombre", "Importe"], ["O'Brien", "12.5"], ["Ana", ""]] }]);
    expect(sql).toContain("CREATE TABLE clientes (\n  nombre TEXT,\n  importe NUMERIC\n);");
    expect(sql).toContain("('O''Brien', 12.5)");
    expect(sql).toContain("('Ana', NULL)");
  });
  it("PDF → tabla separa columnas por espacios", () => {
    expect(textToTableRows(["Fecha   Concepto     Importe\n01/12   Luz          45,20\n02/12   Agua   12,00"])).toEqual([
      ["Fecha", "Concepto", "Importe"],
      ["01/12", "Luz", "45,20"],
      ["02/12", "Agua", "12,00"],
    ]);
  });
});

describe("imágenes", () => {
  it("BMP de 24 bits con cabecera correcta", () => {
    const bmp = rgbaToBmp(new Uint8ClampedArray([255, 0, 0, 255, 0, 0, 255, 0]), 2, 1);
    expect(String.fromCharCode(bmp[0], bmp[1])).toBe("BM");
    expect(bmp.length).toBe(54 + 8);
    expect([...bmp.slice(54, 60)]).toEqual([0, 0, 255, 255, 255, 255]); // rojo y blanco (transparente)
  });
  it("ICO con varias medidas", () => {
    const ico = pngsToIco([{ size: 16, png: new Uint8Array([1, 2]) }, { size: 256, png: new Uint8Array([3]) }]);
    const dv = new DataView(ico.buffer);
    expect(dv.getUint16(2, true)).toBe(1);
    expect(dv.getUint16(4, true)).toBe(2);
    expect(ico[6]).toBe(16);
    expect(ico[22]).toBe(0); // 256 se guarda como 0
    expect([...ico.slice(38)]).toEqual([1, 2, 3]);
  });
});

describe("herramientas PDF", () => {
  const makePdf = async (n: number) => {
    const d = await PDFDocument.create();
    for (let i = 0; i < n; i++) d.addPage([200 + i, 300]);
    return d.save();
  };
  it("interpreta rangos de páginas", () => {
    expect(parseRanges("1-3, 5", 6)).toEqual([0, 1, 2, 4]);
    expect(parseRanges("4-", 6)).toEqual([3, 4, 5]);
    expect(parseRanges("3-1", 3)).toEqual([2, 1, 0]);
    expect(() => parseRanges("7", 6)).toThrow(/6 páginas/);
    expect(() => parseRanges("a", 6)).toThrow(/no es un rango/);
  });
  it("une, extrae, quita y gira páginas", async () => {
    const a = await makePdf(2);
    const b = await makePdf(3);
    const merged = await PDFDocument.load(await mergePdfs([{ name: "a", bytes: a }, { name: "b", bytes: b }]));
    expect(merged.getPageCount()).toBe(5);
    const ex = await PDFDocument.load(await extractPages(b, "3,1"));
    expect(ex.getPages().map((p) => p.getWidth())).toEqual([202, 200]);
    expect((await PDFDocument.load(await removePages(b, "2"))).getPageCount()).toBe(2);
    await expect(removePages(b, "1-3")).rejects.toThrow(/todas/);
    const rot = await PDFDocument.load(await rotatePages(a, 90, "2"));
    expect(rot.getPages().map((p) => p.getRotation().angle)).toEqual([0, 90]);
    await expect(mergePdfs([{ name: "x.pdf", bytes: new Uint8Array([1, 2, 3]) }, { name: "y", bytes: a }])).rejects.toThrow(/«x.pdf»/);
  });
  it("imágenes a PDF en A4", async () => {
    // PNG de 1×1 válido.
    const png = Uint8Array.from(Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==", "base64"));
    const pdf = await PDFDocument.load(await imagesToPdf([{ bytes: png, type: "png", width: 300, height: 200 }]));
    expect(Math.round(pdf.getPage(0).getWidth())).toBe(842); // apaisado
  });
});
