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
  {
    slug: "facturar-sin-ser-autonomo",
    title: "¿Se puede facturar sin ser autónomo? Lo que dice la ley",
    metaTitle: "¿Se puede facturar sin ser autónomo? Requisitos y alternativas",
    description:
      "Cuándo puedes emitir una factura sin darte de alta como autónomo, el mito del salario mínimo, las cooperativas de facturación y qué hacer para estar en regla.",
    emoji: "🤔",
    updated: "2026-12-16",
    minutes: 5,
    intro:
      "Es una de las dudas más buscadas: has hecho un trabajo puntual y te piden factura. La respuesta corta es que para facturar necesitas estar dado de alta en Hacienda, pero no siempre tienes que pagar la cuota de autónomos. Te lo explicamos.",
    sections: [
      {
        h: "Hacienda y Seguridad Social son dos cosas distintas",
        p: [
          "Para emitir facturas tienes que estar dado de alta en Hacienda con el modelo 036 (declaración censal), indicando tu actividad. Esto es gratis.",
          "El alta en la Seguridad Social como autónomo (RETA), con su cuota mensual, es obligatoria cuando la actividad es habitual, personal y directa.",
        ],
      },
      {
        h: "El mito del salario mínimo",
        p: [
          "Seguramente has oído que si ganas menos que el salario mínimo no tienes que ser autónomo. Viene de sentencias del Tribunal Supremo que usaron esos ingresos como indicio de que una actividad no era habitual, pero no es una regla escrita ni te libra de darte de alta en Hacienda para facturar.",
          "Si la Seguridad Social considera que tu actividad es habitual, puede darte de alta de oficio y reclamarte las cuotas con recargos. Si tienes dudas sobre tu caso, consúltalo antes.",
        ],
      },
      {
        h: "¿Y las cooperativas de facturación?",
        p: [
          "Son entidades que facturan en tu nombre a cambio de una comisión, dándote de alta como socio trabajador. La Seguridad Social y la Inspección de Trabajo las han perseguido cuando se usan para evitar el alta de autónomo, y muchas han sido sancionadas. Infórmate muy bien antes de usarlas.",
        ],
      },
      {
        h: "Qué hacer si es un trabajo puntual",
        list: [
          "Date de alta en Hacienda (036) antes de facturar y de baja cuando termines.",
          "Valora si tu actividad es habitual: si lo es, toca el alta en la Seguridad Social (con la tarifa plana de 80 € si es tu primera vez).",
          "Si eres trabajador por cuenta ajena y es algo muy esporádico, a veces puede encajar como rendimiento del trabajo sin factura. Pregunta a tu gestoría.",
        ],
      },
    ],
    cta: {
      text: "Si ya estás dado de alta, haz tu factura gratis con el IVA y la retención bien calculados.",
      href: "/herramientas-gratis/generador-facturas",
      label: "Generador de facturas gratis",
    },
    faqs: [
      {
        q: "¿Puedo hacer una factura sin estar dado de alta en Hacienda?",
        a: "No. Para emitir facturas tienes que estar dado de alta en el censo de empresarios y profesionales con el modelo 036.",
      },
      {
        q: "¿Si gano menos del salario mínimo no tengo que ser autónomo?",
        a: "No es una regla legal. Es un criterio que algunos tribunales han usado para valorar la habitualidad, y no evita el alta en Hacienda.",
      },
    ],
  },
  {
    slug: "tarifa-plana-autonomos",
    title: "Tarifa plana de autónomos en 2027: requisitos y cómo pedirla",
    metaTitle: "Tarifa plana autónomos 2027: 80 € al mes, requisitos y cómo pedirla",
    description:
      "Cómo funciona la tarifa plana de 80 € para nuevos autónomos en 2027: quién puede pedirla, cuánto dura, la prórroga de 12 meses y qué pasa después.",
    emoji: "🎟️",
    updated: "2026-12-16",
    minutes: 4,
    intro:
      "Si vas a hacerte autónomo, la tarifa plana te permite pagar 80 € al mes de cuota durante el primer año, en vez de la cuota de tu tramo. En 2027 se mantiene. Esto es lo que tienes que saber.",
    sections: [
      {
        h: "Cuánto es y cuánto dura",
        list: [
          "80 € al mes durante los primeros 12 meses.",
          "Otros 12 meses más (de nuevo a 80 €) si tus rendimientos netos del primer año quedan por debajo del salario mínimo interprofesional. Hay que pedir la prórroga.",
          "Después pasas a cotizar por el tramo que corresponda a tus ingresos reales.",
        ],
      },
      {
        h: "Quién puede pedirla",
        list: [
          "Quien se da de alta como autónomo por primera vez.",
          "O quien no ha estado de alta en los 2 años anteriores (3 años si ya disfrutó antes de la tarifa plana).",
          "Los autónomos societarios y los colaboradores familiares tienen reglas propias: consúltalo.",
        ],
      },
      {
        h: "Cómo se pide",
        p: [
          "Se solicita en el mismo momento del alta en la Seguridad Social, en el portal Import@ss. Si no la marcas al darte de alta, no se aplica después.",
          "Algunas comunidades autónomas tienen ayudas que devuelven la cuota del primer año («cuota cero»). Busca las de tu comunidad: pueden sumarse a la tarifa plana.",
        ],
      },
      {
        h: "Cuidado con la regularización",
        p: [
          "Mientras tienes la tarifa plana no hay regularización por tus ingresos de esos meses. Al terminar, eliges tramo según lo que prevés ganar, y luego se regulariza con tus ingresos reales.",
        ],
      },
    ],
    cta: {
      text: "Calcula cuánto pagarás cuando termine la tarifa plana, según lo que ganes.",
      href: "/herramientas-gratis/calculadora-cuota-autonomos",
      label: "Calculadora de la cuota de autónomos",
    },
    faqs: [
      {
        q: "¿La tarifa plana sigue en 2027?",
        a: "Sí: 80 € al mes durante 12 meses, ampliables otros 12 si los rendimientos netos del primer año quedan por debajo del salario mínimo.",
      },
      {
        q: "¿Puedo pedirla si ya fui autónomo?",
        a: "Sí, si no has estado de alta en los 2 años anteriores (3 si ya disfrutaste de la tarifa plana antes).",
      },
    ],
  },
  {
    slug: "facturar-clientes-extranjeros",
    title: "Cómo facturar a clientes de otros países: IVA dentro y fuera de la UE",
    metaTitle: "Facturar a clientes extranjeros: IVA intracomunitario y fuera de la UE",
    description:
      "Qué IVA poner al facturar a empresas y particulares de otros países: inversión del sujeto pasivo, ROI, VIES, modelo 349 y clientes fuera de la UE.",
    emoji: "🌍",
    updated: "2026-12-16",
    minutes: 6,
    intro:
      "Trabajar para clientes de fuera de España es cada vez más habitual, pero el IVA cambia según dónde está tu cliente y si es empresa o particular. Esta es la guía rápida para servicios.",
    sections: [
      {
        h: "Empresas de la Unión Europea",
        p: [
          "Si prestas un servicio a una empresa o profesional de otro país de la UE, en general la factura va sin IVA español: el IVA lo declara tu cliente en su país. Es la llamada «inversión del sujeto pasivo».",
        ],
        list: [
          "Tú tienes que estar dado de alta en el Registro de Operadores Intracomunitarios (ROI), marcándolo en el modelo 036.",
          "Comprueba en el sistema VIES que el NIF-IVA de tu cliente es válido y guarda la captura.",
          "En la factura, pon IVA 0 % y la mención «Inversión del sujeto pasivo».",
          "Declara la operación en el modelo 349 y en el 303, en su casilla correspondiente.",
        ],
      },
      {
        h: "Particulares de la Unión Europea",
        p: [
          "Si tu cliente es un particular, en general aplicas el IVA español. Hay excepciones, como los servicios electrónicos, de telecomunicaciones o de radiodifusión: si superas 10.000 € al año de ventas a particulares de otros países de la UE, se aplica el IVA del país del cliente y se declara en la ventanilla única (OSS).",
        ],
      },
      {
        h: "Clientes fuera de la Unión Europea",
        p: [
          "Si prestas servicios a una empresa de fuera de la UE (Estados Unidos, Reino Unido, Suiza…), normalmente la operación no está sujeta a IVA español: la factura va sin IVA, indicando que es una operación no sujeta. Con particulares de fuera de la UE las reglas dependen del tipo de servicio.",
        ],
      },
      {
        h: "¿Y la retención de IRPF?",
        p: [
          "Los clientes extranjeros no aplican retención de IRPF española. Ese dinero no se te adelanta, así que tendrás que tenerlo en cuenta en tu modelo 130 o en la Renta.",
        ],
      },
    ],
    cta: {
      text: "Haz tu factura en PDF con IVA 0 % y la mención en las notas.",
      href: "/herramientas-gratis/generador-facturas",
      label: "Generador de facturas gratis",
    },
    faqs: [
      {
        q: "¿Qué pasa si no estoy en el ROI?",
        a: "Sin el alta en el ROI no deberías facturar sin IVA a empresas de la UE. Se solicita con el modelo 036 y Hacienda puede tardar unos días en concederla.",
      },
      {
        q: "¿Facturo en euros o en la moneda del cliente?",
        a: "Puedes facturar en otra moneda, pero la cuota de IVA (si la hay) debe indicarse en euros. Lo más sencillo es facturar en euros.",
      },
    ],
  },
  {
    slug: "como-hacer-un-presupuesto",
    title: "Cómo hacer un presupuesto profesional que te acepten",
    metaTitle: "Cómo hacer un presupuesto profesional: partes, ejemplo y consejos",
    description:
      "Qué debe incluir un presupuesto, cómo presentar el precio, la validez y las condiciones, y 7 consejos para que tus clientes digan que sí.",
    emoji: "📝",
    updated: "2026-12-16",
    minutes: 5,
    intro:
      "Un buen presupuesto no es solo un precio: es la primera prueba de que eres profesional. Estas son sus partes y los trucos que más aumentan las respuestas positivas.",
    sections: [
      {
        h: "Qué debe incluir",
        list: [
          "Tus datos y los del cliente.",
          "Número de presupuesto y fecha.",
          "Descripción clara de lo que vas a hacer, separada en partes.",
          "Precio de cada parte, base imponible, IVA y, si toca, retención.",
          "Plazo de entrega y forma de pago.",
          "Validez del presupuesto (por ejemplo, 30 días).",
          "Qué no incluye: cambios extra, materiales, desplazamientos…",
        ],
      },
      {
        h: "7 consejos para que te digan que sí",
        list: [
          "Respóndelo rápido: el primero en enviar un presupuesto claro suele ganar.",
          "Habla de resultados, no solo de tareas («web lista para vender», no «maquetación»).",
          "Ofrece 2 o 3 opciones (básica, recomendada, completa): la mayoría elige la del medio.",
          "Pon una fecha de validez para dar urgencia.",
          "Pide una señal (por ejemplo, el 30 %) para empezar.",
          "Incluye cuántas rondas de cambios entran en el precio.",
          "Haz seguimiento a los 3 o 4 días si no te han contestado.",
        ],
      },
      {
        h: "Del presupuesto a la factura",
        p: [
          "Cuando el cliente acepta, conviertes el presupuesto en factura con los mismos conceptos. Un presupuesto no es una factura: no se declara ni lleva numeración de facturas.",
        ],
      },
    ],
    cta: {
      text: "Crea tu presupuesto gratis en PDF: elige «Presupuesto» en el generador.",
      href: "/herramientas-gratis/generador-facturas",
      label: "Hacer un presupuesto gratis",
    },
    faqs: [
      {
        q: "¿Un presupuesto lleva IVA?",
        a: "Debe indicar si el precio incluye IVA o no. Lo más claro es desglosar la base, el IVA y el total, como en una factura.",
      },
      {
        q: "¿Es obligatorio respetar un presupuesto aceptado?",
        a: "Sí: un presupuesto aceptado dentro de su plazo de validez funciona como un acuerdo con el cliente.",
      },
    ],
  },
];

export function guide(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
