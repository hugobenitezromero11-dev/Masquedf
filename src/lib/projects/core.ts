/** Proyectos y control de horas: cálculos sin dependencias (probados en tests/projects.test.ts). */
import { centsToInput } from "@/lib/money";
import type { Party } from "@/lib/tools/invoice";

export type Project = {
  id: string;
  name: string;
  client: Partial<Party>;
  hourly_rate_cents: number;
  status: "activo" | "cerrado";
  notes: string;
  created_at: string;
};

export type TimeEntry = {
  id: string;
  project_id: string;
  day: string;
  minutes: number;
  description: string;
  invoice_id: string | null;
  /** Quién la apuntó, si fue un empleado desde su enlace. */
  author?: string;
  created_at: string;
};

/**
 * Lee la duración escrita por el usuario: «1,5», «1.5», «1:30», «90m» o «2h».
 * Devuelve minutos (1 a 1440) o null si no es válida.
 */
export function parseDuration(input: string): number | null {
  const s = input.trim().toLowerCase().replace(/\s+/g, "");
  if (!s) return null;
  let minutes: number;
  let m: RegExpMatchArray | null;
  if ((m = s.match(/^(\d{1,2}):([0-5]\d)$/))) minutes = Number(m[1]) * 60 + Number(m[2]);
  else if ((m = s.match(/^(\d{1,4})m(in)?$/))) minutes = Number(m[1]);
  else if ((m = s.match(/^(\d{1,2})h(?:([0-5]?\d)m?)?$/))) minutes = Number(m[1]) * 60 + Number(m[2] ?? 0);
  else if ((m = s.match(/^(\d{1,2})(?:[.,](\d{1,2}))?h?$/))) minutes = Math.round(Number(`${m[1]}.${m[2] ?? 0}`) * 60);
  else return null;
  return minutes >= 1 && minutes <= 1440 ? minutes : null;
}

/** 90 → «1 h 30 min». */
export function formatMinutes(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `${m} min`;
  return m ? `${h} h ${m} min` : `${h} h`;
}

/** Importe de unas horas a una tarifa, en céntimos. */
export const amountFor = (minutes: number, rateCents: number) => Math.round((minutes / 60) * rateCents);

export type ProjectSummary = { totalMinutes: number; unbilledMinutes: number; unbilledCents: number; unbilled: TimeEntry[] };

export function summarize(project: Pick<Project, "id" | "hourly_rate_cents">, entries: TimeEntry[]): ProjectSummary {
  const mine = entries.filter((e) => e.project_id === project.id);
  const unbilled = mine.filter((e) => !e.invoice_id).sort((a, b) => a.day.localeCompare(b.day));
  const unbilledMinutes = unbilled.reduce((s, e) => s + e.minutes, 0);
  return {
    totalMinutes: mine.reduce((s, e) => s + e.minutes, 0),
    unbilledMinutes,
    unbilledCents: amountFor(unbilledMinutes, project.hourly_rate_cents),
    unbilled,
  };
}

const ddmm = (day: string) => `${day.slice(8, 10)}/${day.slice(5, 7)}`;

/** Horas en formato de cantidad de factura: 1,5 · 0,25 · 2 (hasta 3 decimales). */
export function hoursQuantity(minutes: number): string {
  return String(Math.round((minutes / 60) * 1000) / 1000).replace(".", ",");
}

/** Una línea de factura por cada registro de horas sin facturar. */
export function invoiceLinesFor(project: Pick<Project, "name" | "hourly_rate_cents">, unbilled: TimeEntry[]) {
  return unbilled.map((e) => ({
    description: `${ddmm(e.day)} · ${e.description || project.name}`.slice(0, 300),
    quantity: hoursQuantity(e.minutes),
    unit_price: centsToInput(project.hourly_rate_cents),
  }));
}
