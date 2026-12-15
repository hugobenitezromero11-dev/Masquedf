/** Utilidades puras para notas y citas. */

export type Note = {
  id: string;
  title: string;
  body: string;
  tags: string[];
  pinned: boolean;
  created_at: string;
  updated_at: string;
};

export type Appointment = {
  id: string;
  title: string;
  starts_at: string; // ISO UTC
  duration_minutes: number;
  location: string;
  notes: string;
  remind_minutes: number | null;
};

/** "trabajo, Clientes ,trabajo" → ["trabajo", "clientes"] */
export function parseTags(input: string): string[] {
  const out: string[] = [];
  for (const raw of input.split(/[,#]/)) {
    const t = raw.trim().toLowerCase().replace(/\s+/g, "-").slice(0, 30);
    if (t && !out.includes(t)) out.push(t);
    if (out.length >= 10) break;
  }
  return out;
}

/** Búsqueda sin distinguir mayúsculas ni tildes en título, texto y etiquetas. */
export function filterNotes(notes: Note[], query: string, tag?: string): Note[] {
  const norm = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
  const words = norm(query).split(/\s+/).filter(Boolean);
  return notes
    .filter((n) => !tag || n.tags.includes(tag))
    .filter((n) => {
      const hay = norm(`${n.title} ${n.body} ${n.tags.join(" ")}`);
      return words.every((w) => hay.includes(w));
    })
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updated_at.localeCompare(a.updated_at));
}

export function allTags(notes: Note[]): Array<{ tag: string; count: number }> {
  const m = new Map<string, number>();
  for (const n of notes) for (const t of n.tags) m.set(t, (m.get(t) ?? 0) + 1);
  return [...m.entries()].map(([tag, count]) => ({ tag, count })).sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

export function noteToMarkdown(n: Note): string {
  const tags = n.tags.length ? `\n\nEtiquetas: ${n.tags.map((t) => `#${t}`).join(" ")}` : "";
  return `# ${n.title || "Sin título"}\n\n${n.body}${tags}\n`;
}

export function notesToMarkdown(notes: Note[]): string {
  return notes.map(noteToMarkdown).join("\n---\n\n");
}

/** Nombre de fichero seguro a partir de un título. */
export function slugify(s: string, fallback = "nota"): string {
  const slug = s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return slug || fallback;
}

export const REMINDER_OPTIONS = [
  { value: "", label: "Sin aviso" },
  { value: "0", label: "A la hora" },
  { value: "10", label: "10 min antes" },
  { value: "30", label: "30 min antes" },
  { value: "60", label: "1 hora antes" },
  { value: "1440", label: "1 día antes" },
] as const;

export const DURATION_OPTIONS = [
  { value: "15", label: "15 min" },
  { value: "30", label: "30 min" },
  { value: "45", label: "45 min" },
  { value: "60", label: "1 hora" },
  { value: "90", label: "1 h 30 min" },
  { value: "120", label: "2 horas" },
  { value: "240", label: "4 horas" },
  { value: "480", label: "Toda la jornada (8 h)" },
] as const;

/** Separa citas próximas (o en curso) de las pasadas (las 30 más recientes). */
export function splitAppointments(appts: Appointment[], now = new Date()) {
  const end = (a: Appointment) => new Date(a.starts_at).getTime() + a.duration_minutes * 60000;
  const sorted = [...appts].sort((a, b) => a.starts_at.localeCompare(b.starts_at));
  const upcoming = sorted.filter((a) => end(a) >= now.getTime());
  const past = sorted.filter((a) => end(a) < now.getTime()).reverse().slice(0, 30);
  return { upcoming, past };
}
