/** Contenido de los códigos QR más útiles (formatos estándar que leen los móviles). */

const esc = (s: string) => s.replace(/([\;,:"])/g, "\\$1");

export type WifiInput = { ssid: string; password: string; security: "WPA" | "WEP" | "nopass"; hidden: boolean };
export function wifiPayload(w: WifiInput): string {
  const pass = w.security === "nopass" ? "" : `P:${esc(w.password)};`;
  return `WIFI:T:${w.security};S:${esc(w.ssid)};${pass}${w.hidden ? "H:true;" : ""};`;
}

export type ContactInput = { name: string; phone: string; email: string; company: string; website: string };
const vEsc = (s: string) => s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1");
export function contactPayload(c: ContactInput): string {
  const lines = ["BEGIN:VCARD", "VERSION:3.0", `FN:${vEsc(c.name)}`, `N:${vEsc(c.name)};;;;`];
  if (c.company) lines.push(`ORG:${vEsc(c.company)}`);
  if (c.phone) lines.push(`TEL;TYPE=CELL:${c.phone.replace(/[^\d+]/g, "")}`);
  if (c.email) lines.push(`EMAIL:${c.email.trim()}`);
  if (c.website) lines.push(`URL:${normalizeUrl(c.website)}`);
  lines.push("END:VCARD");
  return lines.join("\r\n");
}

/** "ejemplo.com" → "https://ejemplo.com". Deja intactos otros esquemas válidos (mailto:, tel:). */
export function normalizeUrl(u: string): string {
  const s = u.trim();
  if (!s) return "";
  if (/^[a-z][a-z0-9+.-]*:/i.test(s)) return s;
  return `https://${s}`;
}

export const emailPayload = (to: string, subject: string, body: string) => {
  const q = new URLSearchParams();
  if (subject) q.set("subject", subject);
  if (body) q.set("body", body);
  const qs = q.toString().replace(/\+/g, "%20");
  return `mailto:${to.trim()}${qs ? `?${qs}` : ""}`;
};

export const whatsappPayload = (phone: string, text: string) =>
  `https://wa.me/${phone.replace(/\D/g, "")}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
