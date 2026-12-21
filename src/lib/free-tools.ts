/**
 * Herramientas gratuitas y públicas (sin registro). Atraen visitas desde Google
 * y redes: cada una tiene su página con texto explicativo, preguntas frecuentes
 * y datos estructurados. Solo datos: los componentes están en
 * src/components/free-tools/tool-widget.tsx.
 */

import { SUELDO_PATH, sueldoCase, sueldoSlug } from "./sueldo-pages";
import { CUOTA_RATE, TRAMOS } from "./tools/autonomos";
import { facturaQueda } from "./tools/factura-queda";
import { autonomoVsAsalariado } from "./tools/vs-asalariado";

const vs = (bruto: number) => autonomoVsAsalariado({ brutoAnual: bruto * 100, gastosPct: 10, meses: 11, cuotaMensual: null });

const queda1000 = (mensual: number) => facturaQueda({ base: 100000, vat: 21, retencion: 15, mensual: mensual * 100, gastosPct: 10, cuotaMensual: null });

const eur2 = (euros: number) => `${new Intl.NumberFormat("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: "always" }).format(euros)} €`;
const cuotaTramo = (base: number) => Math.round(base * CUOTA_RATE) / 100;
const eur0 = (cents: number) => `${new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0, useGrouping: "always" }).format(Math.round(cents / 100))} €`;

export type FreeToolSlug =
  | "generador-facturas"
  | "calculadora-iva"
  | "calculadora-factura-irpf"
  | "calculadora-precio-hora-autonomo"
  | "calculadora-margen-beneficio"
  | "calculadora-porcentajes"
  | "calculadora-prestamo"
  | "calculadora-interes-compuesto"
  | "calculadora-vencimiento-facturas"
  | "calculadora-intereses-demora"
  | "calculadora-recargo-fuera-de-plazo"
  | "generador-qr"
  | "generador-contrasenas"
  | "dividir-gastos"
  | "calculadora-modelo-303"
  | "calculadora-modelo-130"
  | "comprimir-imagenes"
  | "video-a-mp3"
  | "calculadora-cuota-autonomos"
  | "calculadora-sueldo-neto-autonomo"
  | "calendario-fiscal-autonomos"
  | "cuanto-me-queda-de-una-factura"
  | "autonomo-o-asalariado";

export type FreeTool = {
  slug: FreeToolSlug;
  /** Nombre corto para tarjetas y enlaces. */
  name: string;
  emoji: string;
  color: string;
  /** Título visible (H1). */
  h1: string;
  /** Título para Google (sin la marca; la plantilla la añade). */
  metaTitle: string;
  /** Descripción para Google (≈150 caracteres). */
  description: string;
  /** Frase bajo el título. */
  lead: string;
  steps: string[];
  /** Párrafos del texto explicativo. */
  body: { h: string; p: string[] }[];
  faqs: { q: string; a: string }[];
  /** Tabla de ejemplos opcional, para responder de un vistazo. */
  examples?: { h: string; intro?: string; head: string[]; rows: string[][]; note?: string };
  /** Guías y páginas relacionadas del sitio. */
  links?: { href: string; label: string }[];
  related: FreeToolSlug[];
  category: "FinanceApplication" | "BusinessApplication" | "UtilitiesApplication";
};

export const FREE_TOOLS: FreeTool[] = [
  {
    slug: "autonomo-o-asalariado",
    name: "¿Autónomo o asalariado?",
    emoji: "⚖️",
    color: "from-indigo-600 to-emerald-500",
    h1: "Simulador: ¿autónomo o asalariado?",
    metaTitle: "Autónomo o asalariado: cuánto facturar para ganar lo mismo que con nómina",
    description:
      "Compara un sueldo de asalariado con trabajar como autónomo: neto, IRPF, cuota y cuánto tendrías que facturar para quedarte lo mismo. Gratis y al momento.",
    lead: "¿Te pasas a autónomo? Mira cuánto tendrías que facturar para no perder dinero.",
    steps: [
      "Escribe el sueldo bruto anual de la nómina (o de la oferta de trabajo).",
      "Elige tus gastos como autónomo y si descuentas un mes de vacaciones sin facturar.",
      "Mira cuánto tendrías que facturar y compara las dos columnas.",
    ],
    body: [
      {
        h: "El mismo dinero no deja lo mismo",
        p: [
          "Con nómina, la empresa paga su parte de Seguridad Social (más de un 30 % encima de tu bruto) y a ti solo te descuentan un 6,5 %. Como autónomo pagas tú toda la cuota, asumes tus gastos y nadie te paga las vacaciones ni las pagas extra.",
          "Por eso, facturando lo mismo que el bruto de una nómina, como autónomo te queda bastante menos. El simulador calcula cuánto tendrías que facturar para quedarte el mismo neto al año.",
        ],
      },
      {
        h: "Cómo se calcula",
        p: [
          "Para el asalariado se resta la cotización del trabajador y el IRPF con la reducción por rendimientos del trabajo. Para el autónomo se restan los gastos, la cuota de su tramo y el IRPF de la estimación directa simplificada. Ambos con la escala general media y el mínimo personal, sin hijos ni deducciones autonómicas.",
          "Si marcas el mes de vacaciones, la facturación mensual se reparte en 11 meses: el mes que descansas no cobras.",
        ],
      },
      {
        h: "Lo que no sale en los números",
        p: [
          "El asalariado tiene paro, indemnización por despido y bajas mejor cubiertas. El autónomo tiene libertad de horarios y clientes, puede deducir gastos y, si le va bien, ganar mucho más. Úsalo para saber tu precio mínimo antes de dar el salto.",
        ],
      },
    ],
    examples: {
      h: "Cuánto facturar como autónomo para igualar un sueldo",
      intro: "Con un 10 % de gastos, cuota de autónomos de tu tramo y un mes de vacaciones sin facturar.",
      head: ["Sueldo bruto", "Neto asalariado", "Facturar al año", "Facturar al mes", "Más que el bruto"],
      rows: [18000, 24000, 30000, 40000, 50000, 60000].map((b) => {
        const v = vs(b);
        return [eur0(b * 100), eur0(v.nomina.neto), eur0(v.igual.ingresos), eur0(v.facturarMes), `+${Math.round(v.extraPct)} %`];
      }),
      note: "Orientativo, con cifras de 2027. Cada comunidad autónoma tiene su escala de IRPF.",
    },
    faqs: [
      {
        q: "¿Cuánto tengo que facturar como autónomo para ganar lo mismo que con 30.000 € brutos?",
        a: `Unos ${eur0(vs(30000).igual.ingresos)} al año (${eur0(vs(30000).facturarMes)} al mes en 11 meses) para quedarte el mismo neto, unos ${eur0(vs(30000).nomina.neto)}, con un 10 % de gastos.`,
      },
      {
        q: "¿Cuánto le cuesto a la empresa?",
        a: `Tu bruto más su parte de Seguridad Social, alrededor de un 32 %. Con 30.000 € brutos, unos ${eur0(vs(30000).nomina.costeEmpresa)}. Por eso muchas empresas pueden pagar más a un autónomo que a un empleado.`,
      },
      {
        q: "¿Y si tengo tarifa plana?",
        a: "Escribe 80 € en la cuota de autónomos: el primer año pagarás mucho menos y necesitarás facturar menos para igualar la nómina.",
      },
      {
        q: "¿Se puede ser asalariado y autónomo a la vez?",
        a: "Sí, es el pluriempleo o pluriactividad. Pagas la cuota de autónomos y, si cotizas por las dos, puedes pedir la devolución de parte de lo que pagas de más.",
      },
      {
        q: "¿Cuánto cobrar por hora como autónomo?",
        a: "Divide lo que tienes que facturar al año entre las horas que de verdad puedes cobrar (unas 1.200-1.500 al año). Tienes la calculadora de precio por hora para hacerlo al detalle.",
      },
    ],
    links: [
      { href: "/salario-neto", label: "Salario neto: de bruto a neto (tabla de 15.000 € a 100.000 €)" },
      { href: "/salario-neto/30000-euros-brutos", label: "30.000 € brutos, ¿cuánto es en neto?" },
      { href: "/guias/darse-de-alta-autonomo", label: "Cómo darse de alta como autónomo" },
      { href: "/cuota-autonomos", label: "Cuota de autónomos 2027 por tramos" },
      { href: "/estudios/sueldo-neto-autonomos-2027", label: "Estudio: cuánto le queda a un autónomo en 2027" },
    ],
    related: ["calculadora-sueldo-neto-autonomo", "calculadora-precio-hora-autonomo", "cuanto-me-queda-de-una-factura"],
    category: "FinanceApplication",
  },
  {
    slug: "cuanto-me-queda-de-una-factura",
    name: "¿Cuánto me queda de una factura?",
    emoji: "🥲",
    color: "from-violet-600 to-fuchsia-500",
    h1: "¿Cuánto me queda de una factura?",
    metaTitle: "¿Cuánto me queda de una factura? Calculadora para autónomos (con imagen)",
    description:
      "Mira qué parte de cada factura es tuya de verdad después del IVA, el IRPF, la cuota de autónomos y los gastos. Y compártelo con una imagen. Gratis.",
    lead: "Lo que cobras no es lo que ganas. Mira cuánto es tuyo de verdad… y compártelo.",
    steps: [
      "Escribe la base de la factura y elige el IVA y la retención.",
      "Pon lo que facturas al mes de media y tus gastos: con eso se calculan tu IRPF y tu cuota.",
      "Descarga o comparte la imagen con tu resultado.",
    ],
    body: [
      {
        h: "Por qué lo que cobras no es lo que ganas",
        p: [
          "Cuando un cliente te paga una factura, en tu cuenta entra la base más el IVA menos la retención. Pero el IVA no es tuyo: lo ingresas a Hacienda con el modelo 303. Y de la base todavía tienes que pagar tus gastos, la cuota de autónomos y el IRPF.",
          "Esta calculadora reparte cada factura en la misma proporción que todo lo que facturas en el año: si la cuota de autónomos es el 12 % de tus ingresos, cada factura «paga» un 12 % de cuota. Así ves cuánto es tuyo de verdad y cuánto deberías apartar.",
        ],
      },
      {
        h: "La retención no es un impuesto extra",
        p: [
          "Si tu cliente es una empresa o un profesional, te retiene un 15 % (un 7 % los tres primeros años) y lo ingresa a Hacienda por ti: es un adelanto de tu IRPF. En la Renta se descuenta lo que ya te retuvieron. Si tu IRPF real es mayor, aparta la diferencia; si es menor, te devolverán.",
        ],
      },
      {
        h: "Compártelo: la imagen que todo autónomo entiende",
        p: [
          "Debajo del resultado tienes una imagen vertical lista para stories, TikTok o el grupo de WhatsApp de autónomos, con tu factura, lo que te queda y en qué se va el resto. Se genera en tu navegador: no se guarda ni se envía ningún dato.",
        ],
      },
    ],
    examples: {
      h: "Cuánto te queda de una factura de 1.000 € según lo que facturas al mes",
      intro: "Base de 1.000 € con IVA del 21 %, retención del 15 %, gastos del 10 % y cuota de autónomos de tu tramo.",
      head: ["Facturas al mes", "Cuota (parte)", "IRPF", "Te queda", "% tuyo"],
      rows: [1000, 1500, 2000, 3000, 4000, 6000].map((m) => {
        const q = queda1000(m);
        return [eur0(m * 100), eur2(q.cuota / 100), eur2(q.irpf / 100), eur2(q.queda / 100), `${Math.round(q.pct)} %`];
      }),
      note: "Orientativo, con la escala de IRPF general y el mínimo personal (sin hijos ni deducciones autonómicas). Importes de 2027.",
    },
    faqs: [
      {
        q: "¿Cuánto me queda de una factura de 1.000 €?",
        a: `Depende de lo que factures en total. Si facturas unos 2.000 € al mes con un 10 % de gastos, te quedan unos ${eur2(queda1000(2000).queda / 100)}; si facturas 4.000 € al mes, unos ${eur2(queda1000(4000).queda / 100)}, porque el IRPF sube con los ingresos.`,
      },
      {
        q: "¿El IVA que cobro es mío?",
        a: "No. Lo cobras a tu cliente, pero lo ingresas a Hacienda cada trimestre con el modelo 303 (restando el IVA de tus gastos). Lo mejor es apartarlo nada más cobrar.",
      },
      {
        q: "¿Cuánto debería apartar de cada factura?",
        a: "Todo el IVA, más la parte de IRPF que no te hayan retenido y la parte de la cuota de autónomos. La calculadora te dice la cifra exacta en «aparta para Hacienda».",
      },
      {
        q: "¿Se guardan mis datos o la imagen?",
        a: "No. Todo se calcula y se dibuja en tu navegador; la imagen solo sale de tu móvil si tú la compartes.",
      },
      {
        q: "¿Por qué mi IRPF real puede ser distinto?",
        a: "Cada comunidad autónoma tiene su escala y hay deducciones por familia, vivienda o planes de pensiones. Aquí se usa una escala media para darte una idea rápida.",
      },
    ],
    links: [
      { href: "/guias/retencion-irpf-facturas", label: "La retención de IRPF en las facturas" },
      { href: "/funciones/hucha-de-impuestos", label: "Hucha de impuestos: aparta lo de Hacienda sin pensar" },
      { href: "/cuota-autonomos", label: "Cuota de autónomos 2027 por tramos" },
    ],
    related: ["calculadora-sueldo-neto-autonomo", "calculadora-factura-irpf", "calculadora-cuota-autonomos"],
    category: "FinanceApplication",
  },
  {
    slug: "generador-facturas",
    name: "Generador de facturas",
    emoji: "🧾",
    color: "from-fuchsia-500 to-pink-400",
    h1: "Generador de facturas gratis para autónomos",
    metaTitle: "Hacer una factura gratis online: generador de facturas en PDF",
    description:
      "Crea tu factura o presupuesto gratis y descárgalo en PDF: IVA, retención de IRPF, tres diseños y tus colores. Las 3 primeras, gratis y sin registro.",
    lead: "Haz una factura o un presupuesto en 2 minutos y descárgalo en PDF. Las 3 primeras, gratis y sin registrarte.",
    steps: [
      "Rellena tus datos y los de tu cliente.",
      "Añade los conceptos, el IVA y, si toca, la retención de IRPF.",
      "Elige el diseño y pulsa «Descargar PDF».",
    ],
    body: [
      {
        h: "Qué debe llevar una factura en España",
        p: [
          "Número y serie correlativos, fecha de expedición, tus datos y los de tu cliente (nombre, NIF y dirección), la descripción de lo que facturas, la base imponible, el tipo y la cuota de IVA y, si facturas a una empresa o a otro autónomo con actividad profesional, la retención de IRPF.",
          "El generador calcula el IVA y la retención al céntimo y te avisa de qué poner cuando facturas a particulares (sin retención).",
        ],
      },
      {
        h: "Gratis de verdad",
        p: [
          "No hace falta crear cuenta y tus datos no salen de tu navegador: se quedan guardados en tu dispositivo para la próxima vez.",
          "Puedes descargar 3 facturas o presupuestos gratis, con una marca de agua discreta de Masquedf. Si haces facturas a menudo, en Masquedf salen sin marca de agua y tienes además tu logo, numeración automática, el historial de facturas cobradas y pendientes y el IVA del trimestre calculado solo.",
        ],
      },
    ],
    faqs: [
      {
        q: "¿Es realmente gratis?",
        a: "Sí. Puedes hacer y descargar 3 facturas o presupuestos gratis sin registrarte, con una marca de agua discreta. Para seguir, prueba Masquedf 3 días gratis: tus facturas salen limpias y con tu logo.",
      },
      {
        q: "¿Qué retención de IRPF pongo?",
        a: "Normalmente el 15 %, o el 7 % durante el año de alta y los dos siguientes. A particulares no se les aplica retención.",
      },
      {
        q: "¿Puedo hacer facturas con IGIC (Canarias)?",
        a: "Sí. En «Impuesto» elige «IGIC (Canarias)» y el tipo: 7 % (general), 3 % (reducido) o 0 %. La factura mostrará el IGIC en lugar del IVA.",
      },
      {
        q: "¿Sirve para Verifactu?",
        a: "Este generador gratuito hace el PDF de la factura, pero no envía registros a Hacienda. Revisa con tu gestoría los requisitos de Verifactu que te apliquen.",
      },
      {
        q: "¿Se guardan mis datos?",
        a: "Solo en tu navegador, para que no tengas que escribirlos otra vez. No se envían a ningún servidor.",
      },
    ],
    related: ["calculadora-factura-irpf", "calculadora-iva", "calculadora-modelo-303"],
    category: "BusinessApplication",
  },
  {
    slug: "calculadora-iva",
    name: "Calculadora de IVA",
    emoji: "％",
    color: "from-brand-500 to-indigo-400",
    h1: "Calculadora de IVA: añadir o quitar el IVA",
    metaTitle: "Calculadora de IVA: añadir o quitar IVA al 21 %, 10 % y 4 % con fórmula y ejemplos",
    description:
      "Añade o quita el IVA de cualquier precio al 21 %, 10 % o 4 % y compara los tres tipos. Con la fórmula, ejemplos, Excel y qué IVA aplica cada actividad. Gratis.",
    lead: "Añade o quita el IVA de cualquier precio al momento y compara el 21 %, el 10 % y el 4 % de un vistazo.",
    steps: [
      "Elige si tu precio es sin IVA o con el IVA ya incluido.",
      "Escribe el importe.",
      "Selecciona el tipo de IVA: verás la base, la cuota de IVA y el total.",
      "Debajo tienes el mismo importe con cada tipo; pulsa uno para usarlo.",
    ],
    body: [
      {
        h: "Cómo añadir el IVA a un precio",
        p: [
          "Multiplica la base por 1 más el tipo de IVA: al 21 %, por 1,21; al 10 %, por 1,10; y al 4 %, por 1,04. Así, 100 € sin IVA son 121 € al 21 %, 110 € al 10 % y 104 € al 4 %.",
          "Si solo quieres la cuota de IVA, multiplica la base por el tipo: 100 € × 0,21 = 21 € de IVA.",
        ],
      },
      {
        h: "Cómo quitar el IVA de un precio (sacar la base)",
        p: [
          "Divide el precio con IVA entre 1 más el tipo: 121 € ÷ 1,21 = 100 € de base y 21 € de IVA. Con 100 € con IVA incluido, la base es 82,64 € al 21 %, 90,91 € al 10 % y 96,15 € al 4 %.",
          "No restes el 21 % al total: el IVA se calcula sobre la base, no sobre el precio final. A 121 € le quitarías 25,41 € y te saldrían 95,59 €, cuando la base real es 100 €.",
        ],
      },
      {
        h: "Tipos de IVA en España",
        p: [
          "El tipo general es el 21 % y se aplica a la mayoría de productos y servicios: consultoría, diseño, programación, reformas, peluquería, comercio en general…",
          "El reducido del 10 % se usa, por ejemplo, en hostelería y restauración, transporte de viajeros y obras de renovación de vivienda para particulares (con condiciones). El superreducido del 4 % se aplica a productos básicos como el pan, la leche, la fruta, los libros o los medicamentos.",
          "Algunas actividades están exentas: muchos servicios sanitarios (médicos, psicólogos sanitarios, fisioterapeutas), la enseñanza reglada y algunas clases particulares, o los seguros. Exento no es lo mismo que 0 %: la factura no lleva IVA y debe indicar el motivo de la exención.",
        ],
      },
      {
        h: "IVA e IRPF en la misma factura",
        p: [
          "Si eres autónomo profesional y facturas a empresas u otros autónomos, además del IVA aplicas una retención de IRPF (normalmente el 15 %, o el 7 % los primeros años). Ambos se calculan sobre la base: una factura de 1.000 € lleva 210 € de IVA y −150 € de retención, así que el cliente paga 1.060 €.",
          "Para calcular facturas con retención usa la calculadora de factura con IRPF, que te dice también cuánto es tuyo de verdad.",
        ],
      },
      {
        h: "El IVA no es tuyo: guárdalo para el modelo 303",
        p: [
          "El IVA que cobras en tus facturas (repercutido) lo ingresas a Hacienda cada trimestre en el modelo 303, restándole el IVA que has pagado en los gastos de tu actividad (soportado). Apartarlo en cuanto cobras evita sustos en enero, abril, julio y octubre.",
        ],
      },
      {
        h: "Calcular el IVA en Excel o Google Sheets",
        p: [
          "Con la base en A1 y el tipo en B1 (escrito como 21 %): =A1*B1 da la cuota de IVA y =A1*(1+B1) el total. Para quitar el IVA de un precio con IVA en A1: =A1/(1+B1). Redondea con =REDONDEAR(…;2) para que cuadre al céntimo.",
        ],
      },
    ],
    examples: {
      h: "Precio con IVA según el tipo",
      intro: "Lo que cuesta con IVA un precio sin IVA en cada tipo.",
      head: ["Precio sin IVA", "Con IVA 21 %", "Con IVA 10 %", "Con IVA 4 %"],
      rows: [
        ["50 €", "60,50 €", "55,00 €", "52,00 €"],
        ["100 €", "121,00 €", "110,00 €", "104,00 €"],
        ["250 €", "302,50 €", "275,00 €", "260,00 €"],
        ["500 €", "605,00 €", "550,00 €", "520,00 €"],
        ["1.000 €", "1.210,00 €", "1.100,00 €", "1.040,00 €"],
        ["2.000 €", "2.420,00 €", "2.200,00 €", "2.080,00 €"],
      ],
      note: "Para quitar el IVA, divide el precio con IVA entre 1,21, 1,10 o 1,04, o usa la calculadora de arriba.",
    },
    faqs: [
      {
        q: "¿Cómo quito el IVA de un precio?",
        a: "Divide el precio final entre 1,21 si el IVA es del 21 % (entre 1,10 si es del 10 % y entre 1,04 si es del 4 %). Por ejemplo, 60,50 € ÷ 1,21 = 50 € de base imponible y 10,50 € de IVA.",
      },
      {
        q: "¿Cómo añado el 21 % de IVA a un precio?",
        a: "Multiplica el precio sin IVA por 1,21. 200 € × 1,21 = 242 €, de los que 42 € son IVA.",
      },
      {
        q: "¿Por qué no puedo restar el 21 % al total?",
        a: "Porque el 21 % se calcula sobre la base, no sobre el total. Si a 121 € le restas el 21 %, obtienes 95,59 €, cuando la base real es 100 €.",
      },
      {
        q: "¿Qué IVA tengo que poner en mis facturas?",
        a: "La mayoría de autónomos aplican el 21 %. Hostelería y algunas reformas de vivienda van al 10 %, ciertos productos básicos al 4 %, y servicios sanitarios o educativos pueden estar exentos. En la tabla de IVA por profesión tienes los casos más habituales.",
      },
      {
        q: "¿Qué es la base imponible?",
        a: "Es el importe sin impuestos sobre el que se calcula el IVA (y la retención de IRPF, si la hay). En una factura de 121 € con IVA al 21 %, la base imponible es 100 €.",
      },
      {
        q: "¿El IVA que cobro es mío?",
        a: "No. Lo cobras en nombre de Hacienda y lo declaras cada trimestre en el modelo 303, descontando el IVA de tus gastos deducibles. Conviene apartarlo en cuanto te pagan.",
      },
      {
        q: "¿La calculadora es gratis?",
        a: "Sí, es gratis, no necesita registro y los cálculos se hacen en tu propio navegador.",
      },
    ],
    links: [
      { href: "/iva", label: "¿Qué IVA cobra cada profesión?" },
      { href: "/herramientas-gratis/calculadora-factura-irpf", label: "Factura con IVA y retención de IRPF" },
      { href: "/herramientas-gratis/calculadora-modelo-303", label: "Calculadora del modelo 303" },
      { href: "/guias/factura-sin-iva", label: "Guía: cuándo se factura sin IVA" },
      { href: "/guias/modelo-303-paso-a-paso", label: "Guía: modelo 303 paso a paso" },
      { href: "/plantillas/libro-ingresos-gastos-excel", label: "Plantilla Excel: libro de ingresos y gastos con IVA" },
    ],
    related: ["calculadora-factura-irpf", "calculadora-margen-beneficio", "calculadora-porcentajes"],
    category: "FinanceApplication",
  },
  {
    slug: "calculadora-factura-irpf",
    name: "Factura con IRPF",
    emoji: "🧾",
    color: "from-fuchsia-500 to-pink-400",
    h1: "Calculadora de factura con retención de IRPF e IVA",
    metaTitle: "Factura con retención IRPF: calculadora con IVA, 15 % y 7 % y ejemplos",
    description:
      "Calcula una factura con retención de IRPF (15 % o 7 %) e IVA: el total, cuánto es para Hacienda y cuánto facturar para cobrar una cantidad limpia. Con ejemplos.",
    lead: "Descubre cuánto te pagan de verdad, cuánto es para Hacienda y cuánto es tuyo.",
    steps: [
      "Elige si partes de la base de la factura o de lo que quieres cobrar limpio.",
      "Escribe el importe y elige el IVA (normalmente 21 %).",
      "Elige la retención de IRPF: 15 % general o 7 % si estás en tus primeros años.",
    ],
    body: [
      {
        h: "Cómo se calcula una factura con retención",
        p: [
          "A la base imponible se le suma el IVA y se le resta la retención de IRPF. Con una base de 1.000 €, un IVA del 21 % (210 €) y una retención del 15 % (150 €), el total de la factura es 1.060 €.",
          "Ojo: de ese dinero, los 210 € de IVA no son tuyos, los ingresarás a Hacienda en tu declaración trimestral. La calculadora te lo separa para que no te lleves sorpresas.",
        ],
      },
      {
        h: "¿Retención del 15 % o del 7 %?",
        p: [
          "Los profesionales que facturan a empresas o a otros autónomos aplican normalmente una retención del 15 %. Quienes inician su actividad pueden aplicar el 7 % durante el año de alta y los dos siguientes, si cumplen los requisitos.",
          "A particulares no se les aplica retención. Confirma tu caso con tu gestoría.",
        ],
      },
      {
        h: "Cómo se pone la retención en la factura",
        p: [
          "Debajo de la base y del IVA se añade una línea con la retención en negativo, indicando el porcentaje: «Retención IRPF (15 %): −150,00 €». El total de la factura es lo que el cliente te paga de verdad.",
          "La retención se calcula siempre sobre la base imponible, nunca sobre el total con IVA. Si en la factura hay gastos suplidos (pagos que haces en nombre del cliente), no llevan ni IVA ni retención.",
        ],
      },
      {
        h: "Cuánto facturar para cobrar una cantidad limpia",
        p: [
          "Si quieres que te queden 1.000 € después de la retención (sin contar el IVA), divide entre 1 menos la retención: 1.000 ÷ 0,85 = 1.176,47 € de base con el 15 %, o 1.000 ÷ 0,93 = 1.075,27 € con el 7 %. Sobre esa base se suma después el IVA.",
        ],
      },
      {
        h: "Qué pasa después con la retención",
        p: [
          "Tu cliente ingresa la retención en Hacienda con su modelo 111 y a principios de año te envía un certificado con lo que te retuvo. Tú la restas en tu declaración de la Renta: es un adelanto de tu IRPF, no un impuesto extra.",
          "Si al menos el 70 % de tus ingresos llevan retención, normalmente no tienes que presentar el modelo 130 cada trimestre.",
        ],
      },
    ],
    examples: {
      h: "Ejemplos de factura con retención de IRPF",
      intro: "Con un IVA del 21 %. La última columna es lo que cobras si aplicas el 7 % de los primeros años.",
      head: ["Base", "IVA 21 %", "Retención 15 %", "Total con 15 %", "Total con 7 %"],
      rows: [
        ["100,00 €", "21,00 €", "−15,00 €", "106,00 €", "114,00 €"],
        ["500,00 €", "105,00 €", "−75,00 €", "530,00 €", "570,00 €"],
        ["1.000,00 €", "210,00 €", "−150,00 €", "1.060,00 €", "1.140,00 €"],
        ["1.500,00 €", "315,00 €", "−225,00 €", "1.590,00 €", "1.710,00 €"],
        ["2.000,00 €", "420,00 €", "−300,00 €", "2.120,00 €", "2.280,00 €"],
      ],
      note: "Para otros importes, usa la calculadora de arriba.",
    },
    faqs: [
      {
        q: "¿Cómo se calcula una factura con retención de IRPF?",
        a: "Base imponible + IVA − retención. Con 1.000 € de base, 21 % de IVA y 15 % de retención: 1.000 + 210 − 150 = 1.060 € a cobrar.",
      },
      {
        q: "¿La retención se calcula sobre el total con IVA?",
        a: "No. Siempre sobre la base imponible, sin IVA.",
      },
      {
        q: "¿Cuándo lleva retención una factura?",
        a: "Cuando eres profesional (abogados, diseñadores, consultores, programadores…) y facturas a una empresa o a un autónomo español. A particulares y a clientes extranjeros no se les aplica, y las actividades empresariales en estimación directa tampoco la llevan.",
      },
      {
        q: "¿Cuánto tengo que facturar para cobrar 1.000 € limpios?",
        a: "Con un 15 % de retención, una base de 1.176,47 € (1.000 ÷ 0,85), más el IVA. En la calculadora, elige «cuánto facturar para cobrar X» y escribe 1.000 €.",
      },
      {
        q: "¿Cuándo puedo aplicar el 7 %?",
        a: "El año en que empiezas tu actividad profesional y los dos siguientes, si no ejerciste ninguna actividad profesional el año anterior. Tienes que comunicárselo por escrito a tu cliente.",
      },
      {
        q: "¿La retención de IRPF se pierde?",
        a: "No. Es un adelanto de tu IRPF que el cliente ingresa a Hacienda por ti. Se descuenta después en tu declaración de la renta.",
      },
      {
        q: "¿Puedo hacer la factura en PDF?",
        a: "Sí: con el generador de facturas gratis haces la factura con la retención y la descargas en PDF. En Masquedf además tienes numeración automática, logo y los modelos trimestrales calculados.",
      },
    ],
    links: [
      { href: "/guias/retencion-irpf-facturas", label: "Guía: retención de IRPF, 15 % o 7 %" },
      { href: "/herramientas-gratis/generador-facturas", label: "Generador de facturas gratis en PDF" },
      { href: "/plantillas/factura-excel", label: "Plantilla de factura en Excel" },
      { href: "/iva", label: "IVA y retención por profesión" },
      { href: "/herramientas-gratis/calculadora-modelo-130", label: "Calculadora del modelo 130" },
      { href: "/guias/modelo-111-paso-a-paso", label: "Modelo 111: cómo ingresa tu cliente la retención" },
    ],
    related: ["calculadora-iva", "calculadora-precio-hora-autonomo", "calculadora-vencimiento-facturas"],
    category: "FinanceApplication",
  },
  {
    slug: "calculadora-precio-hora-autonomo",
    name: "Precio por hora",
    emoji: "⏱",
    color: "from-amber-500 to-orange-400",
    h1: "¿Cuánto cobrar por hora como autónomo?",
    metaTitle: "Calculadora de precio por hora para autónomos y freelance",
    description:
      "Calcula tu tarifa mínima por hora según lo que quieres ganar, tus gastos, la cuota de autónomos, los impuestos y tus vacaciones. Gratis y sin registro.",
    lead: "Calcula tu tarifa mínima a partir de lo que quieres ganar al mes, limpio.",
    steps: [
      "Escribe cuánto quieres ganar limpio al mes y tus gastos del negocio.",
      "Añade tu cuota de autónomos y un porcentaje de IRPF estimado.",
      "Indica tus horas facturables por semana y las semanas que no trabajas al año.",
    ],
    body: [
      {
        h: "El error más común al poner precio",
        p: [
          "Muchos autónomos dividen el sueldo que quieren entre 160 horas al mes. Pero no todas las horas se cobran: reuniones, presupuestos, gestiones y formación también ocupan tiempo, y además hay vacaciones, festivos y días de baja.",
          "Por eso la calculadora usa solo tus horas facturables y descuenta las semanas sin trabajar, además de sumar gastos, cuota e impuestos.",
        ],
      },
      {
        h: "Un ejemplo",
        p: [
          "Si quieres ganar 2.000 € limpios, tienes 300 € de gastos, 300 € de cuota, un IRPF medio del 20 % y facturas 25 horas a la semana con 6 semanas libres al año, tu tarifa mínima ronda los 32 € por hora (sin IVA).",
        ],
      },
    ],
    faqs: [
      {
        q: "¿El precio por hora incluye IVA?",
        a: "No. El resultado es sin IVA. Si tu actividad lleva IVA, se suma después en la factura.",
      },
      {
        q: "¿Cuántas horas facturables es realista tener?",
        a: "Depende de la profesión, pero entre 20 y 30 horas a la semana es habitual. El resto del tiempo se va en tareas que no se cobran directamente.",
      },
    ],
    related: ["calculadora-factura-irpf", "calculadora-margen-beneficio", "calculadora-iva"],
    category: "FinanceApplication",
  },
  {
    slug: "calculadora-margen-beneficio",
    name: "Margen y precio de venta",
    emoji: "🏷",
    color: "from-emerald-500 to-teal-400",
    h1: "Calculadora de margen de beneficio y precio de venta",
    metaTitle: "Calculadora de margen de beneficio y precio de venta",
    description:
      "Calcula a qué precio vender para ganar el margen que quieres, o qué margen tienes con tu precio actual. Margen y recargo explicados. Gratis.",
    lead: "Averigua a qué precio vender o cuánto ganas de verdad con cada venta.",
    steps: [
      "Elige si quieres calcular el precio de venta o tu margen actual.",
      "Escribe lo que te cuesta el producto o servicio.",
      "Escribe el margen que quieres o el precio al que vendes.",
    ],
    body: [
      {
        h: "Margen no es lo mismo que recargo",
        p: [
          "El margen se calcula sobre el precio de venta y el recargo (markup) sobre el coste. Si algo te cuesta 60 € y lo vendes a 100 €, ganas 40 €: un margen del 40 % y un recargo del 66,7 %.",
          "Confundirlos hace que muchos negocios vendan más barato de lo que creen. Por ejemplo, sumar un 40 % al coste (84 €) solo deja un margen del 28,6 %.",
        ],
      },
      {
        h: "Las fórmulas del margen de beneficio",
        p: [
          "Margen (%) = (precio de venta − coste) ÷ precio de venta × 100. Con un coste de 60 € y un precio de 100 €: (100 − 60) ÷ 100 × 100 = 40 %.",
          "Precio de venta = coste ÷ (1 − margen). Para ganar un 30 % sobre un coste de 60 €: 60 ÷ 0,70 = 85,71 €.",
          "Para pasar de recargo a margen: margen = recargo ÷ (1 + recargo). Un recargo del 50 % equivale a un margen del 33,3 %. Y al revés: recargo = margen ÷ (1 − margen).",
          "En Excel o Google Sheets, con el coste en A2 y el precio en B2: margen =(B2-A2)/B2 y, con el margen deseado en C2, precio =A2/(1-C2).",
        ],
      },
      {
        h: "Margen bruto y margen neto",
        p: [
          "El margen bruto solo resta lo que te cuesta directamente cada producto o servicio (material, mercancía, subcontratas). Es el que calcula esta herramienta.",
          "El margen neto es lo que queda después de pagar también los gastos fijos (alquiler, programas, gestoría, cuota de autónomos) y los impuestos. Por eso conviene que el margen bruto sea bastante más alto que el beneficio que quieres ganar de verdad.",
        ],
      },
      {
        h: "Cómo calcular el margen si tu precio lleva IVA",
        p: [
          "El IVA no es ganancia tuya: se lo cobras al cliente y se lo pasas a Hacienda. Antes de calcular el margen, quita el IVA del precio. Si vendes a 121 € con un 21 % de IVA, tu precio real es 121 ÷ 1,21 = 100 €.",
          "Haz lo mismo con el coste: si el IVA de tus compras te lo deduces en el modelo 303, usa el coste sin IVA.",
        ],
      },
      {
        h: "Si vendes servicios",
        p: [
          "En un servicio, tu coste principal es tu tiempo. Multiplica las horas que te lleva el trabajo por lo que te cuesta cada hora (gastos fijos, cuota y el sueldo que quieres) y suma el material. Sobre ese coste aplica el margen. La calculadora de precio por hora te ayuda a saber cuánto vale tu hora.",
        ],
      },
    ],
    examples: {
      h: "Precio de venta para cada margen (coste de 60 €)",
      head: ["Margen que quieres", "Precio de venta", "Ganas por venta", "Recargo equivalente"],
      rows: [
        ["10 %", "66,67 €", "6,67 €", "11,1 %"],
        ["20 %", "75,00 €", "15,00 €", "25,0 %"],
        ["25 %", "80,00 €", "20,00 €", "33,3 %"],
        ["30 %", "85,71 €", "25,71 €", "42,9 %"],
        ["40 %", "100,00 €", "40,00 €", "66,7 %"],
        ["50 %", "120,00 €", "60,00 €", "100,0 %"],
        ["60 %", "150,00 €", "90,00 €", "150,0 %"],
      ],
      note: "Precios sin IVA. Para otro coste, cambia el importe en la calculadora de arriba.",
    },
    faqs: [
      {
        q: "¿Cómo se calcula el margen de beneficio?",
        a: "Resta el coste al precio de venta y divide el resultado entre el precio de venta. Multiplicado por 100 te da el porcentaje: (100 − 60) ÷ 100 = 0,40, es decir, un 40 %.",
      },
      {
        q: "¿Cómo calculo el precio para tener un 40 % de margen?",
        a: "Divide el coste entre 1 menos el margen: 60 € ÷ 0,60 = 100 €. La calculadora lo hace por ti.",
      },
      {
        q: "¿Cómo paso un recargo a margen?",
        a: "Divide el recargo entre 1 más el recargo. Un recargo del 25 % (0,25 ÷ 1,25) es un margen del 20 %; uno del 100 % es un margen del 50 %.",
      },
      {
        q: "¿Puede el margen ser mayor del 100 %?",
        a: "No. El margen se calcula sobre el precio de venta, así que como mucho se acerca al 100 % cuando el coste es casi cero. El que sí puede pasar del 100 % es el recargo.",
      },
      {
        q: "¿El precio incluye IVA?",
        a: "No, los cálculos son sin IVA. Si tu precio lleva IVA, quítaselo antes (divide entre 1,21 si es el 21 %). Puedes hacerlo con la calculadora de IVA.",
      },
      {
        q: "¿Qué margen debería tener?",
        a: "Depende mucho del sector y de tus gastos fijos. Lo importante es que, después de pagar gastos, cuota de autónomos e impuestos, te quede el sueldo que necesitas. Compruébalo con la calculadora de sueldo neto.",
      },
    ],
    links: [
      { href: "/herramientas-gratis/calculadora-precio-hora-autonomo", label: "Calcula cuánto cobrar por hora" },
      { href: "/guias/precio-hora-autonomo", label: "Guía: cómo poner precio a tu hora" },
      { href: "/herramientas-gratis/calculadora-sueldo-neto-autonomo", label: "¿Cuánto te queda limpio al mes?" },
      { href: "/guias/gastos-deducibles-autonomos", label: "Gastos que te puedes deducir" },
      { href: "/plantillas/calculadora-margen-excel", label: "Plantilla Excel de margen y precio de venta" },
    ],
    related: ["calculadora-iva", "calculadora-porcentajes", "calculadora-precio-hora-autonomo"],
    category: "BusinessApplication",
  },
  {
    slug: "calculadora-porcentajes",
    name: "Porcentajes y descuentos",
    emoji: "↗",
    color: "from-violet-500 to-purple-400",
    h1: "Calculadora de porcentajes",
    metaTitle: "Calculadora de porcentajes: % de un número, descuentos, subidas y precio original",
    description:
      "Calcula el porcentaje de un número, aplica un descuento o una subida, averigua el precio original y cuánto ha variado algo en %. Con fórmulas y ejemplos. Gratis.",
    lead: "El % de una cantidad, descuentos y subidas, el precio original y cuánto ha cambiado algo en %.",
    steps: [
      "Para saber el X % de una cantidad, escribe el porcentaje y la cantidad.",
      "Para un descuento o una subida, escribe el precio y el porcentaje: verás el precio final y el original.",
      "Para ver cuánto ha cambiado algo, escribe el valor de antes y el de después.",
      "Los resultados se actualizan mientras escribes.",
    ],
    body: [
      {
        h: "Fórmulas rápidas",
        p: [
          "El 15 % de 200 es 200 × 0,15 = 30. Para saber qué porcentaje es 30 de 200: 30 ÷ 200 × 100 = 15 %.",
          "La variación entre dos valores es (después − antes) ÷ antes × 100. Si un precio pasa de 80 € a 100 €, ha subido un 25 %; si baja de 100 € a 80 €, ha bajado un 20 %.",
        ],
      },
      {
        h: "Cómo calcular un porcentaje con regla de tres",
        p: [
          "Si 200 es el 100 %, ¿cuánto es el 15 %? Multiplica en cruz y divide: 200 × 15 ÷ 100 = 30. Es lo mismo que multiplicar por el porcentaje en decimal (0,15).",
          "Para saber qué porcentaje es una parte del total, divide la parte entre el total y multiplica por 100: 45 de 180 es 45 ÷ 180 × 100 = 25 %.",
        ],
      },
      {
        h: "Descuentos, subidas y precio original",
        p: [
          "Para aplicar un descuento, multiplica por 1 menos el porcentaje: 80 € con un 25 % de descuento son 80 × 0,75 = 60 €. Para una subida, multiplica por 1 más el porcentaje: 80 € con una subida del 10 % son 80 × 1,10 = 88 €.",
          "Para saber el precio original de algo que ya está rebajado, divide entre 1 menos el descuento: si pagas 60 € con un 25 % de descuento, el precio original era 60 ÷ 0,75 = 80 €. El mismo truco sirve para quitar el IVA: 121 ÷ 1,21 = 100 €.",
        ],
      },
      {
        h: "Porcentaje y puntos porcentuales",
        p: [
          "Si un tipo pasa del 10 % al 12 %, ha subido 2 puntos porcentuales, pero un 20 % en términos relativos (2 ÷ 10). Las noticias económicas usan mucho los puntos porcentuales para evitar confusiones.",
        ],
      },
      {
        h: "Porcentajes en Excel o Google Sheets",
        p: [
          "Con la cantidad en A1 y el porcentaje en B1 (escrito como 15 %): =A1*B1 da el porcentaje de la cantidad, =A1*(1-B1) el precio con descuento y =A1*(1+B1) el precio con subida. Para la variación entre A1 (antes) y B1 (después): =(B1-A1)/A1 con formato de porcentaje.",
        ],
      },
    ],
    examples: {
      h: "Precio final con los descuentos más habituales",
      head: ["Descuento", "Sobre 50 €", "Sobre 100 €", "Sobre 250 €"],
      rows: [
        ["10 %", "45,00 €", "90,00 €", "225,00 €"],
        ["15 %", "42,50 €", "85,00 €", "212,50 €"],
        ["20 %", "40,00 €", "80,00 €", "200,00 €"],
        ["25 %", "37,50 €", "75,00 €", "187,50 €"],
        ["30 %", "35,00 €", "70,00 €", "175,00 €"],
        ["40 %", "30,00 €", "60,00 €", "150,00 €"],
        ["50 %", "25,00 €", "50,00 €", "125,00 €"],
      ],
      note: "Para otros importes o porcentajes, usa la calculadora de arriba.",
    },
    faqs: [
      {
        q: "¿Cómo se calcula el porcentaje de un número?",
        a: "Multiplica el número por el porcentaje y divide entre 100. El 15 % de 200 es 200 × 15 ÷ 100 = 30.",
      },
      {
        q: "¿Cómo sé qué porcentaje es un número de otro?",
        a: "Divide la parte entre el total y multiplica por 100. 30 de 200 es 30 ÷ 200 × 100 = 15 %.",
      },
      {
        q: "¿Cómo calculo un descuento?",
        a: "Calcula el porcentaje del precio y réstalo, o multiplica por 1 menos el descuento. Un 20 % de descuento sobre 50 € son 10 €, así que pagas 40 € (50 × 0,80).",
      },
      {
        q: "¿Cómo saco el precio original antes del descuento?",
        a: "Divide el precio rebajado entre 1 menos el descuento. Si pagas 40 € con un 20 % de descuento, el original era 40 ÷ 0,80 = 50 €. No sirve sumar el 20 % a 40 € (daría 48 €).",
      },
      {
        q: "¿Cómo calculo el porcentaje de subida de un precio?",
        a: "Resta el precio antiguo al nuevo, divide entre el antiguo y multiplica por 100. De 80 € a 100 € es (100 − 80) ÷ 80 × 100 = 25 %.",
      },
      {
        q: "¿Por qué subir un 20 % y bajar un 20 % no deja el mismo precio?",
        a: "Porque cada porcentaje se calcula sobre una base distinta. 100 € + 20 % = 120 €, y 120 € − 20 % = 96 €.",
      },
    ],
    links: [
      { href: "/herramientas-gratis/calculadora-iva", label: "Calculadora de IVA: añadir o quitar el IVA" },
      { href: "/herramientas-gratis/calculadora-margen-beneficio", label: "Margen de beneficio y precio de venta" },
      { href: "/herramientas-gratis/calculadora-factura-irpf", label: "Factura con retención de IRPF" },
      { href: "/plantillas/calculadora-margen-excel", label: "Plantilla Excel de margen y precio" },
    ],
    related: ["calculadora-margen-beneficio", "calculadora-iva", "calculadora-interes-compuesto"],
    category: "UtilitiesApplication",
  },
  {
    slug: "calculadora-prestamo",
    name: "Cuota de préstamo",
    emoji: "🏦",
    color: "from-rose-500 to-red-400",
    h1: "Calculadora de préstamo: cuota mensual e intereses",
    metaTitle: "Calculadora de préstamo: cuota mensual e intereses totales",
    description:
      "Calcula la cuota mensual de un préstamo o hipoteca, el total a devolver y cuánto pagas en intereses. Sistema francés. Gratis y sin registro.",
    lead: "Cuánto pagarás cada mes y cuánto se va en intereses.",
    steps: ["Escribe el importe que pides.", "Escribe el interés anual (TIN).", "Elige el plazo en años."],
    body: [
      {
        h: "Cómo se calcula la cuota",
        p: [
          "La mayoría de préstamos en España usan el sistema francés: pagas la misma cuota todos los meses, pero al principio casi toda es interés y al final casi toda es capital.",
          "Por ejemplo, 10.000 € a 3 años con un 6 % de interés son unos 304 € al mes y unos 950 € de intereses en total. La calculadora no incluye comisiones ni seguros, así que fíjate también en la TAE que te ofrezca el banco.",
        ],
      },
    ],
    faqs: [
      {
        q: "¿Qué diferencia hay entre TIN y TAE?",
        a: "El TIN es el interés puro. La TAE incluye además comisiones y gastos, así que sirve mejor para comparar ofertas.",
      },
      {
        q: "¿Me conviene un plazo más largo?",
        a: "La cuota baja, pero pagas más intereses en total. Prueba varios plazos en la calculadora para comparar.",
      },
    ],
    related: ["calculadora-interes-compuesto", "calculadora-porcentajes", "calculadora-precio-hora-autonomo"],
    category: "FinanceApplication",
  },
  {
    slug: "calculadora-interes-compuesto",
    name: "Ahorro e interés compuesto",
    emoji: "🌱",
    color: "from-lime-500 to-green-400",
    h1: "Calculadora de ahorro e interés compuesto",
    metaTitle: "Calculadora de interés compuesto y ahorro mensual",
    description:
      "Descubre cuánto tendrás ahorrando cada mes con interés compuesto: lo que aportas, lo que ganas y un gráfico año a año. Gratis y sin registro.",
    lead: "Mira cómo crece tu dinero si ahorras un poco cada mes.",
    steps: [
      "Escribe el dinero que tienes ahora y cuánto ahorrarás cada mes.",
      "Indica una rentabilidad anual estimada.",
      "Elige los años y mira el gráfico de crecimiento.",
    ],
    body: [
      {
        h: "La magia del interés compuesto",
        p: [
          "Con el interés compuesto, lo que ganas también genera ganancias. Por eso el tiempo es lo que más pesa: empezar unos años antes puede marcar más diferencia que ahorrar más cantidad.",
          "Con 1.000 € iniciales, 150 € al mes y un 5 % anual durante 10 años, tendrías unos 25.000 €, de los que unos 6.000 € serían rentabilidad.",
          "Es una estimación: ninguna inversión garantiza una rentabilidad fija y no se descuentan impuestos ni comisiones.",
        ],
      },
    ],
    faqs: [
      {
        q: "¿Qué rentabilidad pongo?",
        a: "Usa una cifra prudente. Una cuenta remunerada puede dar un 1-3 % y los fondos indexados han dado históricamente más, pero con altibajos y sin garantías.",
      },
    ],
    related: ["calculadora-prestamo", "calculadora-porcentajes", "dividir-gastos"],
    category: "FinanceApplication",
  },
  {
    slug: "calculadora-vencimiento-facturas",
    name: "Vencimientos y días",
    emoji: "📅",
    color: "from-sky-500 to-cyan-400",
    h1: "Calculadora de vencimiento de facturas y días entre fechas",
    metaTitle: "Calculadora de vencimiento de facturas y días entre fechas",
    description:
      "Calcula cuándo vence una factura a 15, 30, 60 o 90 días (naturales o laborables) y cuántos días hay entre dos fechas. Gratis y sin registro.",
    lead: "Cuándo vence una factura y cuántos días hay entre dos fechas.",
    steps: [
      "Elige la fecha de la factura y el plazo de pago.",
      "Marca si quieres contar solo días laborables.",
      "Para contar días, elige las dos fechas.",
    ],
    body: [
      {
        h: "Plazos de pago en España",
        p: [
          "La ley de morosidad fija un plazo máximo de pago de 60 días naturales entre empresas y autónomos, y de 30 días para las administraciones públicas.",
          "Si no se pacta otro plazo, el general es de 30 días. Pasado el vencimiento, puedes reclamar intereses de demora.",
        ],
      },
    ],
    faqs: [
      {
        q: "¿Los días laborables incluyen festivos?",
        a: "La calculadora excluye sábados y domingos, pero no los festivos, porque cambian según la comunidad y el municipio.",
      },
    ],
    related: ["calculadora-factura-irpf", "calculadora-iva", "calculadora-precio-hora-autonomo"],
    category: "BusinessApplication",
  },
  {
    slug: "calculadora-intereses-demora",
    name: "Intereses de demora",
    emoji: "⏰",
    color: "from-rose-500 to-orange-400",
    h1: "Calculadora de intereses de demora de una factura",
    metaTitle: "Calculadora de intereses de demora 2026 por factura impagada (Ley 3/2004)",
    description:
      "Calcula cuánto puedes reclamar a un cliente que te paga tarde: intereses de demora al 10,40 % y 40 € de costes de cobro según la Ley 3/2004. Gratis y sin registro.",
    lead: "Cuánto puedes reclamar a una empresa o autónomo que te paga tarde.",
    steps: [
      "Escribe el importe de la factura, con IVA.",
      "Elige la fecha de vencimiento y la de pago (o hoy, si aún no te ha pagado).",
      "Mira cuánto suman los intereses y los 40 € de costes de cobro.",
    ],
    body: [
      {
        h: "Qué dice la ley de morosidad",
        p: [
          "La Ley 3/2004 de lucha contra la morosidad se aplica a las facturas entre empresas y autónomos. Si tu cliente paga después del vencimiento, debe intereses de demora desde el día siguiente, sin que tengas que avisarle antes.",
          "Además, puedes reclamar una indemnización fija de 40 € por los costes de cobro de cada factura, y otros gastos de cobro que puedas justificar.",
        ],
      },
      {
        h: "Cuál es el tipo de interés",
        p: [
          "Es el tipo del Banco Central Europeo más 8 puntos. El Tesoro lo publica en el BOE cada semestre: en el segundo semestre de 2026 es el 10,40 % (en el primero fue el 10,15 %).",
          "Los intereses se calculan por días: importe × tipo × días de retraso ÷ 365. Con un particular no se aplica esta ley, sino el interés legal del dinero.",
        ],
      },
      {
        h: "Cómo cobrar sin tener que llamar",
        p: [
          "Lo que mejor funciona es avisar pronto y con constancia. Con Masquedf, cuando una factura vence sin cobrar, tu cliente recibe tres avisos por email cada vez más firmes, con el enlace para pagar, y tienes lista la carta de reclamación en PDF con estos intereses.",
        ],
      },
    ],
    faqs: [
      { q: "¿Tengo que avisar a mi cliente para cobrar intereses?", a: "No. Entre empresas y autónomos, los intereses se deben automáticamente desde el día siguiente al vencimiento. Aun así, conviene reclamarlos por escrito." },
      { q: "¿Los 40 € son por cada factura?", a: "Sí, la indemnización de 40 € por costes de cobro es por cada factura pagada tarde, aunque sean del mismo cliente." },
      { q: "¿Y si mi cliente es un particular?", a: "La ley de morosidad no se aplica a los consumidores. Puedes reclamar la factura y, si llegas a juicio, el interés legal del dinero (3,25 % en 2026), pero no los 40 €." },
      { q: "¿Se calcula sobre el total con IVA?", a: "Se calcula sobre lo que te deben, que normalmente es el total de la factura con IVA. Si tienes dudas en tu caso, consúltalo con tu gestoría." },
    ],
    related: ["calculadora-vencimiento-facturas", "generador-facturas", "calculadora-factura-irpf"],
    category: "BusinessApplication",
  },
  {
    slug: "calculadora-recargo-fuera-de-plazo",
    name: "Recargo fuera de plazo",
    emoji: "⌛",
    color: "from-amber-500 to-red-400",
    h1: "Calculadora del recargo por presentar fuera de plazo",
    metaTitle: "Recargo por presentar el 303 o el 130 fuera de plazo: calculadora",
    description:
      "Calcula el recargo por presentar tarde el modelo 303, 130, 111 o 115 sin requerimiento de Hacienda: 1 % más 1 % por mes, 15 % tras un año, y la reducción del 25 %.",
    lead: "Cuánto pagas de más si presentas un modelo de Hacienda tarde, antes de que te lo reclamen.",
    steps: [
      "Escribe lo que te sale a ingresar en el modelo.",
      "Elige el último día del plazo y el día en que lo presentas.",
      "Mira el recargo y cuánto se queda si lo pagas a tiempo.",
    ],
    body: [
      {
        h: "Cómo se calcula el recargo",
        p: [
          "Si presentas una autoliquidación tarde pero antes de que Hacienda te lo requiera, no hay sanción: hay un recargo (artículo 27 de la Ley General Tributaria). Es del 1 % más otro 1 % por cada mes completo de retraso.",
          "Si han pasado más de 12 meses, el recargo es del 15 % y además se cobran intereses de demora desde el día siguiente a esos 12 meses.",
        ],
      },
      {
        h: "La reducción del 25 %",
        p: [
          "El recargo se reduce un 25 % si pagas a la vez el importe del modelo y, después, el recargo en el plazo que indique la carta de pago. Por eso conviene presentar y pagar en cuanto te des cuenta.",
          "Si Hacienda ya te ha enviado un requerimiento, ya no se aplica este recargo sino una sanción, que es más cara.",
        ],
      },
      {
        h: "Para que no te vuelva a pasar",
        p: [
          "Masquedf te recuerda por email los plazos de cada trimestre y te dice en tu panel cuánto apartar para el IVA y el IRPF, con el resumen del 303 y el 130 listo para tu gestoría.",
        ],
      },
    ],
    faqs: [
      { q: "¿Y si el modelo me sale a devolver o a cero?", a: "No hay recargo, porque no hay importe a ingresar. Presentar tarde una declaración sin ingreso puede suponer una multa fija (de 100 € si lo haces sin requerimiento), así que preséntala igualmente cuanto antes." },
      { q: "¿Cuenta el mes completo desde el fin del plazo?", a: "Sí. Si el plazo acababa el 20 de octubre, el primer mes completo se cumple el 20 de noviembre. Antes de eso, el recargo es del 1 %." },
      { q: "¿Es lo mismo que una sanción?", a: "No. El recargo se aplica cuando presentas tarde por tu cuenta. Si Hacienda te lo reclama antes, es una sanción, que suele empezar en el 50 % de lo que dejaste de ingresar." },
      { q: "¿Puedo aplazar el pago?", a: "Sí, puedes pedir un aplazamiento al presentar el modelo. Pero la reducción del 25 % del recargo solo se mantiene si el aplazamiento tiene garantía de aval o seguro de caución y pagas en sus plazos." },
    ],
    related: ["calculadora-modelo-303", "calculadora-modelo-130", "calendario-fiscal-autonomos"],
    category: "FinanceApplication",
  },
  {
    slug: "generador-qr",
    name: "Generador de QR",
    emoji: "▦",
    color: "from-slate-700 to-slate-500",
    h1: "Generador de códigos QR gratis",
    metaTitle: "Generador de QR gratis: wifi, WhatsApp, enlace, contacto (sin marca de agua)",
    description:
      "Crea códigos QR gratis para tu wifi, WhatsApp, web, email o tarjeta de contacto. Elige colores y descárgalo en PNG o SVG. Sin registro y sin caducidad.",
    lead: "Para tu wifi, tu WhatsApp, tu web o tu tarjeta de contacto. Sin marca de agua y sin caducidad.",
    steps: [
      "Elige qué quieres compartir: enlace, wifi, contacto, WhatsApp, email o texto.",
      "Rellena los datos y elige los colores.",
      "Descarga tu QR en PNG o SVG e imprímelo donde quieras.",
    ],
    body: [
      {
        h: "QR que no caducan",
        p: [
          "Muchos generadores crean QR «dinámicos» que pasan por sus servidores y dejan de funcionar si no pagas. Estos QR son estáticos: los datos van dentro del propio código, así que funcionan para siempre.",
          "El QR del wifi es perfecto para tu local, tu oficina o tu casa: tus clientes o invitados se conectan sin tener que escribir la contraseña.",
        ],
      },
    ],
    faqs: [
      {
        q: "¿Los QR caducan?",
        a: "No. Son QR estáticos y funcionan para siempre, aunque no vuelvas a entrar en la web.",
      },
      {
        q: "¿Se envían mis datos a algún servidor?",
        a: "No. El QR se genera en tu propio navegador.",
      },
    ],
    related: ["generador-contrasenas", "dividir-gastos", "calculadora-iva"],
    category: "UtilitiesApplication",
  },
  {
    slug: "generador-contrasenas",
    name: "Generador de contraseñas",
    emoji: "🔑",
    color: "from-emerald-600 to-lime-500",
    h1: "Generador de contraseñas seguras",
    metaTitle: "Generador de contraseñas seguras y frases fáciles de recordar",
    description:
      "Crea contraseñas seguras o frases fáciles de recordar al instante. Elige longitud y símbolos y comprueba su fortaleza. Se generan en tu dispositivo.",
    lead: "Contraseñas imposibles de adivinar, o frases fáciles de recordar.",
    steps: [
      "Elige contraseña aleatoria o frase de palabras.",
      "Ajusta la longitud y los tipos de caracteres.",
      "Cópiala con un toque.",
    ],
    body: [
      {
        h: "Qué hace segura a una contraseña",
        p: [
          "Lo que más importa es la longitud y que sea aleatoria. Una contraseña de 16 caracteres mezclados o una frase de 5 palabras al azar es muchísimo más segura que «Madrid2024!».",
          "Usa una contraseña distinta en cada servicio y guárdalas en un gestor de contraseñas. Las contraseñas se generan con el generador criptográfico de tu navegador y nunca salen de tu dispositivo.",
        ],
      },
    ],
    faqs: [
      {
        q: "¿Guardáis las contraseñas que genero?",
        a: "No. Se crean en tu navegador y no se envían a ningún servidor.",
      },
    ],
    related: ["generador-qr", "dividir-gastos", "calculadora-porcentajes"],
    category: "UtilitiesApplication",
  },
  {
    slug: "dividir-gastos",
    name: "Dividir gastos",
    emoji: "👥",
    color: "from-orange-500 to-amber-400",
    h1: "Calculadora para dividir gastos entre amigos",
    metaTitle: "Dividir gastos entre amigos: quién debe a quién (viajes, cenas, pisos)",
    description:
      "Apunta quién pagó qué en un viaje, una cena o un piso compartido y descubre quién debe a quién con el mínimo de pagos. Gratis y sin registro.",
    lead: "Viajes, cenas o pisos compartidos: quién debe a quién, con el mínimo de pagos.",
    steps: [
      "Añade a las personas.",
      "Apunta cada gasto, quién lo pagó y entre quiénes se reparte.",
      "Mira el resumen de pagos y compártelo por WhatsApp.",
    ],
    body: [
      {
        h: "Cuentas claras con el mínimo de transferencias",
        p: [
          "La calculadora suma lo que ha pagado cada persona, lo compara con lo que le toca y propone la forma de saldar las cuentas con el menor número de pagos posible.",
          "Los datos se guardan solo en tu navegador, así que puedes ir apuntando gastos durante todo el viaje.",
        ],
      },
    ],
    faqs: [
      {
        q: "¿Puedo repartir un gasto solo entre algunas personas?",
        a: "Sí. En cada gasto eliges entre quiénes se reparte.",
      },
      {
        q: "¿Los demás tienen que instalar algo?",
        a: "No. Puedes copiar el resumen y enviarlo por WhatsApp.",
      },
    ],
    related: ["calculadora-porcentajes", "generador-qr", "calculadora-interes-compuesto"],
    category: "UtilitiesApplication",
  },
  {
    slug: "calculadora-modelo-303",
    name: "Calculadora modelo 303",
    emoji: "🧮",
    color: "from-indigo-500 to-blue-400",
    h1: "Calculadora del modelo 303: el IVA de tu trimestre",
    metaTitle: "Calculadora modelo 303 (2027): cuánto IVA pagar este trimestre, plazos, casillas y ejemplos",
    description:
      "Calcula tu modelo 303: IVA repercutido al 21, 10 y 4 %, menos el soportado y lo que tengas a compensar. Con plazos de 2027, casillas principales y ejemplos. Gratis.",
    lead: "Sabe cuánto IVA vas a pagar este trimestre, y hasta cuándo tienes, antes de presentar el 303.",
    steps: [
      "Escribe las bases (sin IVA) de lo que has facturado en el trimestre, según el tipo de IVA.",
      "Añade el IVA de tus facturas de gastos del negocio.",
      "Si tenías importes a compensar de otros trimestres, escríbelos.",
      "Elige el trimestre: verás el resultado, el plazo y en qué se va el IVA que has cobrado.",
    ],
    body: [
      {
        h: "Cómo se calcula el modelo 303",
        p: [
          "El 303 es la declaración trimestral del IVA. Se resta el IVA que has pagado en tus gastos del negocio (soportado) al IVA que has cobrado a tus clientes (repercutido). Si sale positivo, lo ingresas a Hacienda; si sale negativo, lo compensas en los siguientes trimestres o pides la devolución en el último.",
          "Fórmula: resultado = IVA repercutido − IVA soportado deducible − cuotas a compensar de trimestres anteriores.",
        ],
      },
      {
        h: "Ejemplo paso a paso",
        p: [
          "En el trimestre has facturado 6.000 € de base al 21 %: has cobrado 1.260 € de IVA. En tus gastos (software, material, gestoría) has pagado 420 € de IVA con factura completa.",
          "Resultado: 1.260 € − 420 € = 840 € a ingresar. Si en el trimestre anterior te hubiera salido −200 €, ahora pagarías 640 €.",
        ],
      },
      {
        h: "Plazos del modelo 303 en 2027",
        p: [
          "4.º trimestre de 2026: del 1 de enero al 1 de febrero de 2027 (el 30 de enero cae en sábado). 1.er trimestre: del 1 al 20 de abril. 2.º trimestre: del 1 al 20 de julio. 3.er trimestre: del 1 al 20 de octubre.",
          "Si domicilias el pago, el plazo termina 5 días antes. Si se te pasa, presenta cuanto antes: el recargo empieza en el 1 % más un 1 % por cada mes completo de retraso.",
        ],
      },
      {
        h: "Casillas principales del modelo 303",
        p: [
          "IVA devengado (lo que cobras): casillas 01-03 para el 4 %, 04-06 para el 10 % y 07-09 para el 21 % (base, tipo y cuota). La casilla 27 suma todo el IVA devengado.",
          "IVA deducible (lo que pagas): casillas 28 y 29 para las compras y gastos corrientes, y 30 y 31 para los bienes de inversión. La casilla 45 suma todo lo deducible y la 46 es la diferencia.",
          "Compensación y resultado: en la 110 aparecen las cuotas pendientes de compensar de otros trimestres, en la 78 lo que aplicas ahora, y la 71 es el resultado final de la liquidación.",
        ],
      },
      {
        h: "Qué IVA puedes deducirte",
        p: [
          "Solo el de gastos relacionados con tu actividad y con factura completa a tu nombre: material, software, gestoría, suministros afectos, publicidad, equipos… Los tickets simplificados no sirven para deducir el IVA.",
          "No suelen ser deducibles el IVA de comidas y regalos sin relación clara con la actividad, ni el 100 % del coche si también lo usas para tu vida personal (Hacienda acepta, como norma general, el 50 %).",
        ],
      },
      {
        h: "Quién no presenta el modelo 303",
        p: [
          "Los autónomos con actividades exentas de IVA (muchos sanitarios, formación reglada, seguros) no presentan el 303 si toda su actividad está exenta. Tampoco los que están en recargo de equivalencia (comercio minorista): sus proveedores ya les cobran el IVA y el recargo.",
        ],
      },
    ],
    examples: {
      h: "Ejemplos de resultado del 303 en un trimestre",
      head: ["Caso", "IVA cobrado", "IVA de gastos", "A compensar", "Resultado"],
      rows: [
        ["Diseñador: 6.000 € al 21 %", "1.260 €", "420 €", "0 €", "840 € a ingresar"],
        ["Bar: 15.000 € al 10 %", "1.500 €", "900 €", "0 €", "600 € a ingresar"],
        ["Mixto: 4.000 € al 21 % + 2.000 € al 10 %", "1.040 €", "300 €", "0 €", "740 € a ingresar"],
        ["Trimestre con compra de equipo: 3.000 € al 21 %", "630 €", "1.100 €", "0 €", "−470 € a compensar"],
        ["Trimestre siguiente: 5.000 € al 21 %", "1.050 €", "250 €", "470 €", "330 € a ingresar"],
      ],
      note: "Cálculos orientativos. Prueba con tus cifras en la calculadora de arriba.",
    },
    faqs: [
      {
        q: "¿Cuándo se presenta el modelo 303?",
        a: "Del 1 al 20 de abril (1T), julio (2T) y octubre (3T), y del 1 al 30 de enero (4T). Si el último día cae en fin de semana, pasa al lunes. Si domicilias el pago, el plazo termina 5 días antes.",
      },
      {
        q: "¿Qué pasa si me sale negativo?",
        a: "Puedes dejarlo a compensar en los siguientes trimestres. En el 4.º trimestre puedes elegir entre compensar o pedir la devolución.",
      },
      {
        q: "¿Tengo que presentar el 303 si no he facturado nada?",
        a: "Sí. Si estás dado de alta en IVA, presentas el 303 aunque el trimestre salga a cero (declaración «sin actividad»).",
      },
      {
        q: "¿Puedo deducir el IVA de un ticket?",
        a: "No. Para deducir el IVA necesitas una factura completa con tus datos (nombre y NIF). Pide siempre factura a nombre de tu actividad.",
      },
      {
        q: "¿Qué pasa si presento el 303 fuera de plazo?",
        a: "Si lo presentas tú antes de que Hacienda te requiera, pagas un recargo del 1 % más un 1 % por cada mes completo de retraso durante el primer año, sin sanción. Pasados 12 meses, el recargo es del 15 % más intereses de demora.",
      },
      {
        q: "¿Qué diferencia hay entre el 303 y el 390?",
        a: "El 303 es la declaración trimestral en la que pagas o compensas el IVA. El 390 es el resumen anual informativo, que se presenta en enero junto con el 303 del 4.º trimestre (salvo exoneraciones).",
      },
      {
        q: "¿Esta calculadora presenta el modelo?",
        a: "No. Te da el resultado orientativo para que sepas cuánto apartar. La presentación se hace en la sede de la Agencia Tributaria o a través de tu gestoría.",
      },
    ],
    links: [
      { href: "/guias/modelo-303-paso-a-paso", label: "Guía: modelo 303 paso a paso" },
      { href: "/guias/presentar-303-fuera-de-plazo", label: "Guía: presentar el 303 fuera de plazo" },
      { href: "/guias/modelo-390-resumen-anual-iva", label: "Guía: modelo 390, resumen anual del IVA" },
      { href: "/herramientas-gratis/calculadora-recargo-fuera-de-plazo", label: "Calculadora de recargo fuera de plazo" },
      { href: "/herramientas-gratis/calendario-fiscal-autonomos", label: "Calendario fiscal 2027" },
      { href: "/plantillas/libro-ingresos-gastos-excel", label: "Plantilla Excel: libro de ingresos y gastos con resumen del 303" },
    ],
    related: ["calculadora-modelo-130", "calculadora-iva", "calculadora-factura-irpf"],
    category: "FinanceApplication",
  },
  {
    slug: "calculadora-modelo-130",
    name: "Calculadora modelo 130",
    emoji: "📑",
    color: "from-teal-500 to-emerald-400",
    h1: "Calculadora del modelo 130: tu pago trimestral de IRPF",
    metaTitle: "Calculadora modelo 130 gratis: pago fraccionado del IRPF de autónomos",
    description:
      "Calcula tu modelo 130: el 20 % de tu rendimiento neto acumulado menos retenciones y pagos anteriores, con la deducción por rendimientos bajos. Gratis.",
    lead: "Cuánto IRPF adelantas este trimestre, paso a paso y sin sustos.",
    steps: [
      "Escribe tus ingresos y gastos deducibles acumulados desde el 1 de enero.",
      "Añade las retenciones que te han hecho y lo que pagaste en los 130 anteriores del año.",
      "Si el año pasado ganaste menos de 12.000 €, elige tu tramo para aplicar la deducción.",
    ],
    body: [
      {
        h: "Cómo funciona el modelo 130",
        p: [
          "Los autónomos en estimación directa adelantan cada trimestre el 20 % de su beneficio (ingresos menos gastos deducibles). El cálculo es acumulado: siempre se tiene en cuenta todo el año hasta ese trimestre y se restan los pagos ya hechos en los anteriores y las retenciones de tus facturas.",
          "Si al menos el 70 % de tus ingresos del año anterior llevaron retención, no estás obligado a presentarlo.",
        ],
      },
      {
        h: "Deducción por rendimientos bajos",
        p: [
          "Si tu rendimiento neto del año anterior fue de 12.000 € o menos, puedes restar hasta 100 € por trimestre (artículo 110.3.c del Reglamento del IRPF): 100 € hasta 9.000 €, 75 € hasta 10.000 €, 50 € hasta 11.000 € y 25 € hasta 12.000 €.",
        ],
      },
    ],
    faqs: [
      {
        q: "¿Qué pasa si me sale negativo?",
        a: "Lo presentas con resultado cero y no pagas nada. Esos importes negativos no se devuelven, pero el cálculo acumulado del siguiente trimestre ya los tiene en cuenta.",
      },
      {
        q: "¿La cuota de autónomos es un gasto deducible?",
        a: "Sí. La cuota de la Seguridad Social del autónomo se incluye en los gastos deducibles.",
      },
      {
        q: "¿Cuándo se presenta?",
        a: "En los mismos plazos que el 303: del 1 al 20 de abril, julio y octubre, y del 1 al 30 de enero.",
      },
    ],
    related: ["calculadora-modelo-303", "calculadora-factura-irpf", "calculadora-precio-hora-autonomo"],
    category: "FinanceApplication",
  },
  {
    slug: "comprimir-imagenes",
    name: "Comprimir imágenes",
    emoji: "🖼",
    color: "from-pink-500 to-rose-400",
    h1: "Comprimir y redimensionar imágenes online",
    metaTitle: "Comprimir imágenes gratis: reduce el peso de JPG, PNG y WebP",
    description:
      "Reduce el peso de tus fotos y conviértelas a JPG, WebP o PNG, de una en una o hasta 50 a la vez. Sin subirlas a ningún servidor, gratis y sin registro.",
    lead: "Fotos más ligeras para tu web, tu tienda o para enviarlas por email, sin perder calidad visible.",
    steps: [
      "Arrastra tus imágenes (hasta 50 a la vez).",
      "Elige el formato, la calidad y el tamaño máximo.",
      "Descárgalas ya comprimidas.",
    ],
    body: [
      {
        h: "Imágenes ligeras, web más rápida",
        p: [
          "Las fotos del móvil pesan varios megas. Reducirlas a 1920 px y guardarlas en WebP suele bajar su peso más de un 80 % sin que se note la diferencia, y tu web carga mucho más rápido (algo que Google también tiene en cuenta).",
          "Todo se hace en tu navegador: tus fotos no se suben a ningún servidor.",
        ],
      },
    ],
    faqs: [
      {
        q: "¿Mis fotos se suben a internet?",
        a: "No. Se procesan en tu propio dispositivo y nunca salen de él.",
      },
      {
        q: "¿Qué formato elijo?",
        a: "WebP para la web (el más ligero), JPG si lo vas a enviar o imprimir y PNG si necesitas transparencia.",
      },
    ],
    related: ["video-a-mp3", "generador-qr", "generador-contrasenas"],
    category: "UtilitiesApplication",
  },
  {
    slug: "video-a-mp3",
    name: "Vídeo a MP3",
    emoji: "🎵",
    color: "from-purple-500 to-violet-400",
    h1: "Convertir vídeo a MP3 online",
    metaTitle: "Convertir vídeo a MP3 gratis: saca el audio de MP4, MOV o WEBM",
    description:
      "Extrae el audio de un vídeo MP4, MOV o WEBM y descárgalo en MP3, recortando el trozo que quieras. También puedes grabar tu voz. Gratis y sin subir nada.",
    lead: "Saca el audio de cualquier vídeo y recórtalo, sin instalar nada.",
    steps: [
      "Elige el vídeo (MP4, MOV, WEBM…) o graba con el micrófono.",
      "Recorta el principio y el final si quieres.",
      "Descarga el MP3.",
    ],
    body: [
      {
        h: "Sin subir tus vídeos a ningún sitio",
        p: [
          "La mayoría de conversores online suben tu vídeo a sus servidores. Aquí el audio se extrae en tu propio navegador, así que es más rápido y privado, y funciona con archivos de hasta 500 MB.",
          "Es útil para quedarte con el audio de una reunión, un webinar, una entrevista o una nota de voz grabada en vídeo.",
        ],
      },
    ],
    faqs: [
      {
        q: "¿Qué formatos de vídeo acepta?",
        a: "Los que pueda leer tu navegador: normalmente MP4, MOV, WEBM, M4A, WAV y OGG.",
      },
      {
        q: "¿Puedo bajar audio de YouTube?",
        a: "No. La herramienta trabaja con archivos que tengas en tu dispositivo.",
      },
    ],
    related: ["comprimir-imagenes", "generador-qr", "generador-contrasenas"],
    category: "UtilitiesApplication",
  },
  {
    slug: "calculadora-cuota-autonomos",
    name: "Cuota de autónomos 2027",
    emoji: "🧾",
    color: "from-orange-500 to-amber-400",
    h1: "Calculadora de la cuota de autónomos 2027 por ingresos reales",
    metaTitle: "Calculadora cuota de autónomos 2027: tu tramo, base y cuota según lo que ganas (tabla)",
    description:
      "Calcula tu cuota de autónomos 2027 según tus ingresos reales: tramo, base mínima y cuota mensual. Con la tabla de los 15 tramos, tarifa plana, regularización y ejemplos.",
    lead: "Escribe lo que ganas al mes y te decimos tu tramo, tu base y tu cuota de 2027, y cuánto te falta para cambiar de tramo.",
    steps: [
      "Calcula lo que ganas al mes de media: ingresos menos gastos del negocio.",
      "Escríbelo en la calculadora.",
      "Verás tu tramo, la base mínima y la cuota que pagarás cada mes.",
      "En la escala de tramos ves dónde estás; pulsa otro tramo para ver su cuota.",
    ],
    body: [
      {
        h: "Cómo se calcula la cuota de autónomos en 2027",
        p: [
          "Desde 2023 se cotiza según los rendimientos netos reales. Para 2027 se mantienen las bases de cotización de los 15 tramos de 2025 y 2026, y solo sube un poco el tipo por el Mecanismo de Equidad Intergeneracional (MEI), hasta el 31,6 %. Por eso las cuotas suben unos céntimos: la mínima pasa de 205,88 € a unos 206,53 € al mes.",
          "Al rendimiento neto (ingresos menos gastos) se le resta un 7 % por gastos genéricos. Con ese importe se busca tu tramo, y la cuota es el 31,6 % de la base mínima de ese tramo. Puedes elegir una base más alta si quieres cotizar más.",
        ],
      },
      {
        h: "Ejemplo paso a paso",
        p: [
          "Facturas 2.500 € al mes sin IVA y tienes 500 € de gastos del negocio: tu rendimiento neto es 2.000 €. Le restas el 7 % de gastos genéricos (140 €) y te quedan 1.860 € de rendimiento computable.",
          "1.860 € está entre 1.850 € y 2.030 €, así que te corresponde el tramo 8, con una base mínima de 1.209,15 €. Tu cuota es 1.209,15 € × 31,6 % = 382,09 € al mes, unos 4.585 € al año.",
        ],
      },
      {
        h: "Qué gastos cuentan para el rendimiento neto",
        p: [
          "Restas los gastos deducibles de tu actividad: material, software, local, suministros en la parte afectada, gestoría, publicidad, desplazamientos de trabajo, amortizaciones… La propia cuota de autónomos no se resta para buscar el tramo.",
          "Si eres autónomo societario (administrador de una sociedad), la deducción por gastos genéricos es del 3 % en lugar del 7 %, y la base mínima no puede ser inferior a la del tramo 1 de la tabla general.",
        ],
      },
      {
        h: "La regularización",
        p: [
          "Al principio eliges tu tramo con una previsión. Cuando Hacienda conoce tus ingresos reales del año, la Seguridad Social regulariza: te devuelve lo que pagaste de más o te reclama la diferencia. Puedes cambiar de tramo hasta 6 veces al año.",
          "Si tus ingresos cambian mucho a lo largo del año, conviene ajustar el tramo en la sede de la Seguridad Social (Importass) para que la regularización no te dé un susto.",
        ],
      },
      {
        h: "Tarifa plana de 80 €",
        p: [
          "Si te das de alta por primera vez o no has sido autónomo en los 2 años anteriores (3 si ya disfrutaste de la tarifa plana), pagas 80 € al mes durante los primeros 12 meses, sea cual sea tu tramo. Puedes alargarla otros 12 meses si tus rendimientos del primer año quedan por debajo del salario mínimo.",
        ],
      },
      {
        h: "La cuota es deducible en el IRPF",
        p: [
          "Todo lo que pagas de cuota de autónomos es gasto deducible de tu actividad: reduce tu rendimiento neto en la renta y en los pagos del modelo 130. Para saber lo que te queda limpio después de cuota e IRPF, usa la calculadora de sueldo neto de autónomo.",
        ],
      },
    ],
    examples: {
      h: "Tabla de tramos y cuotas de autónomos 2027",
      intro: "Rendimiento computable al mes (ingresos − gastos − 7 %), base mínima de cada tramo y cuota mensual con el tipo del 31,6 %.",
      head: ["Tramo", "Rendimiento al mes", "Base mínima", "Cuota mensual"],
      rows: TRAMOS.map((t, i) => [
        `${i + 1} (${t.tabla})`,
        i === 0 ? `hasta ${eur2(t.hasta)}` : t.hasta === Infinity ? `más de ${eur2(TRAMOS[i - 1].hasta)}` : `${eur2(TRAMOS[i - 1].hasta)} – ${eur2(t.hasta)}`,
        eur2(t.base),
        eur2(cuotaTramo(t.base)),
      ]),
      note: "Cuotas mínimas estimadas con las bases vigentes y el tipo de 2027. Si eliges una base mayor, la cuota sube en proporción.",
    },
    faqs: [
      {
        q: "¿Cuánto paga un autónomo en 2027?",
        a: "Depende de lo que gane. La cuota mínima va de unos 206,53 € al mes (rendimientos de hasta 670 €) a unos 609,28 € (más de 6.000 €). Los nuevos autónomos pagan 80 € con la tarifa plana.",
      },
      {
        q: "¿Existe la tarifa plana en 2027?",
        a: "Sí. Los nuevos autónomos pagan 80 € al mes durante los primeros 12 meses, ampliables otros 12 si sus ingresos quedan por debajo del salario mínimo.",
      },
      {
        q: "¿Qué cuenta como rendimiento neto?",
        a: "Tus ingresos de la actividad menos los gastos deducibles, sin contar la propia cuota de autónomos, y después se resta el 7 % de gastos genéricos (3 % si eres autónomo societario).",
      },
      {
        q: "¿Qué pasa si elijo un tramo más bajo del que me toca?",
        a: "Al regularizar, la Seguridad Social te reclamará la diferencia. Si eliges uno más alto, te devolverá lo que pagaste de más.",
      },
      {
        q: "¿Cuántas veces puedo cambiar de tramo?",
        a: "Hasta 6 veces al año. El cambio tiene efecto el mes siguiente según el plazo en que lo solicites.",
      },
      {
        q: "¿Se paga cuota si no facturo nada un mes?",
        a: "Sí. Mientras estés de alta pagas al menos la cuota del tramo 1. La cuota se calcula con la media del año, no mes a mes.",
      },
      {
        q: "¿Es una cifra oficial?",
        a: "Es una estimación con las bases mínimas y el tipo publicados. La cuota exacta la fija la Seguridad Social, y puede variar si eliges una base superior a la mínima.",
      },
    ],
    links: [
      { href: "/cuota-autonomos", label: "Cuota de autónomos según lo que ganas (tabla por importe)" },
      { href: "/cuota-autonomos/gano-1500-euros", label: "Cuota si gano 1.500 € al mes" },
      { href: "/cuota-autonomos/gano-2000-euros", label: "Cuota si gano 2.000 € al mes" },
      { href: "/herramientas-gratis/calculadora-sueldo-neto-autonomo", label: "Sueldo neto de autónomo tras cuota e IRPF" },
      { href: "/estudios/sueldo-neto-autonomos-2027", label: "Estudio: cuánto le queda neto a un autónomo en 2027" },
      { href: "/plantillas/hucha-impuestos-excel", label: "Plantilla Excel: hucha de impuestos" },
    ],
    related: ["calculadora-sueldo-neto-autonomo", "calculadora-modelo-130", "calendario-fiscal-autonomos"],
    category: "FinanceApplication",
  },
  {
    slug: "calculadora-sueldo-neto-autonomo",
    name: "Sueldo neto de autónomo",
    emoji: "💶",
    color: "from-green-600 to-emerald-400",
    h1: "Calculadora del sueldo neto de un autónomo",
    metaTitle: "Calculadora sueldo neto autónomo: cuánto te queda limpio al mes",
    description:
      "Descubre cuánto te queda limpio como autónomo después de gastos, cuota de autónomos e IRPF. Introduce lo que facturas al año y lo verás al momento.",
    lead: "De lo que facturas a lo que te queda en el bolsillo, paso a paso.",
    steps: [
      "Escribe lo que facturas al año, sin IVA.",
      "Añade tus gastos del negocio.",
      "La cuota de autónomos se calcula sola según tu tramo, o escribe la tuya.",
    ],
    body: [
      {
        h: "Del bruto al neto de un autónomo",
        p: [
          "A lo que facturas se le restan los gastos del negocio y la cuota de autónomos: eso es tu rendimiento neto. Sobre él se paga el IRPF, que se va adelantando con el modelo 130 o con las retenciones de tus facturas y se ajusta en la Renta.",
          "La calculadora aplica la escala general del IRPF (estatal más una autonómica media), el mínimo personal y la reducción del 5 % de gastos de difícil justificación de la estimación directa simplificada. El resultado es orientativo: tu IRPF real depende de tu comunidad autónoma y tu situación familiar.",
        ],
      },
      {
        h: "La cuota de autónomos en 2027",
        p: [
          "Desde 2023 la cuota depende de lo que ganas de verdad: tus ingresos menos tus gastos, menos un 7 % de gastos genéricos. Con ese rendimiento mensual eliges un tramo y cada tramo tiene una base mínima sobre la que pagas el 31,6 %.",
          "Si ganas menos de lo previsto, puedes cambiar de tramo hasta seis veces al año, y al final del año la Seguridad Social regulariza: te devuelve lo que pagaste de más o te reclama la diferencia. Si te das de alta por primera vez, la tarifa plana es de 80 € al mes durante el primer año.",
        ],
      },
      {
        h: "Cuánto apartar de cada factura",
        p: [
          "Un truco sencillo: cuando cobres una factura, aparta enseguida el IVA (no es tuyo) y un porcentaje para el IRPF. Con la tabla de abajo puedes ver qué parte de lo que facturas se va en cuota e impuestos según lo que ingresas.",
          "Si tus clientes son empresas y te retienen el 15 % (o el 7 % los tres primeros años), parte del IRPF ya está pagado y en la Renta solo ajustas la diferencia.",
        ],
      },
    ],
    examples: {
      h: "Lo que le queda limpio a un autónomo según lo que factura",
      intro: "Con unos gastos del 10 % de lo que facturas, cuota de autónomos de su tramo e IRPF aproximado (sin hijos ni deducciones autonómicas).",
      head: ["Factura al mes", "Gastos al mes", "Cuota autónomos", "IRPF al mes", "Neto al mes"],
      rows: [1000, 1500, 2000, 2500, 3000, 4000, 5000, 6000].map((m) => {
        const c = sueldoCase(m, 10);
        return [eur0(m * 100), eur0(c.gastos / 12), eur0(c.cuota), eur0(c.irpf / 12), eur0(c.netoMensual)];
      }),
      note: "Importes sin IVA, de 2027. Cada caso tiene su página con más detalle en «Sueldo neto según lo que facturas».",
    },
    faqs: [
      {
        q: "¿Cuánto le queda limpio a un autónomo que factura 2.000 € al mes?",
        a: `Con un 10 % de gastos, unos ${eur0(sueldoCase(2000, 10).netoMensual)} al mes, después de pagar ${eur0(sueldoCase(2000, 10).cuota)} de cuota de autónomos y el IRPF. Depende de tu comunidad y tu situación familiar.`,
      },
      {
        q: "¿El IVA cuenta como ingreso?",
        a: "No. El IVA que cobras es de Hacienda: lo ingresas con el modelo 303. Por eso hay que poner los importes sin IVA.",
      },
      {
        q: "¿La cuota de autónomos se puede deducir?",
        a: "Sí. La cuota es un gasto deducible en el IRPF, por eso la calculadora la resta antes de calcular el impuesto.",
      },
      {
        q: "¿Por qué mi IRPF real puede ser distinto?",
        a: "Cada comunidad autónoma tiene su propia escala y hay deducciones por familia, vivienda o donativos. Aquí se usa una escala media y solo el mínimo personal.",
      },
      {
        q: "¿Es mejor ser autónomo o asalariado?",
        a: "Para comparar, ten en cuenta que el autónomo paga su cuota, no tiene paga extra ni vacaciones pagadas y asume sus gastos. Como orientación, para igualar un sueldo de asalariado sueles necesitar facturar bastante más que el bruto de la nómina.",
      },
    ],
    links: [
      { href: SUELDO_PATH, label: "Sueldo neto según lo que facturas (tabla completa)" },
      { href: `${SUELDO_PATH}/${sueldoSlug(2000)}`, label: "Si facturas 2.000 € al mes" },
      { href: "/cuota-autonomos", label: "Cuota de autónomos 2027 por tramos" },
      { href: "/estudios/sueldo-neto-autonomos-2027", label: "Estudio: cuánto le queda a un autónomo en 2027" },
      { href: "/guias/gastos-deducibles-autonomos", label: "Gastos que te puedes deducir" },
      { href: "/guias/renta-autonomos", label: "La Renta del autónomo" },
    ],
    related: ["calculadora-cuota-autonomos", "calculadora-precio-hora-autonomo", "calculadora-modelo-130"],
    category: "FinanceApplication",
  },
  {
    slug: "calendario-fiscal-autonomos",
    name: "Calendario fiscal",
    emoji: "📅",
    color: "from-cyan-600 to-sky-400",
    h1: "Calendario fiscal del autónomo",
    metaTitle: "Calendario fiscal autónomos: fechas de los modelos 303, 130 y la Renta",
    description:
      "Todas las fechas clave del autónomo: modelos 303 y 130 de cada trimestre, el 390 y la Renta. Añádelas a tu calendario con aviso 5 días antes. Gratis.",
    lead: "No vuelvas a pagar recargos: todas las fechas, con aviso en tu móvil.",
    steps: [
      "Elige el año.",
      "Revisa los plazos de cada trimestre.",
      "Pulsa «Añadir a mi calendario» y tendrás un aviso 5 días antes de cada fecha.",
    ],
    body: [
      {
        h: "Los plazos que no se te pueden pasar",
        p: [
          "Cada trimestre presentas el modelo 303 (IVA) y, si estás en estimación directa y no te retienen al menos el 70 % de tus ingresos, el modelo 130 (pago fraccionado del IRPF). Los plazos son del 1 al 20 de abril, julio y octubre, y del 1 al 30 de enero para el cuarto trimestre, junto con el resumen anual del IVA (390).",
          "Presentarlos fuera de plazo sin requerimiento tiene un recargo que empieza en el 1 % y sube cada mes. Si el último día cae en fin de semana, el plazo pasa al lunes siguiente.",
        ],
      },
    ],
    faqs: [
      {
        q: "¿Hay que presentar el 303 aunque no haya facturado?",
        a: "Sí, mientras estés de alta en una actividad con IVA hay que presentarlo, aunque sea con resultado cero.",
      },
      {
        q: "¿Y si tengo trabajadores o alquilo un local?",
        a: "Además tendrás el 111 (retenciones de trabajadores y profesionales) y el 115 (retenciones del alquiler), en los mismos plazos trimestrales.",
      },
    ],
    related: ["calculadora-modelo-303", "calculadora-modelo-130", "calculadora-cuota-autonomos"],
    category: "BusinessApplication",
  },
];

/** Herramientas que otras webs pueden insertar (iframe) y alto recomendado en píxeles. */
export const EMBEDDABLE: Partial<Record<FreeToolSlug, number>> = {
  "calculadora-iva": 560,
  "calculadora-factura-irpf": 640,
  "calculadora-precio-hora-autonomo": 760,
  "calculadora-margen-beneficio": 560,
  "calculadora-porcentajes": 620,
  "calculadora-modelo-303": 760,
  "calculadora-modelo-130": 820,
  "calculadora-cuota-autonomos": 620,
  "calculadora-sueldo-neto-autonomo": 640,
  "calendario-fiscal-autonomos": 760,
  "cuanto-me-queda-de-una-factura": 1100,
  "autonomo-o-asalariado": 1200,
  "calculadora-intereses-demora": 560,
  "calculadora-recargo-fuera-de-plazo": 600,
};

export const EMBED_PATH = "/embed";

export function freeTool(slug: string): FreeTool | undefined {
  return FREE_TOOLS.find((t) => t.slug === slug);
}

export const FREE_TOOLS_PATH = "/herramientas-gratis";
