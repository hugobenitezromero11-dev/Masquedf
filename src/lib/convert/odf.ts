/**
 * OpenDocument (LibreOffice): texto (.odt) y hoja de cálculo (.ods).
 * Escritura con fflate; lectura del content.xml con un parser XML que se pasa
 * desde fuera (DOMParser en el navegador).
 */
import { strFromU8, strToU8, unzipSync, zipSync } from "fflate";
import type { Block } from "./blocks";
import { ConvertError, tidy, type Sheet } from "./table";
import { asNumber, safeSheetNames } from "./xlsx-writer";

// eslint-disable-next-line no-control-regex
const INVALID_XML = /[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g;
const x = (s: string) => s.replace(INVALID_XML, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Texto con espacios múltiples, tabuladores y saltos al formato ODF. */
function odfText(s: string): string {
  return s
    .split("\n")
    .map((line) =>
      x(line)
        .replace(/\t/g, "<text:tab/>")
        .replace(/ {2,}/g, (m) => ` <text:s text:c="${m.length - 1}"/>`),
    )
    .join("<text:line-break/>");
}

const NS =
  'xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0" xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0" xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0" xmlns:meta="urn:oasis:names:tc:opendocument:xmlns:meta:1.0" xmlns:dc="http://purl.org/dc/elements/1.1/"';

function pack(mimetype: string, content: string, styles: string, title: string): Uint8Array {
  const manifest = `<?xml version="1.0" encoding="UTF-8"?>
<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.2">
 <manifest:file-entry manifest:full-path="/" manifest:media-type="${mimetype}"/>
 <manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/>
 <manifest:file-entry manifest:full-path="styles.xml" manifest:media-type="text/xml"/>
 <manifest:file-entry manifest:full-path="meta.xml" manifest:media-type="text/xml"/>
</manifest:manifest>`;
  const meta = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-meta ${NS} office:version="1.2"><office:meta><meta:generator>Masquedf</meta:generator><dc:title>${x(title)}</dc:title></office:meta></office:document-meta>`;
  // «mimetype» debe ir el primero y sin comprimir.
  return zipSync(
    {
      mimetype: [strToU8(mimetype), { level: 0 }],
      "META-INF/manifest.xml": strToU8(manifest),
      "content.xml": strToU8(content),
      "styles.xml": strToU8(styles),
      "meta.xml": strToU8(meta),
    },
    { level: 6 },
  );
}

const ODT_STYLES = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-styles ${NS} office:version="1.2"><office:styles>
<style:default-style style:family="paragraph"><style:paragraph-properties fo:margin-bottom="0.2cm"/><style:text-properties style:font-name="Liberation Sans" fo:font-family="'Liberation Sans', Arial, sans-serif" fo:font-size="11pt"/></style:default-style>
<style:style style:name="Standard" style:family="paragraph"/>
${[1, 2, 3, 4, 5, 6]
  .map(
    (l) =>
      `<style:style style:name="Heading_20_${l}" style:display-name="Heading ${l}" style:family="paragraph" style:default-outline-level="${l}"><style:paragraph-properties fo:margin-top="0.35cm" fo:margin-bottom="0.2cm" fo:keep-with-next="always"/><style:text-properties fo:font-size="${[0, 20, 16, 14, 12.5, 11.5, 11][l]}pt" fo:font-weight="bold"/></style:style>`,
  )
  .join("")}
<style:style style:name="Preformatted_20_Text" style:display-name="Preformatted Text" style:family="paragraph"><style:text-properties style:font-name="Liberation Mono" fo:font-family="'Liberation Mono', monospace" fo:font-size="9.5pt"/></style:style>
</office:styles></office:document-styles>`;

export function blocksToOdt(blocks: Block[], title: string): Uint8Array {
  const body: string[] = [];
  let list: "ul" | "ol" | null = null;
  const close = () => {
    if (list) body.push("</text:list>");
    list = null;
  };
  for (const b of blocks) {
    if (b.t === "li") {
      const kind = b.ordered ? "ol" : "ul";
      if (list !== kind) {
        close();
        body.push(`<text:list text:style-name="${kind === "ol" ? "LNum" : "LBul"}">`);
        list = kind;
      }
      body.push(`<text:list-item><text:p>${odfText(b.text)}</text:p></text:list-item>`);
      continue;
    }
    close();
    if (b.t === "h") body.push(`<text:h text:style-name="Heading_20_${b.level}" text:outline-level="${b.level}">${odfText(b.text)}</text:h>`);
    else if (b.t === "p") body.push(`<text:p text:style-name="Standard">${odfText(b.text)}</text:p>`);
    else if (b.t === "pre") body.push(`<text:p text:style-name="Preformatted_20_Text">${odfText(b.text)}</text:p>`);
    else if (b.t === "hr") body.push('<text:p text:style-name="Standard">――――――――――</text:p>');
    else if (b.t === "pagebreak") body.push('<text:p text:style-name="PBreak"/>');
    else if (b.t === "table" && b.rows.length) {
      const cols = Math.max(...b.rows.map((r) => r.length));
      body.push(
        `<table:table table:style-name="Tbl"><table:table-column table:number-columns-repeated="${cols}"/>` +
          b.rows
            .map(
              (r, ri) =>
                `<table:table-row>${Array.from({ length: cols }, (_, ci) => `<table:table-cell table:style-name="${ri === 0 ? "CellH" : "Cell"}" office:value-type="string"><text:p${ri === 0 ? ' text:style-name="PBold"' : ""}>${odfText(r[ci] ?? "")}</text:p></table:table-cell>`).join("")}</table:table-row>`,
            )
            .join("") +
          "</table:table>",
      );
    }
  }
  close();
  const content = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content ${NS} office:version="1.2"><office:automatic-styles>
<style:style style:name="PBreak" style:family="paragraph"><style:paragraph-properties fo:break-before="page"/></style:style>
<style:style style:name="PBold" style:family="paragraph"><style:text-properties fo:font-weight="bold"/></style:style>
<style:style style:name="Tbl" style:family="table"><style:table-properties style:width="17cm" table:align="margins"/></style:style>
<style:style style:name="Cell" style:family="table-cell"><style:table-cell-properties fo:padding="0.1cm" fo:border="0.5pt solid #cbd5e1"/></style:style>
<style:style style:name="CellH" style:family="table-cell"><style:table-cell-properties fo:padding="0.1cm" fo:border="0.5pt solid #cbd5e1" fo:background-color="#f1f5f9"/></style:style>
<text:list-style style:name="LBul"><text:list-level-style-bullet text:level="1" text:bullet-char="•"><style:list-level-properties text:list-level-position-and-space-mode="label-alignment"><style:list-level-label-alignment text:label-followed-by="listtab" fo:text-indent="-0.5cm" fo:margin-left="1cm"/></style:list-level-properties></text:list-level-style-bullet></text:list-style>
<text:list-style style:name="LNum"><text:list-level-style-number text:level="1" style:num-suffix="." style:num-format="1"><style:list-level-properties text:list-level-position-and-space-mode="label-alignment"><style:list-level-label-alignment text:label-followed-by="listtab" fo:text-indent="-0.5cm" fo:margin-left="1cm"/></style:list-level-properties></text:list-level-style-number></text:list-style>
</office:automatic-styles><office:body><office:text>${body.join("") || "<text:p/>"}</office:text></office:body></office:document-content>`;
  return pack("application/vnd.oasis.opendocument.text", content, ODT_STYLES, title);
}

export function sheetsToOds(sheets: Sheet[], title: string): Uint8Array {
  const names = safeSheetNames(sheets.map((s) => s.name));
  const tables = sheets
    .map((s, si) => {
      const cols = Math.max(1, ...s.rows.map((r) => r.length));
      const rows = s.rows
        .map(
          (r, ri) =>
            `<table:table-row>${Array.from({ length: cols }, (_, ci) => {
              const v = r[ci] ?? "";
              if (!v) return "<table:table-cell/>";
              const n = ri === 0 ? null : asNumber(v);
              const style = ri === 0 ? ' table:style-name="CH"' : "";
              return n !== null
                ? `<table:table-cell office:value-type="float" office:value="${n}"><text:p>${x(v)}</text:p></table:table-cell>`
                : `<table:table-cell${style} office:value-type="string"><text:p>${odfText(v)}</text:p></table:table-cell>`;
            }).join("")}</table:table-row>`,
        )
        .join("");
      return `<table:table table:name="${x(names[si])}"><table:table-column table:number-columns-repeated="${cols}"/>${rows || "<table:table-row><table:table-cell/></table:table-row>"}</table:table>`;
    })
    .join("");
  const content = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content ${NS} office:version="1.2"><office:automatic-styles><style:style style:name="CH" style:family="table-cell"><style:text-properties fo:font-weight="bold"/></style:style></office:automatic-styles><office:body><office:spreadsheet>${tables}</office:spreadsheet></office:body></office:document-content>`;
  const styles = `<?xml version="1.0" encoding="UTF-8"?><office:document-styles ${NS} office:version="1.2"><office:styles/></office:document-styles>`;
  return pack("application/vnd.oasis.opendocument.spreadsheet", content, styles, title);
}

// ── Lectura ─────────────────────────────────────────────────────────────────

function contentXml(bytes: Uint8Array): string {
  let files: Record<string, Uint8Array>;
  try {
    files = unzipSync(bytes, { filter: (f) => f.name === "content.xml" });
  } catch {
    throw new ConvertError("No se puede abrir el archivo: no parece un documento de LibreOffice válido.");
  }
  if (!files["content.xml"]) throw new ConvertError("El archivo no tiene contenido legible.");
  return strFromU8(files["content.xml"]);
}

const local = (el: Element) => el.localName || el.nodeName.replace(/^.*:/, "");
const attr = (el: Element, name: string) => {
  for (const a of Array.from(el.attributes)) if (a.localName === name || a.name.endsWith(`:${name}`)) return a.value;
  return null;
};

/** Texto de un elemento ODF respetando <text:s>, <text:tab> y saltos. */
function odfElText(el: Element): string {
  let out = "";
  for (const n of Array.from(el.childNodes)) {
    if (n.nodeType === 3) out += n.textContent ?? "";
    else if (n.nodeType === 1) {
      const e = n as Element;
      const name = local(e);
      if (name === "s") out += " ".repeat(Number(attr(e, "c") ?? 1));
      else if (name === "tab") out += "\t";
      else if (name === "line-break") out += "\n";
      else if (name !== "note" && name !== "annotation") out += odfElText(e);
    }
  }
  return out;
}

export type XmlParse = (xml: string) => Document;

export function readOdt(bytes: Uint8Array, parse: XmlParse): Block[] {
  const doc = parse(contentXml(bytes));
  const text = doc.getElementsByTagNameNS("*", "text")[0] ?? doc.documentElement;
  const out: Block[] = [];
  const walk = (el: Element, depth: number) => {
    for (const c of Array.from(el.children)) {
      const n = local(c);
      if (n === "h") {
        const t = odfElText(c).trim();
        if (t) out.push({ t: "h", level: Math.min(6, Math.max(1, Number(attr(c, "outline-level") ?? 1))) as 1, text: t });
      } else if (n === "p") {
        const t = odfElText(c).trim();
        if (t) out.push({ t: "p", text: t });
      } else if (n === "list") {
        let i = 1;
        for (const item of Array.from(c.children)) {
          for (const part of Array.from(item.children)) {
            if (local(part) === "list") walk({ children: [part] } as unknown as Element, depth + 1);
            else {
              const t = odfElText(part).trim();
              if (t) out.push({ t: "li", text: t, ordered: false, n: i++, depth });
            }
          }
        }
      } else if (n === "table") {
        const rows: string[][] = [];
        for (const row of Array.from(c.getElementsByTagNameNS("*", "table-row"))) {
          const cells: string[] = [];
          for (const cell of Array.from(row.children)) {
            if (!/table-cell$/.test(local(cell))) continue;
            const rep = Math.min(Number(attr(cell, "number-columns-repeated") ?? 1), 50);
            const v = Array.from(cell.children).map(odfElText).join("\n").trim();
            for (let k = 0; k < rep; k++) cells.push(v);
          }
          rows.push(cells);
        }
        if (rows.length) out.push({ t: "table", rows: tidy(rows) });
      } else if (n === "section" || n === "index-body" || n === "table-of-content") {
        walk(c, depth);
      }
    }
  };
  walk(text, 0);
  return out;
}

export function readOds(bytes: Uint8Array, parse: XmlParse): Sheet[] {
  const doc = parse(contentXml(bytes));
  const sheets: Sheet[] = [];
  for (const table of Array.from(doc.getElementsByTagNameNS("*", "table"))) {
    if (local(table.parentElement!) !== "spreadsheet") continue;
    const rows: string[][] = [];
    for (const row of Array.from(table.getElementsByTagNameNS("*", "table-row"))) {
      const rowRep = Math.min(Number(attr(row, "number-rows-repeated") ?? 1), 1000);
      const cells: string[] = [];
      for (const cell of Array.from(row.children)) {
        if (!/table-cell$/.test(local(cell))) continue;
        const rep = Math.min(Number(attr(cell, "number-columns-repeated") ?? 1), 1000);
        const type = attr(cell, "value-type");
        const v =
          type === "float" || type === "percentage" || type === "currency"
            ? (attr(cell, "value") ?? odfElText(cell))
            : Array.from(cell.children).map(odfElText).join("\n");
        for (let k = 0; k < rep; k++) cells.push(v);
      }
      for (let k = 0; k < rowRep; k++) rows.push(cells);
      if (rows.length > 200_000) break;
    }
    sheets.push({ name: attr(table, "name") ?? `Hoja${sheets.length + 1}`, rows: tidy(rows) });
  }
  return sheets;
}
