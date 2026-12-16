/**
 * Guías para autónomos (blog). Atraen visitas desde Google y llevan a las
 * herramientas. Revisa las fechas y cifras cuando cambie la normativa.
 */

export type Guide = {
  slug: string;
  title: string;
  metaTitle: string;
  description: string;
  emoji: string;
  updated: string;
  minutes: number;
  intro: string;
  sections: { h: string; p?: string[]; list?: string[] }[];
  cta: { text: string; href: string; label: string };
  faqs: { q: string; a: string }[];
};

export const GUIDES_PATH = "/guias";

export const GUIDES: Guide[] = [
  {
    slug: "verifactu-autonomos",
    title: "Verifactu para autónomos: qué es, cuándo es obligatorio y qué tienes que hacer",
    metaTitle: "Verifactu autónomos: qué es y cuándo es obligatorio (julio de 2027)",
    description:
      "Qué es Verifactu, a quién afecta, las fechas vigentes (1 de enero de 2027 para sociedades y 1 de julio de 2027 para autónomos) y cómo prepararte sin agobios.",
    emoji: "🧾",
    updated: "2026-12-16",
    minutes: 6,
    intro:
      "Verifactu es el nuevo sistema de Hacienda para que los programas de facturación no permitan manipular facturas. Si haces tus facturas con un programa, te afecta. Te contamos qué es, desde cuándo es obligatorio y qué tienes que hacer, sin tecnicismos.",
    sections: [
      {
        h: "Qué es Verifactu",
        p: [
          "Es el nombre con el que se conoce el Reglamento de los sistemas informáticos de facturación (Real Decreto 1007/2023), que desarrolla la Ley Antifraude. Obliga a que los programas que emiten facturas generen, por cada factura, un registro que no se puede alterar: queda encadenado con el anterior y firmado.",
          "Los programas pueden funcionar de dos formas: en modo «VERI*FACTU», enviando cada registro a Hacienda en el momento, o guardando los registros con firma electrónica para entregarlos si Hacienda los pide. La primera opción es la más sencilla para un autónomo.",
        ],
      },
      {
        h: "Cuándo es obligatorio",
        p: [
          "Tras el último aplazamiento (Real Decreto-ley 15/2025), las fechas vigentes a diciembre de 2026 son estas:",
        ],
        list: [
          "1 de enero de 2027: empresas que tributan por el Impuesto sobre Sociedades.",
          "1 de julio de 2027: autónomos que tributan por IRPF y el resto de obligados.",
        ],
      },
      {
        h: "A quién afecta y a quién no",
        list: [
          "Afecta a los autónomos y empresas que emiten facturas con un programa o aplicación de facturación.",
          "No afecta a quienes están en el Suministro Inmediato de Información (SII).",
          "País Vasco y Navarra tienen sus propios sistemas (TicketBAI y equivalentes).",
          "Si haces las facturas a mano, en papel, no usas un sistema informático de facturación.",
        ],
      },
      {
        h: "Cómo se nota en tus facturas",
        p: [
          "Las facturas emitidas con un sistema Verifactu llevan un código QR que tu cliente puede escanear para comprobar la factura en la sede de la Agencia Tributaria y, en el modo VERI*FACTU, la leyenda «Factura verificable en la sede electrónica de la AEAT» o «VERI*FACTU».",
        ],
      },
      {
        h: "Qué tienes que hacer",
        list: [
          "Comprueba con tu proveedor de facturación que su programa cumplirá Verifactu antes de tu fecha.",
          "Si cambias de programa, hazlo con margen para no tener que aprender a toda prisa en junio de 2027.",
          "Revisa con tu gestoría si tu caso tiene alguna particularidad.",
          "Usar un programa que no cumpla puede suponer sanciones de hasta 50.000 € por ejercicio.",
        ],
      },
    ],
    cta: {
      text: "Mientras tanto, haz tus facturas y presupuestos con IVA e IRPF calculados al céntimo.",
      href: "/herramientas-gratis/generador-facturas",
      label: "Generador de facturas gratis",
    },
    faqs: [
      {
        q: "¿Verifactu es obligatorio en 2026?",
        a: "No. Con el calendario vigente, es obligatorio desde el 1 de enero de 2027 para sociedades y desde el 1 de julio de 2027 para autónomos.",
      },
      {
        q: "¿Tengo que enviar algo yo a Hacienda?",
        a: "No manualmente. Es el programa de facturación el que genera y, en modo VERI*FACTU, envía los registros automáticamente.",
      },
      {
        q: "¿Y si Hacienda vuelve a aplazarlo?",
        a: "Ya se ha aplazado dos veces. Consulta siempre la web de la Agencia Tributaria para confirmar la fecha vigente.",
      },
    ],
  },
  {
    slug: "gastos-deducibles-autonomos",
    title: "Gastos deducibles de un autónomo: la lista completa y los requisitos",
    metaTitle: "Gastos deducibles autónomos: lista completa y requisitos",
    description:
      "Qué gastos puede deducirse un autónomo en el IRPF y el IVA: cuota, suministros, dietas, móvil, vehículo, seguros… Y los requisitos para que Hacienda no te los tumbe.",
    emoji: "💸",
    updated: "2026-12-16",
    minutes: 7,
    intro:
      "Deducirte bien los gastos es la forma más sencilla y legal de pagar menos impuestos. Estos son los gastos que puedes deducirte como autónomo en estimación directa y lo que tienen que cumplir.",
    sections: [
      {
        h: "Los 4 requisitos de cualquier gasto deducible",
        list: [
          "Estar relacionado con tu actividad (afectado a ella).",
          "Estar justificado con una factura completa a tu nombre y con tu NIF. Un ticket no sirve para deducir el IVA.",
          "Estar anotado en tu libro registro de gastos.",
          "Imputarse en el periodo en el que se produce.",
        ],
      },
      {
        h: "Gastos que casi siempre puedes deducirte",
        list: [
          "La cuota de autónomos de la Seguridad Social.",
          "Gestoría, asesoría y abogados.",
          "Alquiler del local u oficina y sus suministros (luz, agua, internet).",
          "Material, herramientas y mercancía.",
          "Programas, aplicaciones y suscripciones que usas para trabajar.",
          "Publicidad, web, dominio y marketing.",
          "Formación relacionada con tu actividad.",
          "Comisiones bancarias de la cuenta del negocio e intereses de préstamos para la actividad.",
          "Amortización de ordenadores, maquinaria y otros bienes que duran más de un año.",
        ],
      },
      {
        h: "Gastos con letra pequeña",
        p: [
          "Trabajar desde casa: si tienes una parte de la vivienda afectada a la actividad (y lo has comunicado a Hacienda), puedes deducir el 30 % de la proporción de metros afectados de los suministros (luz, agua, gas, internet). Por ejemplo, con un 20 % de la casa afectado, deduces el 6 % de esas facturas.",
          "Dietas: las comidas en restaurantes cuando trabajas fuera del municipio donde vives y tienes el negocio, pagadas con tarjeta. Los límites son 26,67 € al día en España y 48,08 € en el extranjero sin pernoctar, o 53,34 € y 91,35 € si duermes fuera.",
          "Seguro de salud: hasta 500 € al año por ti, tu pareja e hijos menores de 25 años que convivan contigo (1.500 € si tienes discapacidad).",
          "Teléfono móvil: la parte que uses para el negocio. Lo prudente es deducir un porcentaje razonable.",
          "Vehículo: en el IVA, Hacienda presume un 50 % de uso profesional. En el IRPF solo es deducible si se usa exclusivamente para la actividad, salvo en profesiones como transportistas, comerciales o autoescuelas.",
        ],
      },
      {
        h: "Lo que no es deducible",
        list: [
          "Multas y recargos de Hacienda o de la Seguridad Social.",
          "Ropa de calle (sí la de trabajo o uniformes).",
          "Comidas en tu municipio o sin relación con un desplazamiento de trabajo.",
          "Gastos personales o familiares, aunque los pagues con la cuenta del negocio.",
        ],
      },
    ],
    cta: {
      text: "Calcula cuánto te queda limpio después de gastos, cuota e IRPF.",
      href: "/herramientas-gratis/calculadora-sueldo-neto-autonomo",
      label: "Calculadora de sueldo neto",
    },
    faqs: [
      {
        q: "¿Puedo deducirme un gasto con un ticket?",
        a: "Para el IRPF puede valer si demuestras que el gasto es de la actividad, pero para deducir el IVA necesitas una factura completa a tu nombre.",
      },
      {
        q: "¿La cuota de autónomos es deducible?",
        a: "Sí, es un gasto deducible en el IRPF.",
      },
      {
        q: "¿Qué pasa si me deduzco un gasto que no toca?",
        a: "En una comprobación Hacienda lo regularizará, con intereses de demora y posiblemente una sanción. Ante la duda, consulta con tu gestoría.",
      },
    ],
  },
  {
    slug: "modelo-303-paso-a-paso",
    title: "Cómo rellenar el modelo 303 paso a paso",
    metaTitle: "Cómo rellenar el modelo 303 paso a paso (guía para autónomos)",
    description:
      "Guía sencilla para presentar el modelo 303 del IVA: qué necesitas, cómo se calcula, cada paso en la sede de Hacienda y los errores más comunes.",
    emoji: "🧮",
    updated: "2026-12-16",
    minutes: 6,
    intro:
      "El 303 es la declaración trimestral del IVA. Asusta la primera vez, pero en el fondo es una resta: el IVA que has cobrado menos el IVA que has pagado. Así se presenta paso a paso.",
    sections: [
      {
        h: "Antes de empezar",
        list: [
          "Certificado digital, DNI electrónico o Cl@ve para entrar en la sede de la Agencia Tributaria.",
          "Tus facturas emitidas del trimestre: bases imponibles y cuotas de IVA, por tipo (21 %, 10 %, 4 %).",
          "Tus facturas de gastos del trimestre con el IVA soportado deducible.",
          "Si en otros trimestres te salió a compensar, ese importe.",
        ],
      },
      {
        h: "Cómo se calcula",
        p: [
          "Resultado = IVA repercutido (el que has cobrado a tus clientes) − IVA soportado deducible (el de tus gastos del negocio) − cuotas a compensar de trimestres anteriores.",
          "Si sale positivo, lo pagas. Si sale negativo, lo compensas en los trimestres siguientes y, en el cuarto trimestre, puedes elegir pedir la devolución.",
        ],
      },
      {
        h: "Paso a paso en la sede de Hacienda",
        list: [
          "Entra en sede.agenciatributaria.gob.es, busca «Modelo 303» y elige «Presentar 303 ejercicio actual».",
          "Identifícate y elige el ejercicio y el periodo (1T, 2T, 3T o 4T).",
          "En «IVA devengado», escribe la base imponible de tus ventas en la línea de cada tipo de IVA: la cuota se calcula sola.",
          "En «IVA deducible», escribe la base y la cuota del IVA de tus gastos corrientes y, aparte, de tus bienes de inversión (los que superan 3.005,06 €).",
          "Revisa el resultado y, si tenías cantidades a compensar, añádelas.",
          "Elige cómo pagar (domiciliación, cargo en cuenta con NRC o reconocimiento de deuda) o, si sale negativo, a compensar o a devolver en el 4T.",
          "Valida la declaración, corrige los avisos si los hay, firma y envía. Guarda el justificante en PDF.",
        ],
      },
      {
        h: "Errores más comunes",
        list: [
          "Deducir IVA de tickets o de facturas que no están a tu nombre.",
          "Olvidar facturas rectificativas o las facturas emitidas a clientes de otros países de la UE (van en otras casillas y en el modelo 349).",
          "Presentarlo tarde: el recargo empieza en el 1 % y sube cada mes.",
          "No presentarlo cuando no has facturado: si estás de alta, hay que presentarlo aunque sea a cero.",
        ],
      },
    ],
    cta: {
      text: "Calcula el resultado de tu 303 antes de presentarlo, en 30 segundos.",
      href: "/herramientas-gratis/calculadora-modelo-303",
      label: "Calculadora del modelo 303",
    },
    faqs: [
      {
        q: "¿Cuándo se presenta el modelo 303?",
        a: "Del 1 al 20 de abril, julio y octubre, y del 1 al 30 de enero para el cuarto trimestre. Si domicilias el pago, el plazo termina 5 días antes.",
      },
      {
        q: "¿Puedo presentarlo yo sin gestoría?",
        a: "Sí. Con certificado digital o Cl@ve lo presentas en la sede de la Agencia Tributaria. Muchos autónomos lo hacen solos cuando le pillan el truco.",
      },
    ],
  },
  {
    slug: "darse-de-alta-autonomo",
    title: "Cómo darse de alta como autónomo paso a paso en 2027",
    metaTitle: "Cómo darse de alta como autónomo en 2027: guía paso a paso",
    description:
      "Los pasos para hacerte autónomo en 2027: alta en Hacienda con el modelo 036, alta en la Seguridad Social, tarifa plana de 80 € y qué obligaciones tendrás después.",
    emoji: "🚀",
    updated: "2026-12-16",
    minutes: 6,
    intro:
      "Hacerte autónomo se puede hacer en una mañana y desde casa. Estos son los pasos, en orden, y lo que tendrás que hacer después para estar al día.",
    sections: [
      {
        h: "1. Alta en Hacienda (modelo 036)",
        p: [
          "Lo primero es la declaración censal de alta, con el modelo 036, en la sede de la Agencia Tributaria. Indicas tu actividad (el epígrafe del IAE), la fecha de inicio, el domicilio de la actividad, el régimen de IVA y el de IRPF (normalmente estimación directa simplificada).",
          "Si vas a trabajar desde casa y quieres deducir parte de los gastos de la vivienda, indica aquí el porcentaje de la vivienda que destinas a la actividad.",
        ],
      },
      {
        h: "2. Alta en la Seguridad Social (RETA)",
        p: [
          "El alta en el Régimen Especial de Trabajadores Autónomos se hace en el portal Import@ss, con certificado digital o Cl@ve. Puedes hacerla hasta 60 días antes de empezar y, como tarde, el mismo día en que empiezas a trabajar.",
          "Eliges tu base de cotización según los ingresos que prevés (luego se regulariza con los reales) y una mutua colaboradora.",
        ],
      },
      {
        h: "3. La tarifa plana de 80 €",
        p: [
          "Si es tu primera vez como autónomo, o no lo has sido en los últimos 2 años (3 si ya disfrutaste de la tarifa plana), pagas 80 € al mes durante los primeros 12 meses. Si tus ingresos del primer año quedan por debajo del salario mínimo, puedes pedir otros 12 meses. Se solicita en la propia alta.",
        ],
      },
      {
        h: "4. Licencias y trámites del local",
        p: [
          "Si abres un local, consulta en tu ayuntamiento la licencia de actividad o la declaración responsable. Si contratas trabajadores, tendrás que inscribirte como empresa en la Seguridad Social.",
        ],
      },
      {
        h: "5. Lo que tendrás que hacer después",
        list: [
          "Emitir facturas con todos los datos obligatorios y numeración correlativa.",
          "Presentar cada trimestre el modelo 303 (IVA) y, en su caso, el 130 (IRPF).",
          "Llevar los libros registro de ingresos y gastos.",
          "Presentar la declaración de la Renta cada año.",
          "Revisar tu tramo de cotización si tus ingresos cambian (puedes cambiarlo hasta 6 veces al año).",
        ],
      },
    ],
    cta: {
      text: "Calcula cuánto pagarás de cuota de autónomos según lo que ganes.",
      href: "/herramientas-gratis/calculadora-cuota-autonomos",
      label: "Calculadora de la cuota de autónomos",
    },
    faqs: [
      {
        q: "¿Qué va primero, Hacienda o la Seguridad Social?",
        a: "Lo habitual es darse de alta primero en Hacienda (036) y después en la Seguridad Social, antes de empezar a facturar.",
      },
      {
        q: "¿Cuánto cuesta darse de alta?",
        a: "Los trámites son gratuitos si los haces tú. Lo que pagas es la cuota mensual: 80 € con tarifa plana o la de tu tramo de ingresos.",
      },
    ],
  },
];

export function guide(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
