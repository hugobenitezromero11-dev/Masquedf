import { Fragment, type ReactNode } from "react";

/** Negritas y `código` dentro de una línea, sin HTML (seguro frente a inyecciones). */
function inline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const tok = m[0];
    out.push(
      tok.startsWith("**") ? (
        <strong key={i++} className="font-semibold text-slate-900">{tok.slice(2, -2)}</strong>
      ) : (
        <code key={i++} className="rounded bg-slate-100 px-1 py-0.5 text-[0.9em]">{tok.slice(1, -1)}</code>
      ),
    );
    last = m.index + tok.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

type Block = { kind: "p"; text: string } | { kind: "h"; text: string } | { kind: "ul" | "ol"; items: string[] };

function parse(md: string): Block[] {
  const blocks: Block[] = [];
  let para: string[] = [];
  const flush = () => {
    if (para.length) blocks.push({ kind: "p", text: para.join("\n") });
    para = [];
  };
  for (const raw of md.replace(/\r/g, "").split("\n")) {
    const line = raw.trimEnd();
    const ul = line.match(/^\s*[-*•]\s+(.*)$/);
    const ol = line.match(/^\s*\d{1,2}[.)]\s+(.*)$/);
    const h = line.match(/^#{1,4}\s+(.*)$/);
    const prev = blocks[blocks.length - 1];
    if (ul || ol) {
      flush();
      const kind = ul ? "ul" : "ol";
      const text = (ul ?? ol)![1];
      if (prev && prev.kind === kind && !para.length) prev.items.push(text);
      else blocks.push({ kind, items: [text] });
    } else if (h) {
      flush();
      blocks.push({ kind: "h", text: h[1] });
    } else if (!line.trim()) {
      flush();
    } else {
      para.push(line);
    }
  }
  flush();
  return blocks;
}

export function Markdown({ text }: { text: string }) {
  return (
    <div className="space-y-2.5 leading-relaxed">
      {parse(text).map((b, i) => {
        if (b.kind === "h") return <p key={i} className="font-display font-bold text-slate-900">{inline(b.text)}</p>;
        if (b.kind === "p")
          return (
            <p key={i}>
              {b.text.split("\n").map((l, j) => (
                <Fragment key={j}>
                  {j > 0 && <br />}
                  {inline(l)}
                </Fragment>
              ))}
            </p>
          );
        const List = b.kind === "ul" ? "ul" : "ol";
        return (
          <List key={i} className={b.kind === "ul" ? "list-disc space-y-1 pl-5 marker:text-brand-400" : "list-decimal space-y-1 pl-5 marker:font-semibold marker:text-brand-500"}>
            {b.items.map((it, j) => <li key={j}>{inline(it)}</li>)}
          </List>
        );
      })}
    </div>
  );
}
