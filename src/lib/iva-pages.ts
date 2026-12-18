import { PROFESSIONS, type Profession } from "@/lib/invoice-professions";

/** Páginas «¿Qué IVA cobran los …?» generadas a partir de los modelos de factura. */
export const IVA_PATH = "/iva";

export const ivaTitle = (p: Profession) =>
  p.vat === 0 ? `¿Los ${p.plural} cobran IVA? Exentos (y cuándo sí)` : `¿Qué IVA cobran los ${p.plural}? ${p.vat} % (y cuándo no)`;

/** Consejos y preguntas que hablan del IVA (los de retención y formato quedan en el modelo de factura). */
const IVA_RE = /IVA|exent|sujeto pasivo|10 %|4 %/i;
export const ivaTips = (p: Profession) => p.tips.filter((t) => IVA_RE.test(t));
export const ivaFaqs = (p: Profession) => p.faqs.filter((f) => IVA_RE.test(f.q + f.a));

export const ivaProfessions = PROFESSIONS;
