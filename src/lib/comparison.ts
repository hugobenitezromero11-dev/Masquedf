/**
 * Página de comparativa con Holded y Quipu. Los precios de la competencia son
 * los de su plan mensual de entrada, SIN IVA y sin promociones. Cambian a menudo:
 * compruébalos en sus webs y actualiza `checked` cada vez que los revises.
 */

export const COMPARISON_PATH = "/alternativa-holded-quipu";

/** Fecha en que se revisaron los precios de la competencia (AAAA-MM-DD). */
export const COMPARISON_CHECKED = "2026-12-16";

export const VAT = 0.21;

export type Rival = {
  name: string;
  /** Precio mensual del plan de entrada, en céntimos y sin IVA. */
  monthlyExVatCents: number;
  trialDays: number;
  focus: string;
};

export const RIVALS: Rival[] = [
  {
    name: "Holded",
    monthlyExVatCents: 1500,
    trialDays: 14,
    focus: "Programa de gestión completo (ERP): facturación, contabilidad, inventario, CRM, proyectos y equipos.",
  },
  {
    name: "Quipu",
    monthlyExVatCents: 1700,
    trialDays: 15,
    focus: "Facturación y contabilidad para autónomos y pymes, con impuestos y gestoría online opcional.",
  },
];

/** Precio con IVA, redondeado al céntimo. */
export const withVat = (cents: number) => Math.round(cents * (1 + VAT));

export type ComparisonPageConfig = {
  path: string;
  /** Nombres de `RIVALS` que se comparan. */
  rivals: string[];
  title: string;
  description: string;
  crumb: string;
  h1: string;
  lead: string;
  contrast: string;
  pickThem: string[];
  faqs: { q: string; a: string }[];
};

const PICK_HOLDED = [
  "Necesitas un programa de gestión completo de empresa: varios almacenes, nóminas o recursos humanos.",
  "Tienes un equipo grande y cada persona necesita su propia cuenta con permisos a medida.",
  "Quieres contabilidad completa (libro diario, balances, cuentas anuales), por ejemplo, porque tienes una sociedad.",
  "Quieres conectar tu banco y conciliar los movimientos automáticamente.",
];

const PICK_QUIPU = [
  "Quieres contabilidad completa con conexión a tu banco y conciliación automática.",
  "Quieres presentar los impuestos desde el propio programa.",
  "Te interesa contratar también su servicio de gestoría online.",
  "Tienes una sociedad y necesitas sus cuentas anuales.",
];

export const COMPARISON_PAGES: Record<"both" | "holded" | "quipu", ComparisonPageConfig> = {
  both: {
    path: COMPARISON_PATH,
    rivals: ["Holded", "Quipu"],
    title: "Masquedf frente a Holded y Quipu: comparativa de precios (2026)",
    description:
      "¿Buscas una alternativa barata a Holded o Quipu? Masquedf cuesta 4,99 € al mes con IVA incluido. Comparamos precio, prueba gratis y qué incluye cada uno, y te decimos cuándo te conviene cada programa.",
    crumb: "Comparativa con Holded y Quipu",
    h1: "Masquedf frente a Holded y Quipu",
    lead: "Si estás buscando programa para hacer tus facturas y llevar tus cuentas de autónomo, compara antes de pagar.",
    contrast: "Holded y Quipu son programas más completos, pensados para la contabilidad entera, y su plan más barato cuesta varias veces más.",
    pickThem: [
      "Necesitas contabilidad completa (libro diario, balances, cuentas anuales), por ejemplo, porque tienes una sociedad.",
      "Quieres conectar tu banco y conciliar los movimientos automáticamente.",
      "Quieres presentar los impuestos directamente desde el programa o contratar su gestoría.",
      "Gestionas varios almacenes, nóminas, un equipo grande con cuentas propias o un volumen muy alto de facturas.",
    ],
    faqs: [],
  },
  holded: {
    path: "/alternativa-holded",
    rivals: ["Holded"],
    title: "Alternativa a Holded para autónomos: más barata y más sencilla (2026)",
    description:
      "¿Holded se te queda grande o caro? Masquedf es una alternativa a Holded para autónomos por 4,99 € al mes con IVA incluido: facturas preparadas para VERI*FACTU, gastos, impuestos y reclamación de impagos.",
    crumb: "Alternativa a Holded",
    h1: "La alternativa a Holded para autónomos",
    lead: "Holded es un programa de gestión muy completo, pensado para empresas con equipo, stock y contabilidad entera. Si eres autónomo y lo que necesitas es facturar y tener tus cuentas al día, puede que estés pagando por mucho que no usas.",
    contrast: "Tiene lo que un autónomo usa cada día, sin módulos que no necesitas.",
    pickThem: PICK_HOLDED,
    faqs: [
      {
        q: "¿Por qué buscar una alternativa a Holded siendo autónomo?",
        a: "Porque Holded está pensado como programa de gestión para empresas, con un precio a la altura. Masquedf también tiene proyectos con control de horas, un CRM sencillo, inventario y accesos con permisos para tu gestoría o empleados, pero pensado para autónomos y pequeños negocios, y por mucho menos.",
      },
      {
        q: "¿Puedo pasar mis clientes de Holded a Masquedf?",
        a: "Sí. Exporta tus clientes y facturas de Holded antes de darte de baja y guarda las facturas en PDF (tienes que conservarlas al menos 4 años). En Masquedf das de alta a tus clientes y sigues con tu numeración.",
      },
    ],
  },
  quipu: {
    path: "/alternativa-quipu",
    rivals: ["Quipu"],
    title: "Alternativa a Quipu para autónomos: más barata y con IVA incluido (2026)",
    description:
      "¿Buscas una alternativa a Quipu? Masquedf cuesta 4,99 € al mes con IVA incluido: facturas preparadas para VERI*FACTU, gastos con foto del tique, impuestos y reclamación de impagos. Compara precio y funciones.",
    crumb: "Alternativa a Quipu",
    h1: "La alternativa a Quipu para autónomos",
    lead: "Quipu es un buen programa de facturación y contabilidad, con conexión bancaria y gestoría opcional. Si tienes gestoría o presentas tú los impuestos y solo necesitas facturar y tener tus cuentas ordenadas, hay opciones más baratas.",
    contrast: "Es más sencillo y cuesta bastante menos.",
    pickThem: PICK_QUIPU,
    faqs: [
      {
        q: "¿Qué diferencia hay entre Quipu y Masquedf?",
        a: "Quipu incluye contabilidad completa, conexión con el banco y la opción de contratar su gestoría. Masquedf se centra en lo que un autónomo hace cada día: facturar, registrar gastos con una foto, reclamar impagos y tener los impuestos calculados para tu gestoría, por mucho menos dinero.",
      },
      {
        q: "¿Puedo pasar mis datos de Quipu a Masquedf?",
        a: "Sí. Exporta tus clientes y facturas de Quipu antes de darte de baja y guarda las facturas en PDF (tienes que conservarlas al menos 4 años). En Masquedf das de alta a tus clientes y sigues con tu numeración.",
      },
    ],
  },
};
