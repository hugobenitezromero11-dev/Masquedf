/**
 * Páginas de funciones (/funciones/[slug]): una por cada función nueva, con capturas reales,
 * pasos y preguntas frecuentes. Las usan la página, el sitemap y /novedades.
 */
export const FEATURES_PATH = "/funciones";

export type FeatureShot = { src: string; alt: string; width: number; height: number };

export type FeaturePage = {
  slug: string;
  emoji: string;
  /** Etiqueta corta (tarjetas, migas de pan). */
  name: string;
  /** Una frase para las tarjetas de la portada. */
  teaser: string;
  /** H1 de la página. */
  h1: string;
  title: string;
  description: string;
  intro: string;
  points: { t: string; d: string }[];
  steps: string[];
  shots: FeatureShot[];
  faqs: { q: string; a: string }[];
  /** Fecha en que se publicó (AAAA-MM-DD). */
  published: string;
};

export const FEATURE_PAGES: FeaturePage[] = [
  {
    slug: "reclamar-impagos",
    emoji: "🔔",
    name: "Reclamar impagos",
    teaser: "Si una factura vence sin cobrar, Masquedf avisa a tu cliente por ti. Sin llamadas incómodas.",
    h1: "Reclama las facturas impagadas sin perseguir a nadie",
    title: "Reclamar una factura impagada: avisos automáticos y carta de reclamación",
    description:
      "Cuando una factura vence sin cobrar, Masquedf le envía a tu cliente tres avisos por email (amable, segundo aviso y último aviso) con el enlace para pagar, y te prepara la carta de reclamación en PDF.",
    intro:
      "Perseguir a un cliente que no paga es incómodo y quita tiempo. Activa los avisos en la factura vencida y Masquedf le escribe por ti, en un tono cada vez más firme, con la factura y el enlace para pagar. Si aun así no paga, descarga la carta de reclamación lista para firmar.",
    points: [
      { t: "Tres avisos, cada vez más firmes", d: "Un recordatorio amable al día siguiente del vencimiento, un segundo aviso a la semana y un último aviso a los 15 días. Siempre con la factura y el botón para pagar." },
      { t: "En tu nombre, a tu email", d: "El email sale con tu nombre y, si tu cliente responde, la respuesta te llega a ti. Tú decides cuándo pausar o quitar los avisos." },
      { t: "Se paran solos al cobrar", d: "En cuanto marcas la factura como pagada o anulada, no se envía ningún aviso más. Y en tu lista de facturas ves de un vistazo cuánto te deben." },
      { t: "Carta de reclamación en PDF", d: "Un requerimiento formal de pago con 10 días de plazo. Si tu cliente es una empresa o un autónomo, incluye los intereses de demora y los 40 € por costes de cobro de la Ley 3/2004." },
    ],
    steps: [
      "Pon fecha de vencimiento y el email de tu cliente al hacer la factura.",
      "Si vence sin cobrar, ábrela y pulsa «Activar avisos» (o «Reclamar ahora» para mandar el primero ya).",
      "Cuando te pague, márcala como pagada. Si no paga, descarga la carta de reclamación.",
    ],
    shots: [
      { src: "/img/funciones/reclamar-avisos.webp", alt: "Panel «Reclamar el pago» con los tres avisos, la fecha del próximo y la carta de reclamación", width: 760, height: 368 },
      { src: "/img/funciones/reclamar-lista.webp", alt: "Lista «Te deben» con las facturas vencidas sin cobrar y los avisos enviados", width: 760, height: 222 },
    ],
    faqs: [
      { q: "¿Cómo reclamo una factura impagada?", a: "Lo habitual es empezar por un recordatorio amable, seguir con avisos más firmes y, si no paga, enviar un requerimiento formal de pago por escrito (mejor por burofax, para que quede constancia). Masquedf hace los avisos por ti y te prepara el requerimiento." },
      { q: "¿Puedo cobrar intereses por retraso?", a: "Si tu cliente es una empresa o un autónomo, la Ley 3/2004 de morosidad te permite reclamar intereses de demora y 40 € por costes de cobro desde el día siguiente al vencimiento. A un particular no se le aplica esa ley." },
      { q: "¿Qué ve mi cliente?", a: "Un email con tu nombre, el número e importe de la factura, los días que lleva vencida y un botón para verla y pagarla. Si responde, te escribe a ti." },
      { q: "¿Y si al final no paga?", a: "Con la carta de reclamación y los avisos enviados tienes un buen punto de partida. Después está el proceso monitorio: se pide en el juzgado con un formulario y para presentarlo no hace falta abogado ni procurador. Si la cantidad es grande o tu cliente se opone, consulta con tu gestoría o un abogado." },
    ],
    published: "2026-12-19",
  },
  {
    slug: "facturas-recurrentes",
    emoji: "🔁",
    name: "Facturas recurrentes",
    teaser: "Configúrala una vez y se emite sola cada mes, trimestre o año. Y se la enviamos a tu cliente.",
    h1: "Facturas recurrentes que se emiten solas",
    title: "Facturas recurrentes para autónomos: se emiten y se envían solas",
    description:
      "Configura una vez la factura de una cuota fija y Masquedf la emite sola cada mes, trimestre o año, con número nuevo, y se la envía a tu cliente con el enlace para pagarla.",
    intro:
      "Si cobras una cuota fija (mantenimiento, alquiler, clases, una iguala…), deja de copiar la misma factura cada mes. La configuras una vez y Masquedf la emite sola en su fecha, con un número nuevo y los mismos conceptos e importes.",
    points: [
      { t: "Cada mes, trimestre o año", d: "Eliges cada cuánto y la fecha de la próxima. Si la pones el día 31, en los meses más cortos se emite el último día." },
      { t: "Numeración correlativa", d: "Cada factura recibe el siguiente número de tu serie, como si la hicieras a mano, y queda registrada para VERI*FACTU." },
      { t: "Se la enviamos a tu cliente", d: "Si quieres, le llega un email con el enlace para ver la factura, descargar el PDF y pagarla. Las respuestas te llegan a ti." },
      { t: "Tú siempre estás al tanto", d: "Te avisamos por email de cada factura emitida. Puedes pausarla, reanudarla o dejar de repetirla cuando quieras." },
    ],
    steps: [
      "Abre una factura que ya hayas emitido a ese cliente.",
      "En «Repetir esta factura», elige cada cuánto y la fecha de la próxima.",
      "Marca si quieres que se la enviemos por email y pulsa «Repetir automáticamente».",
    ],
    shots: [
      { src: "/img/funciones/recurrente-configurar.webp", alt: "Formulario «Repetir esta factura» con la frecuencia, la próxima fecha y el envío por email", width: 760, height: 822 },
      { src: "/img/funciones/recurrentes-lista.webp", alt: "Lista de facturas recurrentes con la próxima fecha y las veces que se ha emitido", width: 760, height: 692 },
    ],
    faqs: [
      { q: "¿Qué es una factura recurrente?", a: "Es una factura que se repite con los mismos conceptos e importes cada cierto tiempo, por ejemplo la cuota mensual de un servicio. Cada una es una factura nueva, con su propio número y fecha." },
      { q: "¿Puedo cambiar el importe más adelante?", a: "Las facturas se repiten tal y como es la original. Si cambia el precio, deja de repetir la anterior, emite una nueva con el importe correcto y configúrala para que se repita." },
      { q: "¿Qué pasa si una factura no se puede emitir?", a: "Si falta algún dato obligatorio, no se emite y lo verás en la lista con el motivo. En cuanto lo corrijas, se emitirá en el siguiente intento." },
      { q: "¿Es legal emitir facturas automáticamente?", a: "Sí. Cada factura se emite con su número correlativo, su fecha y todos los datos obligatorios, igual que si la hicieras a mano, y queda registrada para VERI*FACTU." },
    ],
    published: "2026-12-18",
  },
  {
    slug: "enlace-de-pago",
    emoji: "💳",
    name: "Enlace de pago",
    teaser: "Tu cliente abre la factura en el móvil y paga con un botón. El dinero va directo a tu cuenta.",
    h1: "Cobra tus facturas con un enlace de pago",
    title: "Enlace de pago en tus facturas: tu cliente paga con un botón",
    description:
      "Comparte tu factura con un enlace: tu cliente la ve en el móvil, descarga el PDF y paga con un botón (PayPal, Stripe, Revolut…) o por transferencia. El dinero va directo a tu cuenta.",
    intro:
      "Mándale a tu cliente un enlace por WhatsApp o email. Abre la factura en el móvil, la descarga en PDF y la paga con un botón o por transferencia, con el IBAN y el concepto listos para copiar. Cobras antes y sin perseguir a nadie.",
    points: [
      { t: "Un botón para pagar", d: "Añade en tus datos tu enlace de pago (PayPal.me, un enlace de Stripe, Revolut, SumUp…). Con PayPal.me ponemos el importe de cada factura solo." },
      { t: "O por transferencia", d: "Tu IBAN, el beneficiario, el concepto y el importe, cada uno con su botón de copiar. Sin errores al escribir el número de cuenta." },
      { t: "El dinero va directo a ti", d: "Masquedf no cobra ni retiene nada: el pago va de tu cliente a tu cuenta. Cuando lo recibas, marca la factura como pagada." },
      { t: "Compártelo como quieras", d: "Copia el enlace o envíalo por WhatsApp o email en un clic. Puedes desactivarlo cuando quieras y no aparece en Google." },
    ],
    steps: [
      "Al hacer una factura, en «Tu marca y diseño» añade tu IBAN y, si quieres, tu enlace de pago. Se recuerdan para las siguientes.",
      "Abre la factura emitida y, en «Cobra antes con un enlace de pago», pulsa «Crear enlace».",
      "Envíaselo a tu cliente por WhatsApp o email. Él la abre y paga.",
    ],
    shots: [
      { src: "/img/funciones/pago-cliente.webp", alt: "Factura abierta en el móvil del cliente con el botón «Pagar ahora» y los datos para la transferencia", width: 760, height: 1157 },
      { src: "/img/funciones/pago-enlace.webp", alt: "Enlace de la factura con los botones de copiar, WhatsApp y email", width: 760, height: 493 },
    ],
    faqs: [
      { q: "¿Masquedf cobra comisión por los pagos?", a: "No. Masquedf no gestiona el dinero: el botón lleva a tu propio enlace de pago (PayPal, Stripe, Revolut…) y la transferencia va a tu IBAN. Solo pagas lo que te cobre tu proveedor de pagos, si lo hace." },
      { q: "¿Mi cliente necesita registrarse?", a: "No. Abre el enlace en el navegador, ve la factura y puede descargarla en PDF o pagarla sin crear ninguna cuenta." },
      { q: "¿Cualquiera puede ver mi factura?", a: "Solo quien tenga el enlace, que es largo y aleatorio. No aparece en buscadores y puedes desactivarlo en cualquier momento." },
      { q: "¿Se marca sola como pagada?", a: "No, porque el pago no pasa por Masquedf. Cuando veas el dinero en tu cuenta, márcala como pagada en un clic." },
    ],
    published: "2026-12-18",
  },
  {
    slug: "hucha-de-impuestos",
    emoji: "🐷",
    name: "Hucha de impuestos",
    teaser: "Sabes cuánto apartar para el IVA y el IRPF de este trimestre. Sin sustos con Hacienda.",
    h1: "Cuánto apartar para impuestos siendo autónomo",
    title: "Hucha de impuestos: cuánto apartar para el IVA y el IRPF siendo autónomo",
    description:
      "La hucha de impuestos de Masquedf te dice cuánto apartar este trimestre para el IVA (modelo 303) y el IRPF (modelo 130), según lo que llevas facturado y gastado. Sin sustos con Hacienda.",
    intro:
      "Lo que cobras no es todo tuyo: una parte es el IVA de tus clientes y otra, el adelanto del IRPF. La hucha de impuestos calcula con tus facturas y gastos cuánto te tocará pagar este trimestre, para que lo guardes aparte desde el primer día.",
    points: [
      { t: "IVA e IRPF del trimestre", d: "Lo que te saldría en el modelo 303 (IVA, o IGIC en Canarias) y en el 130 (pago fraccionado del IRPF), con tus datos reales." },
      { t: "Cuánto apartar de cada cobro", d: "Te dice cuánto separar de cada 100 € que cobras, para que no tengas que hacer cuentas." },
      { t: "Con el plazo a la vista", d: "Ves hasta cuándo tienes para presentarlo y, mientras siga abierto, también lo del trimestre anterior." },
      { t: "Para llevárselo a tu gestoría", d: "Desde ahí envías a tu gestoría las facturas, el Excel y el resumen del 303 y el 130 en un clic." },
    ],
    steps: [
      "Emite tus facturas y apunta tus gastos en Masquedf (puedes hacer una foto al tique).",
      "Mira la hucha en tu panel: se actualiza con cada factura y cada gasto.",
      "Aparta esa cantidad en otra cuenta y preséntalo a tiempo.",
    ],
    shots: [{ src: "/img/funciones/hucha.webp", alt: "Hucha de impuestos con el total a apartar, el IVA del modelo 303, el IRPF del modelo 130 y cuánto apartar de cada 100 €", width: 760, height: 993 }],
    faqs: [
      { q: "¿Cuánto debe apartar un autónomo para impuestos?", a: "Depende de tus ingresos, tus gastos y tu IVA. Como orientación, el IVA que cobras (normalmente el 21 %) no es tuyo, menos el IVA de tus gastos, y en estimación directa adelantas el 20 % de tu beneficio en el modelo 130. La hucha lo calcula con tus números." },
      { q: "¿Incluye la cuota de autónomos?", a: "No: la hucha calcula los impuestos trimestrales (IVA e IRPF). La cuota de autónomos se paga cada mes a la Seguridad Social; puedes calcularla con nuestra calculadora gratis." },
      { q: "¿Es exacto?", a: "Es un cálculo orientativo con las facturas y gastos que tienes en Masquedf. Confírmalo con tu gestoría antes de presentar los modelos, sobre todo si tienes retenciones o gastos que no has apuntado." },
      { q: "¿Y si tengo retenciones en mis facturas?", a: "Las retenciones de IRPF que te practican tus clientes se descuentan del modelo 130, así que la hucha las tiene en cuenta." },
    ],
    published: "2026-12-18",
  },
];

export const featurePage = (slug: string) => FEATURE_PAGES.find((f) => f.slug === slug);

/** Vídeo de las novedades (/novedades y /funciones). */
export const NOVEDADES_VIDEO = {
  src: "/video/masquedf-novedades.mp4",
  poster: "/video/masquedf-novedades-poster.jpg",
  posterWeb: "/video/masquedf-novedades-poster.webp",
  seconds: 61,
  uploadDate: "2026-12-18",
};

/** Funciones que ya tenía Masquedf, con la página donde se explican. */
export const CORE_FEATURES: { emoji: string; name: string; text: string; href: string }[] = [
  { emoji: "🧾", name: "Facturas con tu logo", text: "Tres diseños, IVA y retención de IRPF calculados, numeración automática y PDF.", href: "/herramientas-gratis/generador-facturas" },
  { emoji: "🛡️", name: "VERI*FACTU", text: "Registro con huella encadenada, QR tributario, envío a Hacienda y rectificativas en un clic.", href: "/verifactu" },
  { emoji: "✍️", name: "Presupuestos con un clic", text: "Tu cliente lo acepta desde un enlace y se convierte solo en factura.", href: "/novedades#presupuestos" },
  { emoji: "📷", name: "Gastos con una foto", text: "Haz una foto al tique y la IA rellena importe, IVA, fecha y categoría.", href: "/novedades#gastos-foto" },
  { emoji: "📦", name: "Envío a tu gestoría", text: "Facturas en PDF, Excel y resumen del 303 y el 130 del trimestre en un ZIP.", href: "/gestorias" },
  { emoji: "✨", name: "Asistente con IA", text: "Redacta, traduce, resume y responde con tus facturas y gastos.", href: "/novedades#asistente-fiscal" },
  { emoji: "🧮", name: "Calculadoras fiscales", text: "IVA, IRPF, modelos 303 y 130, cuota de autónomos y sueldo neto.", href: "/herramientas-gratis" },
  { emoji: "🎬", name: "Todo en 1 minuto", text: "Mira en vídeo todo lo que hace Masquedf.", href: "/masquedf-en-1-minuto" },
];

/** Función nueva que se recomienda al final de cada guía (por slug de la guía). */
export const GUIDE_FEATURE: Record<string, string> = {
  "modelo-303-paso-a-paso": "hucha-de-impuestos",
  "renta-autonomos": "hucha-de-impuestos",
  "gastos-deducibles-autonomos": "hucha-de-impuestos",
  "retencion-irpf-facturas": "hucha-de-impuestos",
  "igic-autonomos-canarias": "hucha-de-impuestos",
  "darse-de-alta-autonomo": "hucha-de-impuestos",
  "tarifa-plana-autonomos": "hucha-de-impuestos",
  "como-hacer-un-presupuesto": "enlace-de-pago",
  "facturar-clientes-extranjeros": "enlace-de-pago",
  "facturar-sin-ser-autonomo": "enlace-de-pago",
  "factura-rectificativa": "facturas-recurrentes",
  "verifactu-autonomos": "facturas-recurrentes",
  "modelo-130-paso-a-paso": "hucha-de-impuestos",
  "modelo-390-resumen-anual-iva": "hucha-de-impuestos",
  "que-enviar-a-la-gestoria": "hucha-de-impuestos",
  "programa-facturacion-autonomos": "facturas-recurrentes",
  "primera-factura-autonomo": "enlace-de-pago",
  "factura-simplificada": "enlace-de-pago",
};
