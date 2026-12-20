/**
 * Novedades de Masquedf: las usan la barra de avisos de todas las páginas,
 * la página /novedades, la portada y el panel. La más reciente, primero.
 */
export type Novedad = { id: string; fecha: string; emoji: string; titulo: string; texto: string; href: string };

export const NOVEDADES: Novedad[] = [
  {
    id: "equipo-y-permisos",
    fecha: "2026-12-20",
    emoji: "👥",
    titulo: "Equipo y permisos: acceso para tu gestoría y empleados",
    texto:
      "Crea un enlace privado para tu gestoría (solo lectura, con el ZIP del trimestre) o para cada empleado (apunta horas, contactos y stock sin ver tus números). Lo quitas con un clic.",
    href: "/funciones/equipo-y-permisos",
  },
  {
    id: "proyectos-y-horas",
    fecha: "2026-12-20",
    emoji: "⏱️",
    titulo: "Proyectos y control de horas",
    texto:
      "Apunta las horas de cada proyecto y factúralas con un clic: la factura sale con una línea por día y las horas quedan marcadas para no cobrarlas dos veces.",
    href: "/funciones/proyectos-y-horas",
  },
  {
    id: "crm-clientes",
    fecha: "2026-12-20",
    emoji: "🤝",
    titulo: "CRM sencillo para tus clientes",
    texto:
      "Un tablero con tus posibles clientes por etapas, avisos el día que toca hacer seguimiento y el presupuesto a un clic desde cada tarjeta.",
    href: "/funciones/crm-clientes",
  },
  {
    id: "inventario",
    fecha: "2026-12-20",
    emoji: "📦",
    titulo: "Inventario que se descuenta al facturar",
    texto:
      "Tus productos con su stock: cada factura descuenta lo vendido, registras las entradas en un clic y te avisa cuando toca reponer.",
    href: "/funciones/inventario",
  },
  {
    id: "reclamar-impagos",
    fecha: "2026-12-19",
    emoji: "🔔",
    titulo: "Reclama tus facturas impagadas",
    texto:
      "Si una factura vence sin cobrar, Masquedf le envía a tu cliente tres avisos por email, cada vez más firmes, con el enlace para pagar. Y si no paga, te prepara la carta de reclamación en PDF.",
    href: "/funciones/reclamar-impagos",
  },
  {
    id: "facturas-recurrentes",
    fecha: "2026-12-18",
    emoji: "🔁",
    titulo: "Facturas recurrentes que se emiten solas",
    texto:
      "Para las cuotas fijas: la configuras una vez y se emite sola cada mes, trimestre o año, con número nuevo. Si quieres, se la enviamos a tu cliente con el enlace para pagarla, y a ti te avisamos de cada una.",
    href: "/funciones/facturas-recurrentes",
  },
  {
    id: "enlace-pago",
    fecha: "2026-12-18",
    emoji: "💳",
    titulo: "Enlace de pago en tus facturas",
    texto:
      "Comparte la factura con un enlace: tu cliente la abre en el móvil, la descarga en PDF y la paga con un botón o por transferencia, con el IBAN listo para copiar. El dinero va directo a tu cuenta.",
    href: "/funciones/enlace-de-pago",
  },
  {
    id: "hucha-impuestos",
    fecha: "2026-12-18",
    emoji: "🐷",
    titulo: "Hucha de impuestos",
    texto:
      "En tu panel ves cuánto apartar este trimestre para el IVA (303) y el IRPF (130), con el plazo para presentarlo y cuánto separar de cada 100 € que cobras. Sin sustos con Hacienda.",
    href: "/funciones/hucha-de-impuestos",
  },
  {
    id: "luz-gas",
    fecha: "2026-12-18",
    emoji: "⚡",
    titulo: "Revisa gratis tu factura de luz y gas",
    texto:
      "Adjunta tu factura y obtén una asesoría gratuita sin compromiso con AISA Connect, empresa colaboradora. Masquedf no ve tu factura.",
    href: "/#ahorra-luz",
  },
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
