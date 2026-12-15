/**
 * Modelo intermedio de documento: una lista de bloques sencillos (títulos,
 * párrafos, listas, tablas…). Todos los lectores (PDF, Word, Markdown, HTML,
 * texto) producen bloques y todos los escritores (PDF, Word, HTML, texto…)
 * los consumen. Así cada formato nuevo solo necesita un lector o un escritor.
 */

export type Block =
  | { t: "h"; level: 1 | 2 | 3 | 4 | 5 | 6; text: string }
  | { t: "p"; text: string }
  | { t: "li"; text: string; ordered: boolean; n: number; depth: number }
  | { t: "table"; rows: string[][] }
  | { t: "pre"; text: string }
  | { t: "hr" }
  | { t: "pagebreak" };

const clean = (s: string) => s.replace(/[ \t\f\v ]+/g, " ").replace(/ *\n */g, "\n").trim();

/** Texto plano → bloques (párrafos separados por línea en blanco). */
export function textToBlocks(text: string): Block[] {
  return text
    .replace(/\r\n?/g, "\n")
    .split(/\n\s*\n/)
    .map((p) => clean(p))
    .filter(Boolean)
    .map((p) => ({ t: "p", text: p }) as Block);
}

/**
 * Texto extraído de un PDF (una cadena por página) → bloques. Los PDF parten
 * las frases en líneas; unimos las líneas que continúan una frase.
 */
export function pdfPagesToBlocks(pages: string[]): Block[] {
  const out: Block[] = [];
  pages.forEach((page, pi) => {
    if (pi > 0 && out.length) out.push({ t: "pagebreak" });
    const lines = page.replace(/\r\n?/g, "\n").split("\n").map((l) => l.replace(/\s+/g, " ").trim());
    let buf: string[] = [];
    const flush = () => {
      if (buf.length) out.push({ t: "p", text: buf.join(" ").replace(/(\w)- (\p{Ll})/gu, "$1$2") });
      buf = [];
    };
    for (const line of lines) {
      if (!line) {
        flush();
        continue;
      }
      const bullet = line.match(/^([•▪◦·\-–*]|\d{1,3}[.)])\s+(.*)$/u);
      if (bullet) {
        flush();
        const ordered = /\d/.test(bullet[1]);
        out.push({ t: "li", text: bullet[2], ordered, n: ordered ? parseInt(bullet[1], 10) : 0, depth: 0 });
        continue;
      }
      const prev = buf[buf.length - 1];
      // Nueva frase si la anterior terminó en punto y esta empieza en mayúscula
      // y la anterior era corta (fin de párrafo).
      if (prev && /[.:!?»"]$/.test(prev) && /^[\p{Lu}¿¡«"]/u.test(line) && prev.length < 60) flush();
      buf.push(line);
    }
    flush();
  });
  return out;
}

/** Bloques → texto plano. */
export function blocksToText(blocks: Block[]): string {
  const parts: string[] = [];
  for (const b of blocks) {
    if (b.t === "h") parts.push(b.text.toUpperCase());
    else if (b.t === "p" || b.t === "pre") parts.push(b.text);
    else if (b.t === "li") parts.push(`${"  ".repeat(b.depth)}${b.ordered ? `${b.n}.` : "•"} ${b.text}`);
    else if (b.t === "table") parts.push(b.rows.map((r) => r.join("\t")).join("\n"));
    else if (b.t === "hr") parts.push("—".repeat(20));
    else if (b.t === "pagebreak") parts.push("\f");
  }
  // Las listas seguidas van juntas; el resto, separado por una línea en blanco.
  let text = "";
  blocks.forEach((b, i) => {
    const prev = blocks[i - 1];
    const sep = i === 0 ? "" : b.t === "li" && prev?.t === "li" ? "\n" : "\n\n";
    text += sep + parts[i];
  });
  return text.replace(/\n\n\f\n\n/g, "\n\n") + "\n";
}

export const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Bloques → HTML (solo el cuerpo). */
export function blocksToHtmlBody(blocks: Block[]): string {
  const out: string[] = [];
  let list: "ul" | "ol" | null = null;
  const closeList = () => {
    if (list) out.push(`</${list}>`);
    list = null;
  };
  for (const b of blocks) {
    if (b.t === "li") {
      const tag = b.ordered ? "ol" : "ul";
      if (list !== tag) {
        closeList();
        out.push(`<${tag}>`);
        list = tag;
      }
      out.push(`<li>${escapeHtml(b.text)}</li>`);
      continue;
    }
    closeList();
    if (b.t === "h") out.push(`<h${b.level}>${escapeHtml(b.text)}</h${b.level}>`);
    else if (b.t === "p") out.push(`<p>${escapeHtml(b.text).replace(/\n/g, "<br>")}</p>`);
    else if (b.t === "pre") out.push(`<pre>${escapeHtml(b.text)}</pre>`);
    else if (b.t === "hr") out.push("<hr>");
    else if (b.t === "pagebreak") out.push('<hr class="salto-de-pagina">');
    else if (b.t === "table") out.push(tableHtml(b.rows));
  }
  closeList();
  return out.join("\n");
}

export function tableHtml(rows: string[][], hasHeader = true): string {
  if (!rows.length) return "<table></table>";
  const [head, ...body] = hasHeader ? rows : [[], ...rows];
  const tr = (r: string[], tag: string) => `<tr>${r.map((c) => `<${tag}>${escapeHtml(c ?? "")}</${tag}>`).join("")}</tr>`;
  return [
    "<table>",
    head.length ? `<thead>${tr(head, "th")}</thead>` : "",
    `<tbody>${body.map((r) => tr(r, "td")).join("")}</tbody>`,
    "</table>",
  ].join("");
}

export function htmlDocument(title: string, body: string): string {
  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>
body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;max-width:52rem;margin:2rem auto;padding:0 1rem;line-height:1.6;color:#0f172a}
table{border-collapse:collapse;width:100%;margin:1rem 0;font-size:.9rem}
th,td{border:1px solid #cbd5e1;padding:.4rem .6rem;text-align:left;vertical-align:top}
th{background:#f1f5f9}
pre{background:#f1f5f9;padding:1rem;overflow:auto}
hr.salto-de-pagina{border:0;border-top:1px dashed #cbd5e1;margin:2rem 0}
</style>
</head>
<body>
${body}
</body>
</html>
`;
}

const mdEscape = (s: string) => s.replace(/([\\`*_[\]|])/g, "\\$1");

/** Tabla → Markdown. */
export function tableMarkdown(rows: string[][]): string {
  if (!rows.length) return "";
  const width = Math.max(...rows.map((r) => r.length));
  const cell = (c: string | undefined) => mdEscape((c ?? "").replace(/\r?\n/g, " "));
  const line = (r: string[]) => `| ${Array.from({ length: width }, (_, i) => cell(r[i])).join(" | ")} |`;
  return [line(rows[0]), `| ${Array(width).fill("---").join(" | ")} |`, ...rows.slice(1).map(line)].join("\n");
}

/**
 * HTML → bloques. Recibe un elemento ya parseado (DOMParser en el navegador,
 * o el DOM de los tests), así este módulo no depende del navegador.
 */
export function elementToBlocks(root: Element): Block[] {
  const out: Block[] = [];
  const text = (el: Element) =>
    clean(
      Array.from(el.childNodes)
        .map((n) => (n.nodeType === 1 && (n as Element).tagName === "BR" ? "\n" : (n.textContent ?? "")))
        .join(""),
    );

  const walk = (el: Element, depth = 0) => {
    for (const node of Array.from(el.childNodes)) {
      if (node.nodeType === 3) {
        const t = clean(node.textContent ?? "");
        if (t) out.push({ t: "p", text: t });
        continue;
      }
      if (node.nodeType !== 1) continue;
      const c = node as Element;
      const tag = c.tagName.toLowerCase();
      if (["script", "style", "noscript", "template", "head", "svg"].includes(tag)) continue;
      if (/^h[1-6]$/.test(tag)) {
        const t = text(c);
        if (t) out.push({ t: "h", level: Number(tag[1]) as 1, text: t });
      } else if (tag === "p" || tag === "blockquote" || tag === "figcaption" || tag === "caption") {
        const hasBlocks = c.querySelector("p,ul,ol,table,h1,h2,h3,h4,h5,h6");
        if (hasBlocks) walk(c, depth);
        else {
          const t = text(c);
          if (t) out.push({ t: "p", text: t });
        }
      } else if (tag === "ul" || tag === "ol") {
        let n = Number(c.getAttribute("start") || 1);
        for (const li of Array.from(c.children)) {
          if (li.tagName.toLowerCase() !== "li") continue;
          const own = li.cloneNode(true) as Element;
          own.querySelectorAll("ul,ol").forEach((x) => x.remove());
          const t = text(own);
          if (t) out.push({ t: "li", text: t, ordered: tag === "ol", n: n++, depth });
          for (const sub of Array.from(li.children)) {
            const st = sub.tagName.toLowerCase();
            if (st === "ul" || st === "ol") walk({ childNodes: [sub] } as unknown as Element, depth + 1);
          }
        }
      } else if (tag === "table") {
        const rows = Array.from(c.querySelectorAll("tr")).map((tr) =>
          Array.from(tr.children).map((td) => text(td)),
        );
        if (rows.length) out.push({ t: "table", rows });
      } else if (tag === "pre") {
        out.push({ t: "pre", text: (c.textContent ?? "").replace(/\n$/, "") });
      } else if (tag === "hr") {
        out.push({ t: "hr" });
      } else if (tag === "br") {
        continue;
      } else if (["a", "span", "strong", "b", "em", "i", "u", "code", "small", "sup", "sub", "mark", "label", "time", "abbr"].includes(tag)) {
        // En línea suelta: lo tratamos como párrafo.
        const t = text(c);
        if (t) out.push({ t: "p", text: t });
      } else {
        walk(c, depth);
      }
    }
  };
  walk(root);
  return out;
}

/** Un título (si hay) para nombrar documentos. */
export function firstTitle(blocks: Block[]): string | null {
  const b = blocks.find((x) => x.t === "h" || x.t === "p") as { text: string } | undefined;
  return b ? b.text.slice(0, 80) : null;
}
