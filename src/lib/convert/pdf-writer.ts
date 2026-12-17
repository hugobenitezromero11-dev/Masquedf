/**
 * Bloques → PDF con pdf-lib (A4, márgenes, saltos de línea y de página,
 * títulos, listas y tablas con cuadrícula). Usa las fuentes estándar del PDF,
 * que cubren el español (á, ñ, ¿, €…); los caracteres que no caben se cambian.
 */
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import type { Block } from "./blocks";

const A4 = { w: 595.28, h: 841.89 };
const M = 56; // márgenes
const INK = rgb(0.06, 0.09, 0.16);
const MUTED = rgb(0.4, 0.45, 0.53);
const GRID = rgb(0.8, 0.83, 0.88);
const HEAD_BG = rgb(0.95, 0.96, 0.98);

/** Cambia por equivalentes los caracteres que la fuente no puede dibujar. */
export function makeSanitizer(font: PDFFont) {
  const cache = new Map<string, string>();
  const MAP: Record<string, string> = { "‘": "'", "’": "'", "“": '"', "”": '"', "–": "-", "—": "-", "…": "...", "•": "-", "\t": "    ", "\u202f": " ", " ": " " };
  return (s: string) =>
    Array.from(s.normalize("NFC"))
      .map((ch) => {
        if (cache.has(ch)) return cache.get(ch)!;
        let out = ch;
        try {
          font.encodeText(ch);
        } catch {
          out = MAP[ch] ?? ch.normalize("NFD").replace(/\p{Diacritic}/gu, "");
          try {
            font.encodeText(out);
          } catch {
            out = "?";
          }
        }
        cache.set(ch, out);
        return out;
      })
      .join("");
}

/** Parte un texto en líneas que caben en `maxWidth`. */
export function wrap(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const lines: string[] = [];
  for (const para of text.split("\n")) {
    const words = para.split(/ +/);
    let line = "";
    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word;
      if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
        line = candidate;
        continue;
      }
      if (line) lines.push(line);
      // Palabra más larga que la línea: se corta.
      let w = word;
      while (font.widthOfTextAtSize(w, size) > maxWidth && w.length > 1) {
        let cut = w.length - 1;
        while (cut > 1 && font.widthOfTextAtSize(w.slice(0, cut), size) > maxWidth) cut--;
        lines.push(w.slice(0, cut));
        w = w.slice(cut);
      }
      line = w;
    }
    lines.push(line);
  }
  return lines;
}

export async function blocksToPdf(blocks: Block[], opts: { title?: string; landscape?: boolean } = {}): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  if (opts.title) doc.setTitle(opts.title);
  doc.setProducer("Masquedf");
  doc.setCreator("Masquedf · conversor");
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const mono = await doc.embedFont(StandardFonts.Courier);
  const S = { r: makeSanitizer(regular), b: makeSanitizer(bold), m: makeSanitizer(mono) };
  const size = opts.landscape ? { w: A4.h, h: A4.w } : A4;
  const width = size.w - 2 * M;

  let page: PDFPage = doc.addPage([size.w, size.h]);
  let y = size.h - M;
  const newPage = () => {
    page = doc.addPage([size.w, size.h]);
    y = size.h - M;
  };
  const ensure = (h: number) => {
    if (y - h < M) newPage();
  };
  const drawLines = (lines: string[], font: PDFFont, fs: number, lh: number, x = M, color = INK) => {
    for (const line of lines) {
      ensure(lh);
      page.drawText(line, { x, y: y - fs, size: fs, font, color });
      y -= lh;
    }
  };

  for (const b of blocks) {
    if (b.t === "pagebreak") {
      if (y < size.h - M) newPage();
      continue;
    }
    if (b.t === "h") {
      const fs = [0, 20, 16, 14, 12.5, 11.5, 11][b.level];
      y -= b.level <= 2 ? 10 : 6;
      ensure(fs * 2.4);
      drawLines(wrap(S.b(b.text), bold, fs, width), bold, fs, fs * 1.3);
      y -= 4;
    } else if (b.t === "p") {
      drawLines(wrap(S.r(b.text), regular, 10.5, width), regular, 10.5, 15);
      y -= 7;
    } else if (b.t === "li") {
      const indent = 14 + b.depth * 14;
      const marker = b.ordered ? `${b.n}.` : "-";
      const lines = wrap(S.r(b.text), regular, 10.5, width - indent - 6);
      ensure(15);
      page.drawText(marker, { x: M + indent - 12, y: y - 10.5, size: 10.5, font: regular, color: MUTED });
      drawLines(lines, regular, 10.5, 15, M + indent);
      y -= 2;
    } else if (b.t === "pre") {
      drawLines(wrap(S.m(b.text), mono, 9, width), mono, 9, 12);
      y -= 7;
    } else if (b.t === "hr") {
      ensure(14);
      y -= 6;
      page.drawLine({ start: { x: M, y }, end: { x: M + width, y }, thickness: 0.6, color: GRID });
      y -= 8;
    } else if (b.t === "table") {
      drawTable(b.rows);
      y -= 10;
    }
  }

  function drawTable(rows: string[][]) {
    if (!rows.length) return;
    const cols = Math.max(...rows.map((r) => r.length));
    const fs = cols > 8 ? 7 : cols > 5 ? 8 : 9;
    const pad = 4;
    // Ancho proporcional al contenido, con mínimo.
    const natural = Array.from({ length: cols }, (_, i) =>
      Math.min(220, Math.max(28, ...rows.slice(0, 200).map((r) => regular.widthOfTextAtSize(S.r((r[i] ?? "").slice(0, 60)), fs) + 2 * pad))),
    );
    const total = natural.reduce((a, b) => a + b, 0);
    const colW = natural.map((n) => (n / total) * width);
    const lh = fs * 1.3;
    const drawRow = (r: string[], header: boolean) => {
      const font = header ? bold : regular;
      const san = header ? S.b : S.r;
      const cells = colW.map((w, i) => wrap(san(r[i] ?? ""), font, fs, w - 2 * pad).slice(0, 12));
      const h = Math.max(...cells.map((c) => c.length)) * lh + 2 * pad;
      if (y - h < M) {
        newPage();
        if (!header) drawRow(rows[0], true);
      }
      let x = M;
      if (header) page.drawRectangle({ x: M, y: y - h, width, height: h, color: HEAD_BG });
      cells.forEach((lines, i) => {
        page.drawRectangle({ x, y: y - h, width: colW[i], height: h, borderColor: GRID, borderWidth: 0.5 });
        lines.forEach((line, li) => page.drawText(line, { x: x + pad, y: y - pad - fs - li * lh + 1, size: fs, font, color: INK }));
        x += colW[i];
      });
      y -= h;
    };
    rows.forEach((r, i) => drawRow(r, i === 0));
  }

  // Números de página discretos.
  const pages = doc.getPages();
  if (pages.length > 1)
    pages.forEach((p, i) => {
      const label = `${i + 1} / ${pages.length}`;
      p.drawText(label, { x: size.w / 2 - regular.widthOfTextAtSize(label, 8) / 2, y: M / 2, size: 8, font: regular, color: MUTED });
    });
  return doc.save();
}
