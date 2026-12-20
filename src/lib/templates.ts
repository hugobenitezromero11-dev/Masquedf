/**
 * Plantillas Excel gratuitas (public/plantillas, generadas con scripts/plantillas.py).
 * Atraen búsquedas tipo «plantilla excel autónomos» y se comparten en grupos.
 */

export const TEMPLATES_PATH = "/plantillas";

export type Template = {
  slug: string;
  file: string;
  name: string;
  emoji: string;
  color: string;
  h1: string;
  metaTitle: string;
  description: string;
  lead: string;
  /** Hojas del libro y qué hace cada una. */
  sheets: { name: string; what: string }[];
  steps: string[];
  body: { h: string; p: string[] }[];
  faqs: { q: string; a: string }[];
  /** Herramienta o página de Masquedf que hace lo mismo sin Excel. */
  online: { href: string; label: string };
};

export const TEMPLATES: Template[] = [
  {
    slug: "libro-ingresos-gastos-excel",
    file: "libro-ingresos-gastos-autonomo.xlsx",
    name: "Libro de ingresos y gastos",
    emoji: "📒",
    color: "from-indigo-600 to-violet-400",
    h1: "Plantilla Excel de ingresos y gastos para autónomos",
    metaTitle: "Plantilla Excel ingresos y gastos autónomos con modelo 303 y 130 (gratis)",
    description:
      "Descarga gratis la plantilla Excel para llevar los ingresos y gastos de tu negocio. Calcula sola el IVA del modelo 303 y el pago del 130 de cada trimestre.",
    lead: "Apunta facturas y gastos, y el Excel te dice cuánto pagar de IVA e IRPF cada trimestre.",
    sheets: [
      { name: "Ingresos", what: "Cada factura emitida: base, IVA, retención y total a cobrar. El trimestre sale solo de la fecha." },
      { name: "Gastos", what: "Cada factura o ticket de gasto, con su IVA y si es deducible." },
      { name: "Resumen", what: "Por trimestre: IVA a pagar (modelo 303), rendimiento y pago fraccionado del IRPF (modelo 130)." },
    ],
    steps: [
      "Descarga la plantilla y ábrela con Excel, Google Sheets, Numbers o LibreOffice.",
      "Apunta tus facturas en «Ingresos» y tus gastos en «Gastos» (las celdas amarillas).",
      "Mira el «Resumen» antes de cada plazo: tienes las cifras del 303 y del 130.",
    ],
    body: [
      {
        h: "Para qué sirve un libro de ingresos y gastos",
        p: [
          "Si estás en estimación directa, Hacienda te pide llevar un libro registro de ingresos y otro de gastos. Además, tenerlo al día es la forma más fácil de saber cuánto IVA e IRPF te tocará pagar y no llevarte sustos.",
          "Esta plantilla junta los dos libros y calcula sola los importes de los modelos trimestrales, para que solo tengas que copiarlos en la sede de la Agencia Tributaria o pasárselos a tu gestoría.",
        ],
      },
      {
        h: "Cómo calcula el 303 y el 130",
        p: [
          "El modelo 303 es el IVA que has cobrado en tus facturas menos el IVA deducible de tus gastos. El 130 es el 20 % de lo que has ganado en lo que va de año (ingresos menos gastos), menos las retenciones que te han hecho y lo que ya pagaste en trimestres anteriores.",
          "Si más del 70 % de tus ingresos llevan retención, normalmente no tienes que presentar el 130.",
        ],
      },
    ],
    faqs: [
      {
        q: "¿Sirve para Google Sheets?",
        a: "Sí. En Google Drive, sube el archivo y ábrelo con Google Sheets: las fórmulas funcionan igual.",
      },
      {
        q: "¿Vale como libro registro oficial?",
        a: "Recoge los datos que se piden en los libros de ingresos y de gastos de la estimación directa. Revísalo con tu gestoría si tienes un caso especial (bienes de inversión, actividades con módulos, etc.).",
      },
      {
        q: "¿Puedo apuntar más de 200 facturas?",
        a: "Sí: copia la última fila hacia abajo y las fórmulas se copian con ella.",
      },
    ],
    online: { href: "/funciones", label: "Haz que se rellene solo con Masquedf" },
  },
  {
    slug: "factura-excel",
    file: "plantilla-factura-autonomo.xlsx",
    name: "Plantilla de factura",
    emoji: "🧾",
    color: "from-emerald-600 to-teal-400",
    h1: "Plantilla de factura en Excel para autónomos",
    metaTitle: "Plantilla de factura Excel para autónomos con IVA e IRPF (gratis)",
    description:
      "Descarga gratis una plantilla de factura en Excel con IVA y retención de IRPF que se calculan solos. Lista para rellenar e imprimir en PDF.",
    lead: "Rellena tus datos y los del cliente, añade las líneas y el total se calcula solo.",
    sheets: [{ name: "Factura", what: "La factura lista para imprimir: emisor, cliente, hasta 10 líneas, IVA, retención y total." }],
    steps: [
      "Descarga la plantilla y rellena tus datos fiscales (una sola vez).",
      "Para cada factura: número correlativo, fecha, datos del cliente y líneas.",
      "Imprímela o guárdala en PDF y envíasela a tu cliente.",
    ],
    body: [
      {
        h: "Qué tiene que llevar una factura",
        p: [
          "Número y serie, fecha, tus datos (nombre, NIF y dirección), los del cliente, la descripción de lo que facturas, la base, el tipo y la cuota de IVA, la retención si corresponde y el total. La plantilla ya tiene todos esos huecos.",
          "La numeración tiene que ser correlativa: no puede haber saltos ni números repetidos. Si te equivocas en una factura ya enviada, no la borres: haz una factura rectificativa.",
        ],
      },
      {
        h: "Facturas en Excel y Verifactu",
        p: [
          "Cuando sea obligatorio Verifactu, las facturas que se hagan con programas de facturación tendrán que cumplir el reglamento. Si haces muchas facturas o quieres olvidarte del tema, te compensa un programa preparado. Lo explicamos en nuestra guía de Verifactu para autónomos.",
        ],
      },
    ],
    faqs: [
      {
        q: "¿Qué IVA pongo?",
        a: "El general es el 21 %. Algunos servicios van al 10 % o al 4 %, y otros están exentos (por ejemplo, algunos sanitarios y educativos). Mira el IVA de tu profesión en nuestras páginas de IVA por profesión.",
      },
      {
        q: "¿Cuándo pongo retención de IRPF?",
        a: "Si eres profesional (actividad del grupo de profesionales) y facturas a una empresa o a otro autónomo. Es el 15 %, o el 7 % el año en que empiezas y los dos siguientes. A particulares no se aplica.",
      },
    ],
    online: { href: "/herramientas-gratis/generador-facturas", label: "Haz la factura online y descárgala en PDF" },
  },
  {
    slug: "presupuesto-excel",
    file: "plantilla-presupuesto-autonomo.xlsx",
    name: "Plantilla de presupuesto",
    emoji: "📝",
    color: "from-amber-500 to-orange-400",
    h1: "Plantilla de presupuesto en Excel para autónomos",
    metaTitle: "Plantilla de presupuesto Excel para autónomos (gratis, con IVA)",
    description:
      "Descarga gratis una plantilla de presupuesto en Excel con IVA, retención, validez y firma de aceptación. Se calcula sola y se imprime en PDF.",
    lead: "Un presupuesto claro, con validez y firma de aceptación, listo en dos minutos.",
    sheets: [{ name: "Presupuesto", what: "Datos, líneas con cantidades y precios, IVA, retención, total, validez y firma del cliente." }],
    steps: [
      "Rellena tus datos y los del cliente.",
      "Añade los trabajos o productos con su cantidad y precio sin IVA.",
      "Envíalo en PDF y pide que te lo devuelvan firmado.",
    ],
    body: [
      {
        h: "Un buen presupuesto evita problemas",
        p: [
          "Deja claro qué incluye el trabajo, cuánto cuesta con y sin IVA y hasta cuándo es válido el precio. Con la firma de aceptación del cliente tienes un documento para reclamar si luego hay discusiones.",
          "El presupuesto no es una factura: cuando hagas el trabajo, emite la factura con su número correlativo.",
        ],
      },
    ],
    faqs: [
      {
        q: "¿Un presupuesto tiene que llevar IVA?",
        a: "No es obligatorio, pero conviene indicar si el precio lleva IVA o no, para que el cliente sepa cuánto pagará en total.",
      },
      {
        q: "¿Cuánto tiempo debe ser válido?",
        a: "Lo decides tú. Lo habitual es entre 15 y 30 días, sobre todo si los precios de los materiales cambian a menudo.",
      },
    ],
    online: { href: "/guias/como-hacer-un-presupuesto", label: "Guía: cómo hacer un presupuesto" },
  },
  {
    slug: "calculadora-margen-excel",
    file: "calculadora-margen-precio-venta.xlsx",
    name: "Margen y precio de venta",
    emoji: "🏷",
    color: "from-teal-600 to-emerald-400",
    h1: "Plantilla Excel para calcular el margen y el precio de venta",
    metaTitle: "Calcular margen de beneficio en Excel: plantilla gratis con fórmulas",
    description:
      "Plantilla Excel gratis para calcular el precio de venta según el margen que quieres y el margen real de tus productos. Con las fórmulas de margen y recargo.",
    lead: "Pon el coste y el margen que quieres: el Excel te da el precio. O al revés.",
    sheets: [
      { name: "Precio de venta", what: "Coste + margen deseado → precio de venta, ganancia, recargo y precio con IVA." },
      { name: "Mi margen", what: "Coste + precio actual → margen y recargo reales. Avisa en rojo si el margen baja del 15 %." },
    ],
    steps: [
      "Escribe tus productos o servicios con su coste sin IVA.",
      "En «Precio de venta», pon el margen que quieres; en «Mi margen», el precio al que ya vendes.",
      "Revisa los que salen en rojo: estás ganando poco con ellos.",
    ],
    body: [
      {
        h: "Las fórmulas que usa",
        p: [
          "Precio de venta = coste ÷ (1 − margen). Margen = (precio − coste) ÷ precio. Recargo = (precio − coste) ÷ coste.",
          "El error más común es sumar el porcentaje al coste: un producto que cuesta 60 € y se vende a 84 € (+40 %) solo tiene un margen del 28,6 %.",
        ],
      },
    ],
    faqs: [
      {
        q: "¿Cuál es la fórmula del margen en Excel?",
        a: "Con el coste en A2 y el precio en B2: =(B2-A2)/B2. Para el precio con un margen en C2: =A2/(1-C2).",
      },
      {
        q: "¿Qué diferencia hay entre margen y recargo?",
        a: "El margen se calcula sobre el precio de venta y el recargo sobre el coste. Un 50 % de recargo es un 33,3 % de margen.",
      },
    ],
    online: { href: "/herramientas-gratis/calculadora-margen-beneficio", label: "Calculadora de margen online" },
  },
  {
    slug: "control-horas-excel",
    file: "control-horas-proyectos.xlsx",
    name: "Control de horas por proyecto",
    emoji: "⏱",
    color: "from-sky-600 to-cyan-400",
    h1: "Plantilla Excel de control de horas por proyecto",
    metaTitle: "Plantilla Excel control de horas por proyecto y cliente (gratis)",
    description:
      "Descarga gratis una plantilla Excel para apuntar tus horas por proyecto, saber cuánto facturar y ver si te pasas de lo presupuestado.",
    lead: "Apunta tus horas cada día y descubre qué proyectos te salen rentables.",
    sheets: [
      { name: "Proyectos", what: "Cada proyecto con su precio por hora y horas previstas. Suma las horas, lo que hay que facturar y la desviación." },
      { name: "Horas", what: "Registro diario: fecha, proyecto (de una lista), tarea y horas." },
    ],
    steps: [
      "Crea tus proyectos con su precio por hora y las horas que presupuestaste.",
      "Cada día, apunta en «Horas» lo que has trabajado en cada proyecto.",
      "Revisa «Proyectos»: en rojo los que se han pasado de horas.",
    ],
    body: [
      {
        h: "Por qué medir tus horas",
        p: [
          "Si cobras por proyecto, medir las horas te dice si el precio fue bueno: un proyecto de 1.000 € que te lleva 50 horas son 20 € la hora. Si cobras por horas, es la base para facturar sin olvidarte de nada.",
        ],
      },
    ],
    faqs: [
      {
        q: "¿Puedo usarla con varios clientes?",
        a: "Sí: cada proyecto lleva su cliente y su precio por hora.",
      },
    ],
    online: { href: "/funciones", label: "Proyectos y horas en Masquedf, desde el móvil" },
  },
  {
    slug: "hucha-impuestos-excel",
    file: "hucha-impuestos-autonomo.xlsx",
    name: "Hucha de impuestos",
    emoji: "🐷",
    color: "from-rose-500 to-pink-400",
    h1: "Plantilla Excel: cuánto apartar para impuestos de cada cobro",
    metaTitle: "Cuánto apartar para impuestos como autónomo: plantilla Excel gratis",
    description:
      "Plantilla Excel gratis que te dice cuánto apartar de cada cobro para el IVA y el IRPF. Que el trimestre y la Renta no te pillen sin dinero.",
    lead: "Apunta cada cobro y te dice cuánto es de Hacienda y cuánto es tuyo de verdad.",
    sheets: [{ name: "Cobros", what: "Cada cobro con su IVA y retención; calcula lo que hay que apartar y el total ahorrado para Hacienda." }],
    steps: [
      "Elige el porcentaje a apartar para el IRPF (un 20 % es la referencia).",
      "Apunta cada cobro con su base, IVA y retención.",
      "Pasa a otra cuenta la cantidad de «Total a apartar».",
    ],
    body: [
      {
        h: "El truco para no sufrir cada trimestre",
        p: [
          "El IVA que cobras no es tuyo: lo pagarás en el 303. Y del IRPF, si no te retienen, pagarás un 20 % de lo que ganas en el 130. Apartarlo en el momento de cobrar es la forma más sencilla de tenerlo cuando toque.",
          "Si te aplican retención del 15 %, parte del IRPF ya está pagado: la plantilla solo te pide apartar la diferencia hasta el porcentaje que elijas.",
        ],
      },
    ],
    faqs: [
      {
        q: "¿Qué porcentaje aparto para el IRPF?",
        a: "Un 20 % de lo que ganas es la referencia del 130. Si ganas bastante, en la Renta puedes pagar algo más; nuestra calculadora de sueldo neto te da una idea de tu tipo real.",
      },
    ],
    online: { href: "/herramientas-gratis/calculadora-sueldo-neto-autonomo", label: "Calcula tu sueldo neto de autónomo" },
  },
];

export function template(slug: string): Template | undefined {
  return TEMPLATES.find((t) => t.slug === slug);
}

export const templateFileUrl = (t: Template) => `${TEMPLATES_PATH}/${t.file}`;
