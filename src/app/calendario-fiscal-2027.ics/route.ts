import { appUrl } from "@/lib/env";
import { TAX_CALENDAR_PATH, TAX_DEADLINES, realDate } from "@/lib/tax-calendar";

export const dynamic = "force-static";

const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
const ymd = (iso: string) => iso.replace(/-/g, "");
const plusDay = (iso: string) => {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
};

/** Calendario fiscal 2027 para añadir al calendario del móvil (Google, Apple, Outlook). */
export function GET() {
  const url = `${appUrl()}${TAX_CALENDAR_PATH}`;
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Masquedf//Calendario fiscal 2027//ES",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:Calendario fiscal autónomos 2027 (Masquedf)",
    "X-WR-TIMEZONE:Europe/Madrid",
    ...TAX_DEADLINES.flatMap((d) => {
      const day = realDate(d);
      const models = d.models.map((m) => `${m.code} (${m.name})`).join(", ");
      return [
        "BEGIN:VEVENT",
        `UID:${d.id}@masquedf.es`,
        "DTSTAMP:20261220T000000Z",
        `DTSTART;VALUE=DATE:${ymd(day)}`,
        `DTEND;VALUE=DATE:${ymd(plusDay(day))}`,
        `SUMMARY:${esc(`Último día: ${d.title}`)}`,
        `DESCRIPTION:${esc(`${d.approx ? "Fecha aproximada. " : ""}Modelos: ${models}.\n${d.who}\nMás información: ${url}`)}`,
        `URL:${url}`,
        "BEGIN:VALARM",
        "ACTION:DISPLAY",
        `DESCRIPTION:${esc(`Quedan 5 días: ${d.title}`)}`,
        "TRIGGER:-P5D",
        "END:VALARM",
        "END:VEVENT",
      ];
    }),
    "END:VCALENDAR",
  ];
  return new Response(lines.join("\r\n") + "\r\n", {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="calendario-fiscal-2027-masquedf.ics"',
      "Cache-Control": "public, max-age=86400",
    },
  });
}
