/**
 * Páginas «Modelo de factura para [profesión] en [ciudad]». Solo ciudades de
 * territorio común con IVA (Agencia Tributaria estatal y VERI*FACTU): en
 * Canarias, Ceuta, Melilla, Navarra y el País Vasco cambian el impuesto o la
 * Hacienda, y eso se explica en las páginas por comunidad.
 */
import { PROFESSIONS, type Profession } from "@/lib/invoice-professions";
import { REGIONS, type Region } from "@/lib/regions";

export type City = { slug: string; name: string; province: string; region: string };

export const CITIES: City[] = [
  { slug: "madrid", name: "Madrid", province: "Madrid", region: "madrid" },
  { slug: "barcelona", name: "Barcelona", province: "Barcelona", region: "cataluna" },
  { slug: "valencia", name: "Valencia", province: "Valencia", region: "comunidad-valenciana" },
  { slug: "sevilla", name: "Sevilla", province: "Sevilla", region: "andalucia" },
  { slug: "zaragoza", name: "Zaragoza", province: "Zaragoza", region: "aragon" },
  { slug: "malaga", name: "Málaga", province: "Málaga", region: "andalucia" },
  { slug: "murcia", name: "Murcia", province: "Murcia", region: "murcia" },
  { slug: "palma", name: "Palma", province: "Illes Balears", region: "baleares" },
  { slug: "alicante", name: "Alicante", province: "Alicante", region: "comunidad-valenciana" },
  { slug: "cordoba", name: "Córdoba", province: "Córdoba", region: "andalucia" },
  { slug: "valladolid", name: "Valladolid", province: "Valladolid", region: "castilla-y-leon" },
  { slug: "vigo", name: "Vigo", province: "Pontevedra", region: "galicia" },
  { slug: "gijon", name: "Gijón", province: "Asturias", region: "asturias" },
  { slug: "a-coruna", name: "A Coruña", province: "A Coruña", region: "galicia" },
  { slug: "granada", name: "Granada", province: "Granada", region: "andalucia" },
];

/** Profesiones de servicio local, las que más se buscan con el nombre de la ciudad. */
export const CITY_PROFESSION_SLUGS = [
  "fontaneros",
  "electricistas",
  "reformas",
  "pintores",
  "cerrajeros",
  "climatizacion",
  "limpieza",
  "peluqueros",
  "esteticistas",
  "fisioterapeutas",
  "psicologos",
  "abogados",
  "disenadores",
  "fotografos",
  "entrenadores-personales",
  "mudanzas",
] as const;

export const CITY_PROFESSIONS: Profession[] = CITY_PROFESSION_SLUGS.map((s) => {
  const p = PROFESSIONS.find((x) => x.slug === s);
  if (!p) throw new Error(`Profesión desconocida: ${s}`);
  return p;
});

export function city(slug: string): City | undefined {
  return CITIES.find((c) => c.slug === slug);
}

export function cityRegion(c: City): Region {
  const r = REGIONS.find((x) => x.slug === c.region);
  if (!r) throw new Error(`Comunidad desconocida: ${c.region}`);
  return r;
}

export function hasCityPages(professionSlug: string): boolean {
  return (CITY_PROFESSION_SLUGS as readonly string[]).includes(professionSlug);
}

export const cityPagePath = (professionSlug: string, citySlug: string) => `/modelo-factura/${professionSlug}/${citySlug}`;

/** Ciudades de una comunidad (para enlazarlas desde su página). */
export const citiesIn = (regionSlug: string) => CITIES.filter((c) => c.region === regionSlug);

/** Texto propio de cada combinación profesión + ciudad. */
export function cityFacts(p: Profession, c: City): { h: string; p: string }[] {
  const r = cityRegion(c);
  const vat = p.vat
    ? `En ${c.name} se aplica el IVA de la Agencia Tributaria estatal, igual que en el resto de la península y Baleares: para ${p.plural}, el ${p.vat} % en el caso habitual. No hay un IVA distinto por ciudad ni por comunidad.`
    : `En ${c.name}, como en el resto del territorio con IVA, la actividad habitual de ${p.plural} está exenta: la factura lleva 0 % e incluye la mención de la exención.`;
  const irpf = p.irpf
    ? `Cuando facturas a una empresa o a otro autónomo, aplicas una retención del ${p.irpf} % (7 % los primeros años si es actividad profesional). La retención es la misma en toda España; lo que cambia ${r.en} es la parte autonómica del IRPF que pagas en tu Renta, con sus tramos y deducciones propios.`
    : `Normalmente no aplicas retención de IRPF en tus facturas. El IRPF lo vas pagando con el modelo 130 cada trimestre (si estás en estimación directa) y lo regularizas en la Renta, donde la parte autonómica depende de ${r.name}.`;
  return [
    { h: `IVA para ${p.plural} en ${c.name}`, p: vat },
    { h: "Retención de IRPF", p: irpf },
    {
      h: `Dónde presentas los impuestos si trabajas en ${c.name}`,
      p: `Presentas el IVA (modelo 303), el pago fraccionado del IRPF (modelo 130) y la Renta en la Agencia Tributaria estatal, por internet. Si necesitas atención presencial, pides cita en una oficina de la Agencia Tributaria de la provincia de ${c.province}. El alta como autónomo y la cuota se gestionan con la Seguridad Social, igual en toda España.`,
    },
    {
      h: "VERI*FACTU",
      p: `${c.name} está en territorio común, así que te afecta la ley Antifraude y el sistema VERI*FACTU: tu programa de facturación tendrá que generar registros con huella y un código QR en cada factura. Masquedf ya los genera.`,
    },
  ];
}
