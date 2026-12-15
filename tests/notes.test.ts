import { describe, expect, it } from "vitest";
import { allTags, filterNotes, noteToMarkdown, parseTags, slugify, type Note } from "@/lib/tools/notes";

const note = (p: Partial<Note>): Note => ({
  id: crypto.randomUUID(),
  title: "",
  body: "",
  tags: [],
  pinned: false,
  created_at: "2026-12-01T10:00:00Z",
  updated_at: "2026-12-01T10:00:00Z",
  ...p,
});

describe("notas", () => {
  it("normaliza etiquetas: minúsculas, sin repetir, máx. 10", () => {
    expect(parseTags("Trabajo, clientes ,trabajo, #Ideas nuevas,")).toEqual(["trabajo", "clientes", "ideas-nuevas"]);
    expect(parseTags(Array.from({ length: 15 }, (_, i) => `t${i}`).join(","))).toHaveLength(10);
  });

  it("busca sin tildes ni mayúsculas y pone las fijadas primero", () => {
    const a = note({ title: "Reunión con Gestoría", updated_at: "2026-12-02T00:00:00Z" });
    const b = note({ title: "Ideas", body: "nueva gestoria online", pinned: true });
    const c = note({ title: "Compra", tags: ["casa"] });
    expect(filterNotes([a, b, c], "GESTORIA").map((n) => n.id)).toEqual([b.id, a.id]);
    expect(filterNotes([a, b, c], "", "casa").map((n) => n.id)).toEqual([c.id]);
    expect(allTags([c, note({ tags: ["casa", "x"] })])).toEqual([
      { tag: "casa", count: 2 },
      { tag: "x", count: 1 },
    ]);
  });

  it("exporta a Markdown y genera nombres de fichero seguros", () => {
    expect(noteToMarkdown(note({ title: "Hola", body: "Texto", tags: ["a"] }))).toBe("# Hola\n\nTexto\n\nEtiquetas: #a\n");
    expect(slugify("Reunión: ¿Año 2027?")).toBe("reunion-ano-2027");
    expect(slugify("¿?")).toBe("nota");
  });
});
