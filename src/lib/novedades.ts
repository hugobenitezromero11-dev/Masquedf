/**
 * Novedades de Masquedf: las usan la barra de avisos de todas las páginas,
 * la página /novedades, la portada y el panel. La más reciente, primero.
 */
export type Novedad = { id: string; fecha: string; emoji: string; titulo: string; texto: string; href: string };

export const NOVEDADES: Novedad[] = [
  {
    id: "verifactu",
    fecha: "2026-12-18",
    emoji: "🛡️",
    titulo: "Preparado para VERI*FACTU",
    texto:
      "Cada factura con su registro y huella encadenada, el QR tributario y el envío a Hacienda, como pide el Reglamento de facturación (RD 1007/2023). Las facturas emitidas no se tocan: se corrigen con una rectificativa en un clic.",
    href: "/verifactu",
  },
  {
    id: "gastos-foto",
    fecha: "2026-12-18",
    emoji: "📷",
    titulo: "Gastos con una foto",
    texto: "Haz una foto al tique o sube el PDF de la factura de tu proveedor y la IA rellena el gasto: importe, fecha, IVA, categoría y proveedor. Tú solo revisas y guardas. La imagen no se guarda.",
    href: "/#herramientas",
  },
  {
    id: "diseno-factura",
    fecha: "2026-12-18",
    emoji: "🧾",
    titulo: "Facturas con un diseño más profesional",
    texto: "Tus datos y tu logo arriba, tabla con número y fechas, total bien visible, «Total factura» antes de la retención y pie con tus datos legales. En la web y en el PDF.",
    href: "/herramientas-gratis/generador-facturas",
  },
  {
    id: "presupuestos",
    fecha: "2026-12-17",
    emoji: "✍️",
    titulo: "Presupuestos que tu cliente acepta con un clic",
    texto: "Mándale un enlace con tu logo y el PDF. Lo acepta con un botón, te llega un email y el presupuesto se convierte solo en factura.",
    href: "/#herramientas",
  },
  {
    id: "gestoria",
    fecha: "2026-12-17",
    emoji: "📦",
    titulo: "Envíalo a la gestoría",
    texto: "Un ZIP con los PDF de tus facturas, un Excel de ingresos y gastos y el resumen del 303 y el 130 del trimestre. Lo descargas o se lo mandas por email a tu gestor.",
    href: "/#herramientas",
  },
  {
    id: "asistente-fiscal",
    fecha: "2026-12-17",
    emoji: "📊",
    titulo: "El asistente responde con tus datos",
    texto: "Pregúntale cuánto IVA te toca pagar este trimestre o quién te debe dinero, y te contesta con tus facturas y gastos. Información orientativa.",
    href: "/#herramientas",
  },
];

export const ULTIMA_NOVEDAD = NOVEDADES[0];
