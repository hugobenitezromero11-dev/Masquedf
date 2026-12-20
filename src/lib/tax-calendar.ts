import { nextWorkingDay } from "@/lib/tools/fiscal";

/**
 * Calendario fiscal del autónomo para 2027 (página /calendario-fiscal-2027 y
 * archivo .ics). Fechas nominales de la AEAT; si caen en fin de semana pasan al
 * lunes. Revisa la campaña de la Renta cuando Hacienda publique las fechas.
 */

export const TAX_CALENDAR_PATH = "/calendario-fiscal-2027";
export const TAX_CALENDAR_YEAR = 2027;

export type TaxModel = { code: string; name: string; href?: string };
export type TaxDeadline = {
  id: string;
  /** Último día según la norma. */
  nominal: string;
  title: string;
  period: string;
  models: TaxModel[];
  who: string;
  /** Fecha aproximada (aún sin publicar por Hacienda). */
  approx?: boolean;
  tone: "violet" | "indigo" | "emerald" | "amber" | "rose" | "sky";
};

const M303: TaxModel = { code: "303", name: "IVA trimestral", href: "/herramientas-gratis/calculadora-modelo-303" };
const M130: TaxModel = { code: "130", name: "Pago fraccionado del IRPF", href: "/herramientas-gratis/calculadora-modelo-130" };
const M111: TaxModel = { code: "111", name: "Retenciones de trabajadores y profesionales", href: "/guias/modelo-111-paso-a-paso" };
const M115: TaxModel = { code: "115", name: "Retenciones del alquiler del local", href: "/guias/modelo-115-alquiler-local" };
const M349: TaxModel = { code: "349", name: "Operaciones intracomunitarias", href: "/guias/modelo-349-operaciones-intracomunitarias" };

const quarter = (id: string, nominal: string, period: string, tone: TaxDeadline["tone"]): TaxDeadline => ({
  id,
  nominal,
  title: `Impuestos del ${period}`,
  period,
  models: [M303, M130, M111, M115, M349],
  who: "Todos los autónomos con IVA presentan el 303. El 130, si estás en estimación directa y menos del 70 % de tus ingresos llevan retención. El 111 y el 115, solo si tienes trabajadores, pagas a profesionales o alquilas un local.",
  tone,
});

export const TAX_DEADLINES: TaxDeadline[] = [
  {
    id: "retenciones-4t-2026",
    nominal: "2027-01-20",
    title: "Retenciones del 4.º trimestre de 2026",
    period: "4.º trimestre de 2026",
    models: [M111, M115, { code: "123", name: "Retenciones de capital mobiliario" }],
    who: "Solo si tienes trabajadores, pagas facturas de profesionales con retención o alquilas un local.",
    tone: "sky",
  },
  {
    id: "cierre-2026",
    nominal: "2027-01-30",
    title: "Cierre del año 2026: 303, 130 y resúmenes anuales",
    period: "4.º trimestre de 2026 y resumen del año",
    models: [
      M303,
      M130,
      { code: "390", name: "Resumen anual del IVA", href: "/guias/modelo-390-resumen-anual-iva" },
      M349,
      { code: "190", name: "Resumen anual de retenciones (del 111)" },
      { code: "180", name: "Resumen anual del alquiler (del 115)" },
    ],
    who: "El trimestre más cargado: además del 303 y el 130 del cuarto trimestre, el resumen anual del IVA (390). El 190 y el 180, si presentaste 111 o 115 durante el año.",
    tone: "violet",
  },
  {
    id: "modelo-347",
    nominal: "2027-02-28",
    title: "Operaciones con terceros de 2026",
    period: "Año 2026",
    models: [{ code: "347", name: "Clientes y proveedores de más de 3.005,06 €", href: "/guias/modelo-347-operaciones-terceros" }],
    who: "Si con algún cliente o proveedor superaste 3.005,06 € (IVA incluido) en el año. Si llevas libros registro por el SII, no lo presentas.",
    tone: "amber",
  },
  quarter("1t-2027", "2027-04-20", "1.er trimestre de 2027", "indigo"),
  {
    id: "renta-2026",
    nominal: "2027-06-30",
    title: "Declaración de la Renta 2026",
    period: "Año 2026 (campaña de abril a junio)",
    models: [{ code: "100", name: "Renta (IRPF)", href: "/guias/renta-autonomos" }],
    who: "Todos los autónomos. La campaña suele empezar a principios de abril; si sale a pagar y la domicilias, el plazo termina unos días antes. Fechas exactas cuando Hacienda las publique.",
    approx: true,
    tone: "emerald",
  },
  quarter("2t-2027", "2027-07-20", "2.º trimestre de 2027", "rose"),
  quarter("3t-2027", "2027-10-20", "3.er trimestre de 2027", "amber"),
  {
    id: "renta-segundo-pago",
    nominal: "2027-11-05",
    title: "Segundo pago de la Renta (si la fraccionaste)",
    period: "Año 2026",
    models: [{ code: "100", name: "40 % restante de la Renta", href: "/guias/renta-autonomos" }],
    who: "Solo si al presentar la Renta elegiste pagarla en dos plazos (60 % en junio y 40 % en noviembre). Se carga solo en tu cuenta.",
    approx: true,
    tone: "sky",
  },
  {
    id: "cierre-2027",
    nominal: "2028-01-30",
    title: "Cierre del año 2027",
    period: "4.º trimestre de 2027 y resumen del año",
    models: [M303, M130, { code: "390", name: "Resumen anual del IVA", href: "/guias/modelo-390-resumen-anual-iva" }],
    who: "El 30 de enero de 2028 es domingo, así que el plazo termina el lunes 31.",
    tone: "violet",
  },
];

/** Último día real (si cae en fin de semana, el lunes). */
export const realDate = (d: TaxDeadline) => nextWorkingDay(d.nominal);

const DAYS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

/** «2027-02-01» → «lunes, 1 de febrero de 2027». */
export function longDate(iso: string, withYear = true) {
  const d = new Date(`${iso}T12:00:00Z`);
  return `${DAYS[d.getUTCDay()]}, ${d.getUTCDate()} de ${MONTHS[d.getUTCMonth()]}${withYear ? ` de ${d.getUTCFullYear()}` : ""}`;
}

export const monthShort = (iso: string) => MONTHS[Number(iso.slice(5, 7)) - 1].slice(0, 3).toUpperCase();

export const TAX_CALENDAR_FAQS: { q: string; a: string }[] = [
  {
    q: "¿Cuándo se presenta el modelo 303 del cuarto trimestre de 2026?",
    a: "Hasta el lunes 1 de febrero de 2027. El plazo normal termina el 30 de enero, pero en 2027 cae en sábado y pasa al siguiente día hábil. Si lo domicilias, el plazo termina unos días antes.",
  },
  {
    q: "¿Y el modelo 390 de 2026?",
    a: "También hasta el 1 de febrero de 2027, a la vez que el 303 del cuarto trimestre. Es el resumen anual de tus cuatro 303 y no se paga nada con él.",
  },
  {
    q: "¿Cuándo son los plazos trimestrales de 2027?",
    a: "Del 1 al 20 de abril (1.er trimestre), del 1 al 20 de julio (2.º) y del 1 al 20 de octubre (3.º). El del 4.º trimestre de 2027 termina el lunes 31 de enero de 2028.",
  },
  {
    q: "¿Qué pasa si se me pasa el plazo?",
    a: "Si lo presentas tú antes de que Hacienda te lo pida, solo pagas un recargo del 1 % más un 1 % por mes de retraso (y se reduce un 25 % si pagas a tiempo). Puedes calcularlo con nuestra calculadora de recargo.",
  },
  {
    q: "¿Cuándo es la Renta 2026?",
    a: "En la campaña de 2027, que normalmente va de principios de abril al 30 de junio. Hacienda publica las fechas exactas a principios de año.",
  },
];
