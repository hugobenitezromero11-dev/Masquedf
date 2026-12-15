/** Bloques → Word (.docx) con la librería «docx». */
import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  LevelFormat,
  Packer,
  PageBreak,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";
import type { Block } from "./blocks";

const HEADINGS = [
  HeadingLevel.HEADING_1,
  HeadingLevel.HEADING_1,
  HeadingLevel.HEADING_2,
  HeadingLevel.HEADING_3,
  HeadingLevel.HEADING_4,
  HeadingLevel.HEADING_5,
  HeadingLevel.HEADING_6,
] as const;

// eslint-disable-next-line no-control-regex
const safe = (s: string) => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");

const runs = (text: string, bold = false) =>
  safe(text)
    .split("\n")
    .map((line, i) => new TextRun({ text: line, bold, break: i > 0 ? 1 : undefined }));

const border = { style: BorderStyle.SINGLE, size: 4, color: "CBD5E1" };

function table(rows: string[][]): Table {
  const cols = Math.max(...rows.map((r) => r.length));
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: rows.map(
      (r, ri) =>
        new TableRow({
          tableHeader: ri === 0,
          children: Array.from({ length: cols }, (_, ci) =>
            new TableCell({
              borders: { top: border, bottom: border, left: border, right: border },
              shading: ri === 0 ? { type: ShadingType.CLEAR, color: "auto", fill: "F1F5F9" } : undefined,
              children: [new Paragraph({ children: runs(r[ci] ?? "", ri === 0) })],
            }),
          ),
        }),
    ),
  });
}

export async function blocksToDocx(blocks: Block[], title?: string): Promise<Uint8Array> {
  const children: (Paragraph | Table)[] = [];
  let listId = 0;
  let prev: Block | undefined;
  for (const b of blocks) {
    if (b.t === "li" && b.ordered && !(prev?.t === "li" && prev.ordered)) listId++;
    if (b.t === "h") children.push(new Paragraph({ heading: HEADINGS[b.level], children: runs(b.text) }));
    else if (b.t === "p") children.push(new Paragraph({ children: runs(b.text), spacing: { after: 160 } }));
    else if (b.t === "pre")
      children.push(new Paragraph({ children: safe(b.text).split("\n").map((l, i) => new TextRun({ text: l, font: "Consolas", size: 19, break: i > 0 ? 1 : undefined })) }));
    else if (b.t === "li")
      children.push(
        b.ordered
          ? new Paragraph({ children: runs(b.text), numbering: { reference: "numerada", level: Math.min(b.depth, 2), instance: listId } })
          : new Paragraph({ children: runs(b.text), bullet: { level: Math.min(b.depth, 2) } }),
      );
    else if (b.t === "hr")
      children.push(new Paragraph({ border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: "CBD5E1", space: 1 } }, children: [] }));
    else if (b.t === "pagebreak") children.push(new Paragraph({ children: [new PageBreak()] }));
    else if (b.t === "table" && b.rows.length) {
      children.push(table(b.rows));
      children.push(new Paragraph({ children: [] }));
    }
    prev = b;
  }
  if (!children.length) children.push(new Paragraph({ children: [] }));

  const doc = new Document({
    title: title ?? "Documento",
    creator: "Masquedf",
    styles: { default: { document: { run: { font: "Calibri", size: 22 } } } },
    numbering: {
      config: [
        {
          reference: "numerada",
          levels: [0, 1, 2].map((level) => ({
            level,
            format: LevelFormat.DECIMAL,
            text: `%${level + 1}.`,
            alignment: AlignmentType.START,
            style: { paragraph: { indent: { left: 720 * (level + 1), hanging: 360 } } },
          })),
        },
      ],
    },
    sections: [{ children }],
  });
  const buf = await Packer.toArrayBuffer(doc);
  return new Uint8Array(buf);
}
