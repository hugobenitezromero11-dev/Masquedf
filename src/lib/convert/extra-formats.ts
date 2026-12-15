/** Formatos adicionales: RTF, EPUB, XML, YAML, SQL, BMP, ICO y PDF → tabla. */
import { strToU8, zipSync } from "fflate";
import { blocksToHtmlBody, escapeHtml, type Block } from "./blocks";
import { ConvertError, tidy, type Sheet } from "./table";
import { asNumber } from "./xlsx-writer";

// ── RTF ─────────────────────────────────────────────────────────────────────

function rtfText(s: string): string {
  let out = "";
  for (const ch of s) {
    const c = ch.codePointAt(0)!;
    if (ch === "\\" || ch === "{" || ch === "}") out += `\\${ch}`;
    else if (ch === "\n") out += "\\line ";
    else if (ch === "\t") out += "\\tab ";
    else if (c < 0x80) out += ch;
    else if (c <= 0xffff) out += `\\u${c > 0x7fff ? c - 0x10000 : c}?`;
    else {
      // Fuera del plano básico: par sustituto.
      const hi = Math.floor((c - 0x10000) / 0x400) + 0xd800;
      const lo = ((c - 0x10000) % 0x400) + 0xdc00;
      out += `\\u${hi - 0x10000}?\\u${lo - 0x10000}?`;
    }
  }
  return out;
}

export function blocksToRtf(blocks: Block[]): string {
  const body: string[] = [];
  const size = [0, 40, 32, 28, 25, 23, 22];
  for (const b of blocks) {
    if (b.t === "h") body.push(`{\\pard\\sb240\\sa120\\keepn\\b\\fs${size[b.level]} ${rtfText(b.text)}\\par}`);
    else if (b.t === "p") body.push(`{\\pard\\sa160 ${rtfText(b.text)}\\par}`);
    else if (b.t === "pre") body.push(`{\\pard\\sa160\\f1\\fs19 ${rtfText(b.text)}\\par}`);
    else if (b.t === "li") body.push(`{\\pard\\li${360 + b.depth * 360}\\fi-240\\sa60 ${b.ordered ? `${b.n}.` : "\\bullet"}\\tab ${rtfText(b.text)}\\par}`);
    else if (b.t === "hr") body.push("{\\pard\\brdrb\\brdrs\\brdrw10\\brsp20 \\par}");
    else if (b.t === "pagebreak") body.push("\\page");
    else if (b.t === "table" && b.rows.length) {
      const cols = Math.max(...b.rows.map((r) => r.length));
      const w = Math.floor(9360 / cols);
      const def = Array.from({ length: cols }, (_, i) => `\\clbrdrt\\brdrs\\clbrdrl\\brdrs\\clbrdrb\\brdrs\\clbrdrr\\brdrs\\cellx${w * (i + 1)}`).join("");
      for (const [ri, r] of b.rows.entries())
        body.push(`\\trowd\\trgaph80${def}` + Array.from({ length: cols }, (_, i) => `\\pard\\intbl${ri === 0 ? "\\b" : ""} ${rtfText(r[i] ?? "")}\\b0\\cell`).join("") + "\\row");
      body.push("\\pard\\par");
    }
  }
  return `{\\rtf1\\ansi\\ansicpg1252\\deff0\\uc1{\\fonttbl{\\f0\\fswiss Arial;}{\\f1\\fmodern Courier New;}}\\viewkind4\\fs22\n${body.join("\n")}\n}`;
}

/** Lector de RTF sencillo: texto y párrafos (sin formato). */
export function rtfToText(rtf: string): string {
  if (!rtf.startsWith("{\\rtf")) throw new ConvertError("El archivo no parece un RTF válido.");
  const skipDest = new Set(["fonttbl", "colortbl", "stylesheet", "info", "pict", "header", "footer", "headerl", "headerr", "footerl", "footerr", "object", "listtable", "listoverridetable", "rsidtbl", "generator", "themedata", "colorschememapping", "latentstyles", "datastore", "xmlnstbl", "mmathPr", "fldinst"]);
  let out = "";
  let uc = 1;
  let skipChars = 0;
  const stack: { skip: boolean; uc: number }[] = [];
  let skip = false;
  const cp1252 = new TextDecoder("windows-1252");
  let i = 0;
  while (i < rtf.length) {
    const ch = rtf[i];
    if (ch === "{") {
      stack.push({ skip, uc });
      i++;
      if (rtf.startsWith("\\*", i)) skip = true;
      continue;
    }
    if (ch === "}") {
      const s = stack.pop();
      if (s) ({ skip, uc } = s);
      i++;
      continue;
    }
    if (ch === "\\") {
      const m = /^\\([a-zA-Z]+)(-?\d+)? ?|^\\'([0-9a-fA-F]{2})|^\\([\\{}~_\-*:|])/.exec(rtf.slice(i, i + 40));
      if (!m) {
        i++;
        continue;
      }
      i += m[0].length;
      if (m[3]) {
        if (skipChars > 0) skipChars--;
        else if (!skip) out += cp1252.decode(new Uint8Array([parseInt(m[3], 16)]));
        continue;
      }
      if (m[4]) {
        if (!skip) out += m[4] === "~" ? " " : m[4] === "_" ? "-" : m[4] === "-" || m[4] === "*" ? "" : m[4];
        continue;
      }
      const word = m[1];
      const arg = m[2] ? Number(m[2]) : null;
      if (skipDest.has(word)) skip = true;
      else if (word === "uc" && arg !== null) uc = arg;
      else if (word === "u" && arg !== null) {
        if (!skip) out += String.fromCharCode(arg < 0 ? arg + 0x10000 : arg);
        skipChars = uc;
      } else if (!skip) {
        if (word === "par" || word === "sect") out += "\n\n";
        else if (word === "line" || word === "row") out += "\n";
        else if (word === "tab" || word === "cell") out += "\t";
        else if (word === "page") out += "\n\n";
        else if (word === "bullet") out += "•";
        else if (word === "emdash") out += "—";
        else if (word === "endash") out += "–";
        else if (word === "lquote") out += "‘";
        else if (word === "rquote") out += "’";
        else if (word === "ldblquote") out += "“";
        else if (word === "rdblquote") out += "”";
      }
      continue;
    }
    if (ch === "\r" || ch === "\n") {
      i++;
      continue;
    }
    if (skipChars > 0) skipChars--;
    else if (!skip) out += ch;
    i++;
  }
  return out.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}

// ── EPUB ────────────────────────────────────────────────────────────────────

/** Libro electrónico EPUB 3: un capítulo por cada título de nivel 1 o 2. */
export function blocksToEpub(blocks: Block[], title: string, lang = "es"): Uint8Array {
  const chapters: { title: string; blocks: Block[] }[] = [];
  for (const b of blocks) {
    if (b.t === "h" && b.level <= 2) chapters.push({ title: b.text, blocks: [b] });
    else if (b.t === "pagebreak") continue;
    else {
      if (!chapters.length) chapters.push({ title, blocks: [] });
      chapters[chapters.length - 1].blocks.push(b);
    }
  }
  if (!chapters.length) chapters.push({ title, blocks: [{ t: "p", text: "" }] });
  const id = `urn:uuid:${crypto.randomUUID()}`;
  const modified = new Date().toISOString().replace(/\.\d+Z$/, "Z");
  const xhtml = (t: string, body: string) => `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="${lang}" lang="${lang}">
<head><meta charset="UTF-8"/><title>${escapeHtml(t)}</title><link rel="stylesheet" type="text/css" href="estilo.css"/></head>
<body>
${body}
</body>
</html>`;
  // XHTML exige etiquetas cerradas.
  const toXhtml = (html: string) => html.replace(/<br>/g, "<br/>").replace(/<hr( class="[^"]*")?>/g, "<hr$1/>");
  const files: Record<string, Uint8Array | [Uint8Array, { level: 0 }]> = {
    mimetype: [strToU8("application/epub+zip"), { level: 0 }],
    "META-INF/container.xml": strToU8(`<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>`),
    "OEBPS/estilo.css": strToU8("body{font-family:serif;line-height:1.5;margin:0 5%}h1,h2,h3{font-family:sans-serif;line-height:1.2}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:.2em .4em}pre{white-space:pre-wrap;font-size:.85em}"),
  };
  chapters.forEach((c, i) => {
    files[`OEBPS/cap${i + 1}.xhtml`] = strToU8(xhtml(c.title, toXhtml(blocksToHtmlBody(c.blocks))));
  });
  files["OEBPS/nav.xhtml"] = strToU8(
    xhtml(
      "Índice",
      `<nav epub:type="toc" id="toc"><h1>Índice</h1><ol>${chapters.map((c, i) => `<li><a href="cap${i + 1}.xhtml">${escapeHtml(c.title)}</a></li>`).join("")}</ol></nav>`,
    ),
  );
  files["OEBPS/content.opf"] = strToU8(`<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="uid" xml:lang="${lang}">
<metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
<dc:identifier id="uid">${id}</dc:identifier><dc:title>${escapeHtml(title)}</dc:title><dc:language>${lang}</dc:language><meta property="dcterms:modified">${modified}</meta>
</metadata>
<manifest>
<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>
<item id="css" href="estilo.css" media-type="text/css"/>
${chapters.map((_, i) => `<item id="cap${i + 1}" href="cap${i + 1}.xhtml" media-type="application/xhtml+xml"/>`).join("\n")}
</manifest>
<spine>${chapters.map((_, i) => `<itemref idref="cap${i + 1}"/>`).join("")}</spine>
</package>`);
  return zipSync(files, { level: 6 });
}

// ── XML / YAML / SQL ────────────────────────────────────────────────────────

const xmlEsc = (s: string) =>
  // eslint-disable-next-line no-control-regex
  s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Nombre de etiqueta XML válido a partir de una cabecera. */
export function xmlName(h: string, i: number): string {
  let n = h
    .normalize("NFKD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^A-Za-z0-9_.-]+/g, "_")
    .replace(/^_+|_+$/g, "");
  if (!n) n = `columna_${i + 1}`;
  if (!/^[A-Za-z_]/.test(n) || /^xml/i.test(n)) n = `_${n}`;
  return n;
}

function uniqueKeys(head: string[], mk: (h: string, i: number) => string) {
  const keys = head.map(mk);
  return keys.map((k, i) => (keys.indexOf(k) === i ? k : `${k}_${i + 1}`));
}

export function writeXml(sheets: Sheet[]): string {
  const body = sheets
    .map((s) => {
      const [head = [], ...rows] = s.rows;
      const keys = uniqueKeys(head, xmlName);
      const rowsXml = rows
        .map((r) => `    <fila>\n${keys.map((k, i) => `      <${k}>${xmlEsc(r[i] ?? "")}</${k}>`).join("\n")}\n    </fila>`)
        .join("\n");
      return `  <hoja nombre="${xmlEsc(s.name)}">\n${rowsXml}\n  </hoja>`;
    })
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<datos>\n${body}\n</datos>\n`;
}

/** XML → tabla: busca el elemento que más se repite y usa sus hijos como columnas. */
export function readXmlTable(doc: Document): Sheet[] {
  if (doc.getElementsByTagName("parsererror").length) throw new ConvertError("El XML no es válido.");
  const counts = new Map<string, number>();
  const all = Array.from(doc.getElementsByTagName("*"));
  for (const el of all) {
    if (!el.children.length && !el.attributes.length) continue;
    const key = `${el.parentElement?.tagName ?? ""}>${el.tagName}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const best = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
  if (!best) throw new ConvertError("No encontramos datos repetidos en el XML para crear una tabla.");
  const [parent, tag] = best[0].split(">");
  const items = all.filter((el) => el.tagName === tag && (el.parentElement?.tagName ?? "") === parent);
  const headers: string[] = [];
  const recs = items.map((el) => {
    const rec: Record<string, string> = {};
    for (const a of Array.from(el.attributes)) rec[`@${a.name}`] = a.value;
    for (const c of Array.from(el.children)) rec[c.tagName] = rec[c.tagName] ? `${rec[c.tagName]}, ${c.textContent?.trim() ?? ""}` : (c.textContent?.trim() ?? "");
    if (!el.children.length && el.textContent?.trim()) rec[tag] = el.textContent.trim();
    for (const k of Object.keys(rec)) if (!headers.includes(k)) headers.push(k);
    return rec;
  });
  return [{ name: tag, rows: [headers, ...recs.map((r) => headers.map((h) => r[h] ?? ""))] }];
}

const yamlStr = (v: string) => {
  if (v === "") return '""';
  const n = asNumber(v);
  if (n !== null) return v;
  if (/^(true|false|yes|no|null|~|on|off)$/i.test(v) || /^[\s\-?:,[\]{}#&*!|>'"%@`]|[:#]\s|\s$|\n/.test(v)) return JSON.stringify(v);
  return v;
};
const yamlKey = (k: string) => (/^[\p{L}_][\p{L}\p{N}_ -]*$/u.test(k) && !/\s$/.test(k) ? k : JSON.stringify(k));

export function writeYaml(sheets: Sheet[]): string {
  const one = (s: Sheet, indent: string) => {
    const [head = [], ...rows] = s.rows;
    const keys = uniqueKeys(head, (h, i) => h.trim() || `columna_${i + 1}`);
    if (!rows.length) return `${indent}[]`;
    return rows
      .map((r) => keys.map((k, i) => `${indent}${i === 0 ? "- " : "  "}${yamlKey(k)}: ${yamlStr(r[i] ?? "")}`).join("\n"))
      .join("\n");
  };
  if (sheets.length === 1) return one(sheets[0], "") + "\n";
  return sheets.map((s) => `${yamlKey(s.name)}:\n${one(s, "  ")}`).join("\n") + "\n";
}

export function sqlIdent(h: string, i: number): string {
  const n = xmlName(h, i).replace(/[.-]/g, "_").replace(/^_+/, "").toLowerCase();
  return n || `columna_${i + 1}`;
}

export function writeSql(sheets: Sheet[]): string {
  const parts: string[] = ["-- Generado con Masquedf. Compatible con MySQL, PostgreSQL y SQLite.", ""];
  for (const s of sheets) {
    const [head = [], ...rows] = s.rows;
    const table = sqlIdent(s.name, 0) || "datos";
    const cols = uniqueKeys(head, sqlIdent);
    const numeric = cols.map((_, i) => rows.length > 0 && rows.every((r) => (r[i] ?? "") === "" || asNumber(r[i]) !== null));
    parts.push(`CREATE TABLE ${table} (\n${cols.map((c, i) => `  ${c} ${numeric[i] ? "NUMERIC" : "TEXT"}`).join(",\n")}\n);`, "");
    for (let k = 0; k < rows.length; k += 500) {
      const chunk = rows.slice(k, k + 500);
      parts.push(
        `INSERT INTO ${table} (${cols.join(", ")}) VALUES\n` +
          chunk
            .map((r) => `  (${cols.map((_, i) => {
              const v = r[i] ?? "";
              if (v === "") return "NULL";
              return numeric[i] ? v : `'${v.replace(/'/g, "''")}'`;
            }).join(", ")})`)
            .join(",\n") +
          ";",
        "",
      );
    }
  }
  return parts.join("\n");
}

// ── PDF → tabla ─────────────────────────────────────────────────────────────

/**
 * Busca tablas en el texto de un PDF: líneas con varias columnas separadas
 * por 2+ espacios o tabuladores. Si no hay, una fila por línea.
 */
export function textToTableRows(pages: string[]): string[][] {
  const lines = pages.flatMap((p) => p.replace(/\r\n?/g, "\n").split("\n")).map((l) => l.replace(/ /g, " ").trimEnd());
  const split = (l: string) => l.trim().split(/\t+| {2,}/).map((c) => c.trim());
  const multi = lines.filter((l) => split(l).length >= 2);
  if (multi.length >= 2) return tidy(multi.map(split));
  return tidy(lines.filter((l) => l.trim()).map((l) => [l.trim()]));
}

// ── Imágenes: BMP e ICO ─────────────────────────────────────────────────────

/** RGBA → BMP de 24 bits (sin transparencia, fondo blanco). */
export function rgbaToBmp(data: Uint8ClampedArray | Uint8Array, width: number, height: number): Uint8Array {
  const rowSize = Math.ceil((width * 3) / 4) * 4;
  const size = 54 + rowSize * height;
  const buf = new Uint8Array(size);
  const dv = new DataView(buf.buffer);
  buf[0] = 0x42;
  buf[1] = 0x4d;
  dv.setUint32(2, size, true);
  dv.setUint32(10, 54, true);
  dv.setUint32(14, 40, true);
  dv.setInt32(18, width, true);
  dv.setInt32(22, height, true);
  dv.setUint16(26, 1, true);
  dv.setUint16(28, 24, true);
  dv.setUint32(34, rowSize * height, true);
  dv.setInt32(38, 2835, true);
  dv.setInt32(42, 2835, true);
  for (let y = 0; y < height; y++) {
    const src = (height - 1 - y) * width * 4;
    const dst = 54 + y * rowSize;
    for (let x = 0; x < width; x++) {
      const a = data[src + x * 4 + 3] / 255;
      const mix = (c: number) => Math.round(c * a + 255 * (1 - a));
      buf[dst + x * 3] = mix(data[src + x * 4 + 2]);
      buf[dst + x * 3 + 1] = mix(data[src + x * 4 + 1]);
      buf[dst + x * 3 + 2] = mix(data[src + x * 4]);
    }
  }
  return buf;
}

/** Varias imágenes PNG cuadradas → un .ico (formato con PNG dentro). */
export function pngsToIco(images: { size: number; png: Uint8Array }[]): Uint8Array {
  const header = 6 + 16 * images.length;
  const total = header + images.reduce((n, i) => n + i.png.length, 0);
  const buf = new Uint8Array(total);
  const dv = new DataView(buf.buffer);
  dv.setUint16(2, 1, true);
  dv.setUint16(4, images.length, true);
  let offset = header;
  images.forEach((img, i) => {
    const e = 6 + 16 * i;
    buf[e] = img.size >= 256 ? 0 : img.size;
    buf[e + 1] = img.size >= 256 ? 0 : img.size;
    dv.setUint16(e + 4, 1, true);
    dv.setUint16(e + 6, 32, true);
    dv.setUint32(e + 8, img.png.length, true);
    dv.setUint32(e + 12, offset, true);
    buf.set(img.png, offset);
    offset += img.png.length;
  });
  return buf;
}
