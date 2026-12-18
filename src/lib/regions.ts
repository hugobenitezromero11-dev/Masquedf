/**
 * Páginas «Autónomos en [comunidad]»: lo que cambia según dónde tengas tu
 * actividad (impuesto indirecto, Hacienda estatal o foral y sistema de
 * facturación). Lo común (cuota de autónomos, modelos…) se enlaza.
 */

export type Region = {
  slug: string;
  name: string;
  /** «en Andalucía», «en la Comunidad de Madrid», «en las Islas Baleares»… */
  en: string;
  provinces: string[];
  tax: "IVA" | "IGIC" | "IPSI";
  /** Hacienda foral: País Vasco (diputaciones) o Navarra. */
  foral?: "pv" | "navarra";
};

export const REGIONS_PATH = "/autonomos";

export const REGIONS: Region[] = [
  { slug: "andalucia", name: "Andalucía", en: "en Andalucía", provinces: ["Almería", "Cádiz", "Córdoba", "Granada", "Huelva", "Jaén", "Málaga", "Sevilla"], tax: "IVA" },
  { slug: "aragon", name: "Aragón", en: "en Aragón", provinces: ["Huesca", "Teruel", "Zaragoza"], tax: "IVA" },
  { slug: "asturias", name: "Asturias", en: "en Asturias", provinces: ["Asturias (Oviedo, Gijón, Avilés)"], tax: "IVA" },
  { slug: "baleares", name: "Islas Baleares", en: "en las Islas Baleares", provinces: ["Mallorca", "Menorca", "Ibiza", "Formentera"], tax: "IVA" },
  { slug: "canarias", name: "Canarias", en: "en Canarias", provinces: ["Las Palmas", "Santa Cruz de Tenerife"], tax: "IGIC" },
  { slug: "cantabria", name: "Cantabria", en: "en Cantabria", provinces: ["Cantabria (Santander, Torrelavega)"], tax: "IVA" },
  { slug: "castilla-la-mancha", name: "Castilla-La Mancha", en: "en Castilla-La Mancha", provinces: ["Albacete", "Ciudad Real", "Cuenca", "Guadalajara", "Toledo"], tax: "IVA" },
  { slug: "castilla-y-leon", name: "Castilla y León", en: "en Castilla y León", provinces: ["Ávila", "Burgos", "León", "Palencia", "Salamanca", "Segovia", "Soria", "Valladolid", "Zamora"], tax: "IVA" },
  { slug: "cataluna", name: "Cataluña", en: "en Cataluña", provinces: ["Barcelona", "Girona", "Lleida", "Tarragona"], tax: "IVA" },
  { slug: "comunidad-valenciana", name: "Comunidad Valenciana", en: "en la Comunidad Valenciana", provinces: ["Alicante", "Castellón", "Valencia"], tax: "IVA" },
  { slug: "extremadura", name: "Extremadura", en: "en Extremadura", provinces: ["Badajoz", "Cáceres"], tax: "IVA" },
  { slug: "galicia", name: "Galicia", en: "en Galicia", provinces: ["A Coruña", "Lugo", "Ourense", "Pontevedra"], tax: "IVA" },
  { slug: "la-rioja", name: "La Rioja", en: "en La Rioja", provinces: ["La Rioja (Logroño)"], tax: "IVA" },
  { slug: "madrid", name: "Comunidad de Madrid", en: "en la Comunidad de Madrid", provinces: ["Madrid"], tax: "IVA" },
  { slug: "murcia", name: "Región de Murcia", en: "en la Región de Murcia", provinces: ["Murcia (Murcia, Cartagena, Lorca)"], tax: "IVA" },
  { slug: "navarra", name: "Navarra", en: "en Navarra", provinces: ["Navarra (Pamplona)"], tax: "IVA", foral: "navarra" },
  { slug: "pais-vasco", name: "País Vasco", en: "en el País Vasco", provinces: ["Álava", "Bizkaia", "Gipuzkoa"], tax: "IVA", foral: "pv" },
  { slug: "ceuta", name: "Ceuta", en: "en Ceuta", provinces: ["Ceuta"], tax: "IPSI" },
  { slug: "melilla", name: "Melilla", en: "en Melilla", provinces: ["Melilla"], tax: "IPSI" },
];

export function region(slug: string): Region | undefined {
  return REGIONS.find((r) => r.slug === slug);
}

/** Bloques de contenido propios de cada comunidad (texto revisado). */
export function regionFacts(r: Region): { h: string; p: string }[] {
  const tax =
    r.tax === "IGIC"
      ? "En Canarias no se aplica el IVA, sino el IGIC (Impuesto General Indirecto Canario): un 7 % el tipo general, un 3 % el reducido y un 0 % el tipo cero. Lo declaras en la Agencia Tributaria Canaria, con sus propios modelos (por ejemplo, el 420 trimestral en vez del 303)."
      : r.tax === "IPSI"
        ? `${r.name} no aplica el IVA en su territorio, sino el IPSI (Impuesto sobre la Producción, los Servicios y la Importación), con tipos propios fijados por la ciudad. Consulta los tipos vigentes en su administración tributaria.`
        : "Facturas con IVA: un 21 % el tipo general, un 10 % el reducido (por ejemplo, reformas de vivienda u hostelería) y un 4 % el superreducido. Algunas actividades, como la sanitaria o la enseñanza reglada, están exentas.";
  const hacienda =
    r.foral === "pv"
      ? "En el País Vasco los impuestos no se pagan en la Agencia Tributaria estatal, sino en la Hacienda Foral de tu territorio: Álava, Bizkaia o Gipuzkoa. Tienen su propia normativa del IRPF y sus propios modelos y plazos."
      : r.foral === "navarra"
        ? "En Navarra los impuestos se gestionan en la Hacienda Foral de Navarra, con su propia normativa del IRPF y sus propios modelos y plazos."
        : r.tax === "IGIC"
          ? "El IRPF (modelo 130, Renta) lo presentas en la Agencia Tributaria estatal, como en la península. El IGIC, en la Agencia Tributaria Canaria."
          : "Presentas tus impuestos en la Agencia Tributaria estatal: el IVA trimestral (modelo 303), el pago fraccionado del IRPF (modelo 130) y la Renta. La parte autonómica del IRPF tiene tipos y deducciones propios de tu comunidad.";
  const facturacion =
    r.foral === "pv"
      ? "En el País Vasco no se aplica VERI*FACTU: cada territorio tiene su sistema TicketBAI (y Bizkaia, además, Batuz). Si trabajas aquí, tu programa de facturación tiene que cumplir con TicketBAI. Masquedf genera facturas para VERI*FACTU, así que no es la herramienta adecuada para facturar desde el País Vasco."
      : r.foral === "navarra"
        ? "VERI*FACTU es el sistema de la Agencia Tributaria estatal. Navarra tiene su propia Hacienda Foral y su propio calendario y requisitos para los programas de facturación: consulta la web de Hacienda Foral de Navarra antes de elegir programa."
        : "Te afecta la ley Antifraude y el sistema VERI*FACTU de la Agencia Tributaria: tu programa de facturación tiene que generar registros con huella y el código QR en cada factura. Masquedf ya los genera.";
  return [
    { h: `Qué impuesto cobras en tus facturas ${r.en}`, p: tax },
    { h: "Dónde presentas los impuestos", p: hacienda },
    { h: "Programa de facturación: VERI*FACTU o TicketBAI", p: facturacion },
    {
      h: "Cuota de autónomos",
      p: `La cuota de autónomos es la misma en toda España, también ${r.en}: depende de tus rendimientos netos y se paga a la Seguridad Social. Los nuevos autónomos pueden pedir la tarifa plana de 80 € al mes. Algunas comunidades y ayuntamientos ofrecen ayudas propias para el alta: consulta las vigentes en la web de tu comunidad.`,
    },
  ];
}
