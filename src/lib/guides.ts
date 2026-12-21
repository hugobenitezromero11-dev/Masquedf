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
    slug: "presentar-303-fuera-de-plazo",
    title: "Qué pasa si presentas el 303 (o el 130) fuera de plazo",
    metaTitle: "Presentar el 303 fuera de plazo: recargo, multa y qué hacer",
    description:
      "Se te ha pasado el plazo del modelo 303 o 130: cuánto es el recargo (1 % más 1 % por mes), la reducción del 25 %, la multa si sale a devolver y cómo presentarlo cuanto antes.",
    emoji: "⌛",
    updated: "2026-12-19",
    minutes: 5,
    intro:
      "Se te ha pasado el día 20 y no has presentado el 303 o el 130. Tranquilo: si lo presentas por tu cuenta antes de que Hacienda te lo reclame, la cosa queda en un recargo pequeño. Te explicamos cuánto es y qué hacer ahora.",
    sections: [
      {
        h: "Si te sale a pagar: recargo, no sanción",
        p: [
          "Si presentas tarde una autoliquidación con importe a ingresar y sin requerimiento previo de Hacienda, se aplica un recargo (artículo 27 de la Ley General Tributaria): un 1 % más otro 1 % por cada mes completo de retraso.",
          "Pasados 12 meses, el recargo es del 15 % y se suman intereses de demora desde ese momento. No hay sanción en ningún caso mientras lo presentes tú antes de que te lo pidan.",
        ],
        list: [
          "Menos de un mes de retraso: 1 %.",
          "Entre 1 y 2 meses: 2 %… y así hasta el 12 %.",
          "Más de 12 meses: 15 % más intereses de demora.",
          "Con la reducción del 25 % si pagas en plazo, un 1 % se queda en un 0,75 %.",
        ],
      },
      {
        h: "Si te sale a devolver, a compensar o a cero",
        p: [
          "No hay recargo porque no hay nada que ingresar. Pero no presentar una declaración a tiempo es una infracción con multa fija: si la presentas tú sin requerimiento, es de 100 €, y se reduce si la pagas en plazo. Preséntala igualmente en cuanto te des cuenta.",
        ],
      },
      {
        h: "Qué hacer ahora, paso a paso",
        list: [
          "Presenta el modelo en la sede electrónica de la Agencia Tributaria como siempre, aunque esté fuera de plazo.",
          "Paga el importe a la vez (domiciliación ya no es posible fuera de plazo: usa NRC o cargo en cuenta).",
          "Espera la carta de Hacienda con la liquidación del recargo y págala en el plazo que indique para conservar la reducción del 25 %.",
          "Si no puedes pagar todo, pide un aplazamiento al presentar el modelo.",
        ],
      },
      {
        h: "Si Hacienda te lo ha reclamado antes",
        p: [
          "Si ya has recibido un requerimiento, deja de ser un recargo y pasa a ser una sanción, que suele empezar en el 50 % de lo que dejaste de ingresar. Por eso conviene presentar cuanto antes.",
        ],
      },
    ],
    cta: {
      text: "Calcula tu recargo exacto con nuestra calculadora gratis. Y para que no te vuelva a pasar, Masquedf te avisa de cada plazo y te dice cuánto apartar para el IVA y el IRPF.",
      href: "/herramientas-gratis/calculadora-recargo-fuera-de-plazo",
      label: "Calcular mi recargo",
    },
    faqs: [
      { q: "¿Cuál es el plazo del modelo 303?", a: "Del 1 al 20 de abril, julio y octubre para el 1T, 2T y 3T, y del 1 al 30 de enero para el 4T. Si el último día es festivo o fin de semana, pasa al siguiente día hábil: en 2027, el 1 de febrero." },
      { q: "¿Puedo domiciliar el pago fuera de plazo?", a: "No: la domiciliación solo vale dentro del plazo (y no los últimos días). Fuera de plazo pagas con NRC de tu banco o con cargo en cuenta al presentar." },
      { q: "¿Me van a sancionar por presentarlo un día tarde?", a: "No, si lo presentas tú antes de que te lo reclamen. Solo hay un recargo del 1 % (0,75 % con la reducción)." },
    ],
  },
  {
    slug: "factura-sin-iva",
    title: "Factura sin IVA: cuándo puedes hacerla y qué tiene que poner",
    metaTitle: "Factura sin IVA: casos (exenta, UE, extranjero) y qué frase poner",
    description:
      "Cuándo un autónomo puede emitir una factura sin IVA (operaciones exentas, clientes de la UE, extranjero, inversión del sujeto pasivo, Canarias) y qué mención legal debe incluir.",
    emoji: "🧮",
    updated: "2026-12-19",
    minutes: 5,
    intro:
      "Por norma general, tus facturas llevan IVA. Pero hay casos en los que la factura va sin IVA, y entonces tiene que decir por qué: si no, Hacienda puede entender que te faltó cobrarlo. Estos son los casos más habituales y la frase que debes poner.",
    sections: [
      {
        h: "1. Actividades exentas de IVA",
        p: [
          "Algunas actividades están exentas por el artículo 20 de la Ley del IVA. La factura no lleva IVA y debe indicar «Operación exenta de IVA, artículo 20.Uno.[número] de la Ley 37/1992».",
        ],
        list: [
          "Servicios sanitarios (médicos, fisioterapeutas, psicólogos sanitarios, dentistas…).",
          "Enseñanza reglada y clases particulares impartidas por personas físicas sobre materias de planes oficiales.",
          "Alquiler de vivienda (no de locales).",
          "Seguros y la mayoría de servicios financieros.",
        ],
      },
      {
        h: "2. Clientes empresas de otro país de la UE",
        p: [
          "Si prestas un servicio a una empresa de otro país de la UE con NIF-IVA válido (inscrito en el VIES), normalmente la factura va sin IVA español porque lo declara tu cliente en su país. Pon «Inversión del sujeto pasivo» y su NIF-IVA, y declara la operación en el modelo 349.",
        ],
      },
      {
        h: "3. Clientes de fuera de la UE",
        p: [
          "Muchos servicios a empresas de fuera de la UE no están sujetos al IVA español (artículo 69 de la Ley del IVA). Las ventas de productos que salen de la UE son exportaciones exentas (artículo 21). Indica el artículo correspondiente en la factura.",
        ],
      },
      {
        h: "4. Inversión del sujeto pasivo en España",
        p: [
          "En algunos casos, como ciertas obras de construcción o rehabilitación para un empresario, es tu cliente quien declara el IVA. La factura va sin IVA y lleva la mención «Inversión del sujeto pasivo, artículo 84.Uno.2º de la Ley 37/1992».",
        ],
      },
      {
        h: "5. Canarias, Ceuta y Melilla",
        p: [
          "En Canarias no se aplica el IVA sino el IGIC, y en Ceuta y Melilla el IPSI. Si facturas desde la península a un cliente de Canarias, la operación puede no llevar IVA según lo que vendas: consulta nuestra guía del IGIC.",
        ],
      },
      {
        h: "Ojo: la retención de IRPF va aparte",
        p: [
          "Que la factura no lleve IVA no cambia la retención de IRPF: si tu cliente es una empresa o un autónomo en España y tú eres profesional, la sigues aplicando.",
        ],
      },
    ],
    cta: {
      text: "Masquedf te deja elegir el tipo de IVA de cada línea (también 0 %), añade la mención legal que necesites y prepara tus facturas para VERI*FACTU. Pruébalo gratis 3 días.",
      href: "/registro",
      label: "Probar Masquedf gratis",
    },
    faqs: [
      { q: "¿Puedo no cobrar IVA si facturo poco?", a: "En España no existe un mínimo de facturación por debajo del cual dejes de cobrar IVA: si tu actividad no está exenta, tus facturas llevan IVA aunque factures poco." },
      { q: "¿Qué pasa si hago una factura sin IVA y debía llevarlo?", a: "Tendrías que corregirla con una factura rectificativa y declarar el IVA. Si Hacienda lo detecta antes, puede haber sanción." },
      { q: "¿Una factura exenta va en el modelo 303?", a: "Sí, las operaciones exentas y no sujetas se declaran en sus casillas del 303 aunque no tengan cuota de IVA." },
    ],
  },
  {
    slug: "precio-hora-autonomo",
    title: "Cuánto cobrar por hora siendo autónomo: cómo calcular tu precio",
    metaTitle: "Cuánto cobrar por hora como autónomo: cálculo paso a paso",
    description:
      "Cómo calcular tu precio por hora como autónomo a partir del sueldo que quieres, tus gastos, la cuota, los impuestos y las horas que de verdad puedes facturar. Con ejemplo y calculadora gratis.",
    emoji: "⏱️",
    updated: "2026-12-19",
    minutes: 5,
    intro:
      "El error más común al empezar es cobrar por hora lo mismo que ganabas por hora como asalariado. Como autónomo pagas tu cuota, tus gastos y tus impuestos, y no todas tus horas se pueden facturar. Así se calcula un precio que te salga a cuenta.",
    sections: [
      {
        h: "1. Empieza por lo que quieres ganar",
        p: [
          "Piensa en el dinero limpio que quieres al mes, el que te quedaría en el bolsillo como un sueldo. Ese es el punto de partida, no el precio de la competencia.",
        ],
      },
      {
        h: "2. Suma lo que te cuesta trabajar",
        list: [
          "La cuota de autónomos de cada mes (depende de tus rendimientos).",
          "Tus gastos fijos: software, teléfono, gestoría, alquiler, seguros, material…",
          "Los impuestos sobre tu beneficio (IRPF): una buena aproximación es apartar un 20 % del beneficio.",
        ],
      },
      {
        h: "3. Cuenta las horas que de verdad facturas",
        p: [
          "No facturas 40 horas a la semana: también vendes, haces presupuestos, facturas, te formas y gestionas. Muchos autónomos facturan entre 20 y 30 horas reales a la semana. Y resta las semanas de vacaciones, festivos y bajas.",
        ],
      },
      {
        h: "4. Haz la cuenta",
        p: [
          "Precio por hora = (sueldo neto + gastos + cuota + impuestos al año) ÷ horas facturables al año. Ejemplo: si quieres 2.000 € limpios al mes, con 300 € de gastos y 300 € de cuota, y facturas 25 horas a la semana durante 46 semanas, y apartas un 20 % de impuestos, te sale un precio mínimo de unos 32 € la hora sin IVA.",
        ],
      },
      {
        h: "5. Compara y ajusta",
        p: [
          "Con tu precio mínimo calculado, compáralo con lo que cobra tu sector. Si estás por debajo, revisa tus gastos o tus horas. Si estás por encima, aporta algo que lo justifique (rapidez, especialización, garantía) o trabaja con presupuestos cerrados por proyecto.",
        ],
      },
    ],
    cta: {
      text: "Calcula tu precio por hora en un minuto con nuestra calculadora gratis. Y cuando lo tengas, haz tus presupuestos y facturas con Masquedf.",
      href: "/herramientas-gratis/calculadora-precio-hora-autonomo",
      label: "Calcular mi precio por hora",
    },
    faqs: [
      { q: "¿El precio por hora lleva IVA?", a: "Calcúlalo siempre sin IVA. El IVA lo cobras aparte y se lo das a Hacienda, no es tuyo." },
      { q: "¿Cobro por hora o por proyecto?", a: "Por proyecto suele ser mejor si eres rápido o el resultado tiene mucho valor para el cliente. Calcula igualmente tu precio por hora para saber qué precio de proyecto te sale a cuenta." },
      { q: "¿Cada cuánto subo mis precios?", a: "Revísalos al menos una vez al año, cuando suba la cuota de autónomos o tus gastos, y cada vez que ganes experiencia o especialización." },
    ],
  },
  {
    slug: "reclamar-factura-impagada",
    title: "Cómo reclamar una factura impagada siendo autónomo, paso a paso",
    metaTitle: "Cómo reclamar una factura impagada: pasos, intereses y monitorio",
    description:
      "Qué hacer si un cliente no te paga una factura: recordatorios, requerimiento de pago por burofax, intereses de demora y 40 € de la Ley 3/2004, y el proceso monitorio.",
    emoji: "🔔",
    updated: "2026-12-19",
    minutes: 6,
    intro:
      "Que un cliente no pague una factura es de lo más frustrante de ser autónomo. La buena noticia es que hay un camino claro, de menos a más: recordar, insistir, requerir por escrito y, si hace falta, ir al juzgado con un procedimiento sencillo. Te lo contamos paso a paso.",
    sections: [
      {
        h: "1. Antes de nada: revisa la factura",
        list: [
          "Comprueba que la factura tiene fecha de vencimiento y que ya ha pasado.",
          "Asegúrate de que la recibió la persona correcta y de que los datos (NIF, importe, IBAN) son correctos.",
          "Si hay un error, corrígelo con una factura rectificativa: muchas veces el retraso viene de ahí.",
        ],
      },
      {
        h: "2. Recordatorios amables y luego más firmes",
        p: [
          "La mayoría de impagos son olvidos o facturas perdidas en un correo. Un recordatorio amable al día siguiente del vencimiento, con la factura adjunta y una forma fácil de pagar, resuelve gran parte de los casos.",
          "Si no paga, insiste a la semana con un segundo aviso, y a los 15 días con un último aviso que deje claro que, si no paga, reclamarás formalmente. Guarda todos los correos: sirven como prueba.",
        ],
      },
      {
        h: "3. Requerimiento formal de pago",
        p: [
          "Si los avisos no funcionan, envía un requerimiento de pago por escrito: identifica la factura, el importe, la fecha de vencimiento y da un plazo (por ejemplo, 10 días) para pagar antes de iniciar acciones legales.",
          "Lo mejor es enviarlo por burofax con certificación de contenido, o por otro medio que deje constancia de que lo recibió. Es la prueba de que reclamaste la deuda.",
        ],
      },
      {
        h: "4. Intereses de demora y 40 € de costes de cobro",
        p: [
          "Si tu cliente es una empresa o un autónomo, la Ley 3/2004 de morosidad te permite reclamar intereses de demora desde el día siguiente al vencimiento, sin avisar antes, y 40 € de costes de cobro por cada factura.",
          "El tipo es el del BCE más 8 puntos: un 10,40 % en el segundo semestre de 2026. Con un particular no se aplica esta ley.",
        ],
      },
      {
        h: "5. El proceso monitorio",
        p: [
          "Si sigue sin pagar, el proceso monitorio es la vía judicial más sencilla para reclamar deudas de dinero documentadas, como una factura. Se presenta en el juzgado del domicilio del deudor con un formulario, y para presentarlo no necesitas abogado ni procurador.",
          "El juzgado requiere al deudor para que pague en 20 días o explique por qué no debe. Si no hace nada, puedes pedir que se ejecute la deuda. Si se opone, el caso pasa a juicio, y ahí puede hacer falta abogado según la cantidad.",
        ],
      },
      {
        h: "6. Recupera el IVA si no cobras",
        p: [
          "Si emitiste la factura con IVA y no la cobras, puedes recuperar ese IVA con una factura rectificativa cuando se cumplen ciertos requisitos (plazos y reclamación judicial o notarial). Coméntalo con tu gestoría a tiempo, porque hay plazos.",
        ],
      },
    ],
    cta: {
      text: "Masquedf reclama por ti: cuando una factura vence sin cobrar, tu cliente recibe tres avisos por email cada vez más firmes, con el enlace para pagar. Y si no paga, descargas la carta de reclamación en PDF.",
      href: "/funciones/reclamar-impagos",
      label: "Ver cómo funciona",
    },
    faqs: [
      { q: "¿Cuánto tiempo tengo para reclamar una factura?", a: "En general, la acción para reclamar una deuda prescribe a los 5 años desde que se pudo exigir. Pero cuanto antes reclames, más fácil es cobrar." },
      { q: "¿Es obligatorio enviar un burofax antes del monitorio?", a: "No es obligatorio, pero es muy recomendable: demuestra que reclamaste la deuda y da al cliente una última oportunidad de pagar." },
      { q: "¿Puedo cobrar intereses a un particular?", a: "La ley de morosidad no se aplica a los consumidores. Puedes reclamar la factura y, si llegas a juicio, el interés legal del dinero, pero no los 40 € de costes de cobro." },
      { q: "¿Cuánto cuesta el proceso monitorio?", a: "Para autónomos y particulares no hay tasa judicial, y para presentarlo no necesitas abogado ni procurador. Si el deudor se opone y hay juicio, sí puede haber costes." },
    ],
  },
  {
    slug: "verifactu-autonomos",
    title: "Verifactu para autónomos: qué es, cuándo es obligatorio y qué tienes que hacer",
    metaTitle: "Verifactu autónomos: qué es, nueva fecha (2028) y cómo cumplir",
    description:
      "Qué es Verifactu, a quién afecta, el nuevo aplazamiento al 6 de octubre de 2028 (Real Decreto-ley 43/2026) y cómo cumplir sin agobios con un programa preparado.",
    emoji: "🧾",
    updated: "2026-12-20",
    minutes: 8,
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
          "La obligación se ha aplazado otra vez. El Real Decreto-ley 43/2026 lleva la fecha al 6 de octubre de 2028. Ojo: un real decreto-ley tiene que convalidarlo el Congreso en 30 días hábiles; si no lo convalida, volverían las fechas anteriores.",
          "Hasta ahora, con el Real Decreto-ley 15/2025, las fechas eran el 1 de enero de 2027 para sociedades y el 1 de julio de 2027 para autónomos. Consulta siempre la web de la Agencia Tributaria para confirmar la fecha vigente.",
        ],
        list: [
          "Fecha prevista ahora: 6 de octubre de 2028 (pendiente de convalidación).",
          "Fechas anteriores: 1 de enero de 2027 (sociedades) y 1 de julio de 2027 (autónomos).",
          "Puedes empezar antes de forma voluntaria: así llegas sin prisas.",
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
          "Si cambias de programa, hazlo con margen para no tener que aprender a toda prisa justo antes de la fecha.",
          "Las facturas emitidas ya no se editan ni se borran: los errores se corrigen con una factura rectificativa.",
          "Revisa con tu gestoría si tu caso tiene alguna particularidad.",
          "Usar un programa que no cumpla puede suponer sanciones de hasta 50.000 € por ejercicio.",
        ],
      },
      {
        h: "Qué pasa con las facturas en Excel o Word",
        p: [
          "Es una de las dudas más habituales. Una hoja de cálculo o un procesador de textos usados como si fueran papel no son, en principio, un programa de facturación. Pero si usas plantillas que numeran, calculan y guardan tus facturas, la línea se vuelve fina.",
          "La Agencia Tributaria responde a estos casos en sus preguntas frecuentes sobre sistemas de facturación. Si facturas con Excel o Word, revísalas o consulta con tu gestoría antes de la fecha obligatoria.",
        ],
      },
      {
        h: "Qué datos lleva un registro Verifactu",
        list: [
          "Tu NIF y el de tu cliente, el número, la fecha y el tipo de factura.",
          "La base, el IVA y el total.",
          "Una huella (hash) que se calcula con los datos de la factura y la huella del registro anterior, para que no se pueda cambiar ni borrar una factura sin que se note.",
          "La fecha y hora en que se generó el registro.",
        ],
      },
      {
        h: "Paso a paso para estar preparado",
        list: [
          "1. Elige un programa de facturación que tenga declaración responsable de cumplir el reglamento (debe publicarla el fabricante).",
          "2. Empieza una serie de numeración nueva en el programa, sin mezclarla con la que usabas antes.",
          "3. Activa el modo VERI*FACTU: desde ese momento cada factura se envía sola a Hacienda.",
          "4. Para corregir una factura, haz una rectificativa; no la edites ni la borres.",
          "5. Guarda los PDF que envías a tus clientes como siempre: el QR les permite comprobarlos.",
        ],
      },
    ],
    cta: {
      text: "Masquedf está preparado para VERI*FACTU: registro con huella encadenada, QR tributario en la cabecera, envío a la AEAT y rectificativas en un clic.",
      href: "/verifactu",
      label: "Ver cómo funciona en Masquedf",
    },
    faqs: [
      {
        q: "¿Verifactu es obligatorio en 2026?",
        a: "No. Con el Real Decreto-ley 43/2026 la fecha prevista es el 6 de octubre de 2028, pendiente de que el Congreso lo convalide. Antes era el 1 de enero de 2027 para sociedades y el 1 de julio de 2027 para autónomos.",
      },
      {
        q: "¿Tengo que enviar algo yo a Hacienda?",
        a: "No manualmente. Es el programa de facturación el que genera y, en modo VERI*FACTU, envía los registros automáticamente.",
      },
      {
        q: "¿Puedo seguir haciendo facturas en Excel?",
        a: "Depende de cómo lo uses. Si la hoja de cálculo funciona como un programa de facturación (numera, calcula y guarda), podría considerarse un sistema informático de facturación. Revisa las preguntas frecuentes de la Agencia Tributaria o consulta con tu gestoría.",
      },
      {
        q: "¿Tengo que cambiar las facturas que ya emití?",
        a: "No. Verifactu se aplica a las facturas que emitas a partir de la fecha obligatoria o desde que lo actives voluntariamente.",
      },
      {
        q: "¿Qué multa hay por no cumplir Verifactu?",
        a: "La Ley General Tributaria prevé hasta 50.000 € por ejercicio para quien use un programa de facturación que no cumpla los requisitos, y multas mayores para quien los fabrica o vende.",
      },
      {
        q: "¿Afecta a los autónomos en módulos?",
        a: "Si emites facturas con un programa informático, sí. Lo que importa es cómo haces las facturas, no tu régimen de IRPF.",
      },
      {
        q: "¿Y si Hacienda vuelve a aplazarlo?",
        a: "Ya se ha aplazado varias veces. Consulta siempre la web de la Agencia Tributaria para confirmar la fecha vigente y, mientras, usa un programa que ya esté preparado."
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
    updated: "2026-12-20",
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
        a: "Del 1 al 20 de abril, julio y octubre, y del 1 al 30 de enero para el cuarto trimestre (en 2027, hasta el 1 de febrero, porque el 30 es sábado). Si domicilias el pago, el plazo termina 5 días antes.",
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
    updated: "2026-12-20",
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
  {
    slug: "igic-autonomos-canarias",
    title: "IGIC para autónomos en Canarias: tipos, facturas y modelo 420",
    metaTitle: "IGIC autónomos Canarias: tipos, cómo facturar y modelo 420 (2027)",
    description:
      "El IVA de Canarias explicado: tipo general del 7 %, cómo poner el IGIC en tus facturas, el modelo 420 y el régimen del pequeño empresario, que deja sin IGIC a quien factura hasta 50.000 € al año.",
    emoji: "🏝️",
    updated: "2026-12-20",
    minutes: 7,
    intro:
      "Si eres autónomo en Canarias, en tus facturas no pones IVA, sino IGIC: el Impuesto General Indirecto Canario. Funciona de forma parecida, pero con tipos más bajos, otro modelo y otra administración. Te explicamos lo que cambia y lo que no.",
    sections: [
      {
        h: "Qué es el IGIC",
        p: [
          "Es el impuesto indirecto que se aplica en Canarias en lugar del IVA. Lo gestiona la Agencia Tributaria Canaria (ATC), no la Agencia Tributaria estatal (AEAT). Como con el IVA, lo cobras a tus clientes en tus facturas, restas el que te han cobrado en tus compras y le pagas la diferencia a la ATC cada trimestre.",
        ],
      },
      {
        h: "Los tipos del IGIC",
        list: [
          "7 %: tipo general. Es el que aplica la mayoría de autónomos de servicios (diseño, consultoría, reformas, peluquería…).",
          "3 %: tipo reducido, para algunos bienes y servicios concretos.",
          "0 %: tipo cero, para productos y servicios de primera necesidad, como ciertos alimentos básicos o el agua.",
          "Tipos incrementados para algunos bienes, como determinados vehículos, joyería o tabaco.",
          "Las exenciones son parecidas a las del IVA: la asistencia sanitaria, la enseñanza reglada o las clases particulares tampoco llevan IGIC.",
        ],
      },
      {
        h: "Cómo poner el IGIC en tus facturas",
        p: [
          "Una factura canaria lleva los mismos datos que una factura del resto de España: número, fecha, tus datos y los del cliente, la descripción, la base imponible y el impuesto. La diferencia es que el impuesto se llama IGIC, con su tipo y su cuota (por ejemplo, «IGIC 7 %: 70,00 €»).",
          "La retención de IRPF es la misma que en la península: el IRPF es un impuesto estatal. Si eres profesional y facturas a una empresa, aplicas el 15 % (o el 7 % los primeros años).",
          "Ejemplo: base de 1.000 €, IGIC del 7 % (70 €) y retención del 15 % (−150 €). Tu cliente te paga 920 €.",
        ],
      },
      {
        h: "El régimen del pequeño empresario: sin IGIC hasta 50.000 €",
        p: [
          "Si tu volumen de operaciones del año anterior no supera el límite del régimen especial del pequeño empresario o profesional (REPEP), estás exento de IGIC: no lo cobras en tus facturas ni presentas el modelo 420. A cambio, no puedes recuperar el IGIC de tus compras.",
          "El Decreto-ley 3/2026 de Canarias subió ese límite de 30.000 € a 50.000 € desde el 1 de julio de 2026, y desde el 1 de enero de 2027 queda así con carácter general. Si estás en el REPEP, indica en tus facturas que la operación está exenta de IGIC por este régimen.",
        ],
      },
      {
        h: "El modelo 420: la declaración trimestral",
        p: [
          "Si no estás en el REPEP, cada trimestre presentas el modelo 420 en la sede electrónica de la Agencia Tributaria Canaria. Es el equivalente al modelo 303 del IVA: IGIC cobrado menos IGIC soportado.",
        ],
        list: [
          "1.er trimestre: del 1 al 20 de abril.",
          "2.º trimestre: del 1 al 20 de julio.",
          "3.er trimestre: del 1 al 20 de octubre.",
          "4.º trimestre: del 1 al 30 de enero (si cae en fin de semana, el siguiente día hábil).",
        ],
      },
      {
        h: "Lo que no cambia en Canarias",
        list: [
          "El IRPF: presentas el modelo 130 cada trimestre (si te corresponde) y la Renta cada año en la AEAT.",
          "La cuota de autónomos: la misma que en el resto de España, con su tarifa plana de 80 €.",
          "Los requisitos de las facturas y la obligación de conservarlas.",
        ],
      },
      {
        h: "Facturar desde Canarias a la península",
        p: [
          "Si prestas un servicio a una empresa o a un autónomo de la península, normalmente no cobras ni IGIC ni IVA: es tu cliente quien declara el IVA (inversión del sujeto pasivo). Indícalo en la factura. Si vendes bienes, entran en juego las reglas de importación y exportación entre Canarias y la península. Con particulares, o en casos dudosos, revísalo con tu gestoría.",
        ],
      },
    ],
    cta: {
      text: "Haz tu factura con IGIC en PDF: en el generador, elige «IGIC (Canarias)» y el tipo del 7 %, 3 % o 0 %.",
      href: "/herramientas-gratis/generador-facturas",
      label: "Generador de facturas con IGIC",
    },
    faqs: [
      {
        q: "¿Cuánto es el IGIC general?",
        a: "El 7 %. Hay también un tipo reducido del 3 %, un tipo cero y tipos incrementados para algunos bienes.",
      },
      {
        q: "¿Un autónomo en Canarias paga IVA?",
        a: "No: en Canarias no se aplica el IVA, sino el IGIC. Solo declara IVA en casos concretos, por ejemplo, algunas compras de servicios a empresas de la península o de otros países.",
      },
      {
        q: "¿Tengo que cobrar IGIC si facturo menos de 50.000 € al año?",
        a: "Si estás en el régimen especial del pequeño empresario o profesional, no. Desde el 1 de julio de 2026 el límite es de 50.000 € de volumen de operaciones del año anterior. Comprueba en la Agencia Tributaria Canaria si estás incluido o tienes que solicitarlo.",
      },
      {
        q: "¿Dónde presento el IGIC?",
        a: "En la sede electrónica de la Agencia Tributaria Canaria, con el modelo 420. El IRPF, en cambio, se presenta en la Agencia Tributaria estatal.",
      },
    ],
  },
  {
    slug: "renta-autonomos",
    title: "Cómo hacer la Renta siendo autónomo: guía paso a paso",
    metaTitle: "Cómo hacer la Renta siendo autónomo: paso a paso (campaña 2027)",
    description:
      "Cómo declarar en la Renta tus ingresos y gastos de autónomo: qué datos necesitas, dónde se ponen en Renta Web, qué gastos se deducen y cómo restar las retenciones y los pagos del modelo 130.",
    emoji: "📑",
    updated: "2026-12-16",
    minutes: 8,
    intro:
      "La Renta de un autónomo asusta más de lo que es. Si has llevado tus ingresos y gastos durante el año, se trata de pasar unos totales a Renta Web. Te explicamos qué preparar, dónde va cada cosa y los errores más habituales.",
    sections: [
      {
        h: "Cuándo se presenta",
        p: [
          "La Renta del año 2026 se presenta en la campaña de 2027, que normalmente va de principios de abril al 30 de junio. Si sale a pagar y quieres domiciliarlo, el plazo suele terminar unos días antes. Puedes fraccionar el pago en dos plazos: 60 % en junio y 40 % en noviembre.",
          "En la práctica, todos los autónomos con actividad durante el año están obligados a presentarla, aunque hayan ganado poco.",
        ],
      },
      {
        h: "Qué necesitas tener a mano",
        list: [
          "El total de tus ingresos del año, sin IVA (la suma de las bases imponibles de tus facturas).",
          "El total de tus gastos deducibles, sin IVA, separados por tipo: cuota de autónomos, alquiler, suministros, material, servicios de profesionales, etc.",
          "Las retenciones de IRPF que te han hecho tus clientes (salen en tus facturas y en sus certificados de retenciones).",
          "Lo que has pagado en los modelos 130 del año.",
          "Tus amortizaciones, si has comprado equipos o bienes de inversión (un ordenador, una furgoneta…).",
        ],
      },
      {
        h: "Dónde se pone en Renta Web",
        p: [
          "En el apartado «Rendimientos de actividades económicas en estimación directa» das de alta tu actividad (con tu epígrafe del IAE) y rellenas los ingresos íntegros y los gastos por conceptos. Renta Web calcula el rendimiento neto: ingresos menos gastos.",
          "En estimación directa simplificada, el programa añade además una deducción por gastos de difícil justificación (un porcentaje del rendimiento, con un máximo de 2.000 € al año).",
          "Las retenciones y los pagos fraccionados del modelo 130 van en sus casillas propias y se restan al final: es lo que ya has adelantado a Hacienda.",
        ],
      },
      {
        h: "Gastos que no se te deben olvidar",
        list: [
          "La cuota de autónomos de todo el año (incluida la tarifa plana).",
          "Si trabajas desde casa y lo declaraste en el modelo 036: el 30 % de la parte proporcional de luz, agua, gas e internet de la vivienda.",
          "Las dietas cuando comes fuera por trabajo y pagas con tarjeta (hasta 26,67 € al día en España).",
          "Las primas de seguros de salud para ti, tu pareja e hijos menores de 25 años (hasta 500 € por persona al año).",
          "La gestoría, el programa de facturación, la publicidad y las comisiones bancarias.",
        ],
      },
      {
        h: "Errores habituales",
        list: [
          "Poner los ingresos con IVA: van siempre sin IVA.",
          "Olvidar restar las retenciones o los modelos 130: acabas pagando dos veces.",
          "Deducir gastos personales o sin factura a tu nombre.",
          "No revisar el borrador: en los autónomos casi nunca viene completo.",
          "Confundir ingresos de un año con los de otro: cuenta la fecha de la factura (el devengo), no la del cobro.",
        ],
      },
    ],
    cta: {
      text: "Prepara la Renta con tiempo: calcula cada trimestre tu modelo 130 y sabrás cuánto llevas pagado.",
      href: "/herramientas-gratis/calculadora-modelo-130",
      label: "Calculadora del modelo 130",
    },
    faqs: [
      {
        q: "¿Un autónomo tiene que hacer la Renta aunque gane poco?",
        a: "Casi siempre sí. Los autónomos que obtienen rendimientos de actividades económicas están obligados a declarar salvo en casos muy limitados de importes mínimos.",
      },
      {
        q: "¿Los ingresos van con IVA o sin IVA?",
        a: "Sin IVA. El IVA no es un ingreso tuyo: lo cobras para Hacienda y lo declaras en el modelo 303.",
      },
      {
        q: "¿Puedo hacer la declaración conjunta siendo autónomo?",
        a: "Sí. Renta Web te calcula las dos opciones (individual y conjunta) y puedes elegir la que salga mejor.",
      },
      {
        q: "¿Qué pasa si me equivoco?",
        a: "Si te sale a pagar más de lo declarado, presenta una declaración complementaria. Si pagaste de más, puedes pedir la rectificación desde Renta Web.",
      },
    ],
  },
  {
    slug: "factura-rectificativa",
    title: "Factura rectificativa: cuándo se hace y cómo, con ejemplo",
    metaTitle: "Factura rectificativa: qué es, cuándo hacerla y ejemplo",
    description:
      "Cuándo tienes que hacer una factura rectificativa (errores, devoluciones, descuentos o impagos), qué datos lleva, las dos formas de hacerla y por qué no puedes borrar una factura emitida.",
    emoji: "✏️",
    updated: "2026-12-16",
    minutes: 5,
    intro:
      "Te has equivocado en una factura que ya enviaste, o el cliente te devuelve parte del trabajo. Una factura emitida no se borra ni se edita: se corrige con una factura rectificativa. Te explicamos cuándo y cómo hacerla.",
    sections: [
      {
        h: "Cuándo hay que hacer una factura rectificativa",
        list: [
          "Cuando la factura tiene un error o le falta un dato obligatorio (el NIF del cliente, la dirección, el tipo de IVA…).",
          "Cuando el IVA o la retención están mal calculados.",
          "Cuando hay una devolución, total o parcial.",
          "Cuando haces un descuento o una bonificación después de emitir la factura.",
          "Cuando el cliente no paga y quieres recuperar el IVA que ya ingresaste (con requisitos especiales).",
        ],
      },
      {
        h: "Qué debe llevar",
        list: [
          "Una numeración propia, en una serie distinta de la de tus facturas normales (por ejemplo, R-2027-001).",
          "La palabra «rectificativa» bien visible.",
          "El número y la fecha de la factura que corriges.",
          "El motivo de la rectificación.",
          "Los importes corregidos y todos los datos obligatorios de una factura.",
        ],
      },
      {
        h: "Dos formas de hacerla",
        p: [
          "Por diferencias: solo reflejas lo que cambia, en negativo si baja. Por ejemplo, si facturaste 1.000 € y eran 800 €, la rectificativa es de −200 € de base, con su IVA en negativo.",
          "Por sustitución: anulas la factura original y emites la correcta completa. En la rectificativa indicas el importe original, el corregido y la diferencia.",
          "Si en un mismo periodo tienes varias correcciones al mismo cliente, puedes agruparlas en una sola factura rectificativa.",
        ],
      },
      {
        h: "Plazos",
        p: [
          "Debes hacerla en cuanto detectes el error o se produzca la causa, y como máximo en los 4 años siguientes a la fecha de la factura original. Declara la rectificativa en el trimestre en que la emites.",
        ],
      },
      {
        h: "Facturas impagadas",
        p: [
          "Si un cliente no te paga, puedes recuperar el IVA que adelantaste emitiendo una factura rectificativa, pero solo si cumples requisitos estrictos: que pase el plazo legal desde la factura, que hayas reclamado el pago por vía judicial o con requerimiento notarial y que lo comuniques a Hacienda en plazo. Revísalo con tu gestoría antes de hacerla.",
        ],
      },
    ],
    cta: {
      text: "Haz tu factura rectificativa con IVA y retención calculados: pon el número de la serie R y el motivo en las notas.",
      href: "/herramientas-gratis/generador-facturas",
      label: "Generador de facturas gratis",
    },
    faqs: [
      {
        q: "¿Puedo anular una factura y hacer otra con el mismo número?",
        a: "No. La numeración debe ser correlativa y sin huecos: una factura emitida se corrige con una factura rectificativa, no se borra.",
      },
      {
        q: "¿Hace falta una rectificativa por una errata en la dirección?",
        a: "Si afecta a un dato obligatorio de la factura, sí. Si la factura todavía no se ha enviado ni registrado, consulta con tu gestoría la forma más sencilla de corregirla.",
      },
      {
        q: "¿Una factura rectificativa puede ser en negativo?",
        a: "Sí: cuando haces la rectificación por diferencias y el importe baja, la base, el IVA y la retención van en negativo.",
      },
    ],
  },
  {
    slug: "retencion-irpf-facturas",
    title: "Retención de IRPF en las facturas: ¿15 % o 7 %? Quién la aplica y cuándo",
    metaTitle: "Factura con retención IRPF: 15 % o 7 %, cuándo aplicarla y ejemplo",
    description:
      "Cuándo lleva retención una factura de autónomo, por qué es del 15 % o del 7 % los primeros años, quién no la aplica (particulares, actividades empresariales, clientes extranjeros) y un ejemplo de cálculo.",
    emoji: "➗",
    updated: "2026-12-21",
    minutes: 7,
    intro:
      "La retención de IRPF es la parte de tu factura que tu cliente no te paga a ti, sino a Hacienda, como adelanto de tu Renta. No todas las facturas la llevan y no siempre es del mismo porcentaje. Aquí tienes las reglas claras.",
    sections: [
      {
        h: "Cuándo lleva retención una factura",
        p: ["Se tienen que cumplir dos condiciones a la vez:"],
        list: [
          "Tu actividad es profesional o artística (abogados, diseñadores, consultores, programadores, traductores, músicos…). Lo indica tu epígrafe del IAE en el alta de Hacienda.",
          "Tu cliente es una empresa o un autónomo español, que es quien está obligado a retener.",
        ],
      },
      {
        h: "Quién no aplica retención",
        list: [
          "Si facturas a un particular: los particulares no retienen.",
          "Si tu actividad es empresarial (comercio, hostelería, peluquería, reformas, talleres…) y estás en estimación directa.",
          "Si tu cliente es una empresa de otro país: no está obligado a retener en España.",
        ],
      },
      {
        h: "15 % o 7 %",
        p: [
          "El tipo general es el 15 %. Durante el año en que empiezas tu actividad profesional y los dos siguientes puedes aplicar el 7 %, siempre que no hayas ejercido ninguna actividad profesional en el año anterior a tu alta.",
          "Para aplicar el 7 % tienes que comunicárselo por escrito a tu cliente (basta un documento firmado indicando que cumples los requisitos). A partir del cuarto año, vuelves al 15 %.",
        ],
      },
      {
        h: "Otros casos",
        list: [
          "Actividades en módulos como reformas, carpintería o transporte: el cliente empresa te retiene el 1 %.",
          "Actividades agrícolas y ganaderas: el 2 % (1 % en algunas ganaderías).",
          "Alquiler de un local a una empresa: el 19 %.",
        ],
      },
      {
        h: "Ejemplo de factura con retención",
        list: [
          "Base imponible: 1.000,00 €",
          "IVA (21 %): +210,00 €",
          "Retención IRPF (15 %): −150,00 €",
          "Total a cobrar: 1.060,00 €",
        ],
        p: [
          "La retención se calcula siempre sobre la base, sin IVA. Tu cliente ingresa los 150 € en Hacienda con su modelo 111 y tú los restas en tu Renta: no es dinero perdido, es un adelanto.",
        ],
      },
      {
        h: "Cuánto facturar para cobrar una cantidad limpia",
        p: [
          "Divide lo que quieres cobrar (sin IVA) entre 1 menos la retención. Para que te queden 1.000 € con un 15 %: 1.000 ÷ 0,85 = 1.176,47 € de base. Con el 7 %: 1.000 ÷ 0,93 = 1.075,27 €. Luego suma el IVA a esa base.",
        ],
      },
      {
        h: "Totales con retención del 15 % y del 7 %",
        list: [
          "Base 500 €: con IVA del 21 % y retención del 15 %, cobras 530 €; con el 7 %, 570 €.",
          "Base 1.000 €: 1.060 € con el 15 % y 1.140 € con el 7 %.",
          "Base 2.000 €: 2.120 € con el 15 % y 2.280 € con el 7 %.",
        ],
      },
      {
        h: "La retención y el modelo 130",
        p: [
          "Si al menos el 70 % de tus ingresos del año anterior llevaron retención, normalmente no tienes que presentar el modelo 130 cada trimestre: las retenciones ya hacen de pago a cuenta. Si te retienen poco, sí lo presentas y en él restas las retenciones que te han hecho.",
        ],
      },
    ],
    cta: {
      text: "Calcula el total de una factura con IVA y retención en un momento.",
      href: "/herramientas-gratis/calculadora-factura-irpf",
      label: "Calculadora de factura con IRPF",
    },
    faqs: [
      {
        q: "¿Puedo elegir no aplicar retención?",
        a: "No. Si eres profesional y tu cliente es una empresa o un autónomo español, la retención es obligatoria: es tu cliente quien está obligado a practicarla.",
      },
      {
        q: "¿Cuánto tiempo puedo aplicar el 7 %?",
        a: "El año de alta y los dos siguientes, si no ejerciste ninguna actividad profesional en el año anterior al alta.",
      },
      {
        q: "¿La retención se calcula con IVA?",
        a: "No: siempre sobre la base imponible, sin IVA.",
      },
      {
        q: "¿Qué pasa si mi cliente no me aplica la retención?",
        a: "Si estaba obligado y no la aplica, el responsable ante Hacienda es él. Lo mejor es corregirlo con una factura rectificativa con la retención correcta.",
      },
      {
        q: "¿Cómo se pone la retención en la factura?",
        a: "En una línea debajo del IVA, en negativo y con el porcentaje: «Retención IRPF (15 %): −150,00 €». El total es lo que te paga el cliente.",
      },
      {
        q: "¿Qué hago con las retenciones en la Renta?",
        a: "Se restan de lo que te sale a pagar. Tus clientes te envían a principios de año un certificado con las retenciones que te practicaron.",
      },
    ],
  },
  {
    slug: "modelo-130-paso-a-paso",
    title: "Modelo 130 paso a paso: el pago fraccionado del IRPF para autónomos",
    metaTitle: "Modelo 130 paso a paso: quién lo presenta, cómo se calcula y plazos",
    description:
      "Qué es el modelo 130, quién tiene que presentarlo y quién no, cómo se calcula el 20 % con un ejemplo, la deducción de hasta 100 € y los plazos de cada trimestre.",
    emoji: "🧮",
    updated: "2026-12-20",
    minutes: 6,
    intro:
      "El modelo 130 es el adelanto trimestral de tu Renta. En vez de pagarlo todo en junio, vas ingresando cada trimestre el 20 % de lo que ganas. Te explicamos quién lo presenta, cómo se calcula y cuándo, con un ejemplo.",
    sections: [
      {
        h: "Quién tiene que presentarlo",
        p: [
          "Los autónomos que tributan en estimación directa (normal o simplificada) por su actividad económica. Los que están en módulos presentan el modelo 131.",
        ],
        list: [
          "No lo presentas si eres profesional y en el año anterior al menos el 70 % de tus ingresos de la actividad llevó retención de IRPF (porque tus clientes ya adelantan el impuesto por ti).",
          "Si cumples esa condición, puedes presentarlo igualmente de forma voluntaria, pero no es obligatorio.",
          "Si tu actividad es empresarial (comercio, hostelería, reformas…) normalmente sí tienes que presentarlo.",
        ],
      },
      {
        h: "Cómo se calcula",
        p: ["Las cifras son siempre acumuladas desde el 1 de enero hasta el final del trimestre:"],
        list: [
          "Ingresos de la actividad (sin IVA) menos gastos deducibles = rendimiento neto.",
          "El 20 % de ese rendimiento neto.",
          "Menos las retenciones que te hayan practicado en el año.",
          "Menos lo que ya pagaste en los modelos 130 de los trimestres anteriores del mismo año.",
          "Si el rendimiento neto del año anterior fue de 12.000 € o menos, puedes restar además una deducción de hasta 100 € por trimestre (100 € hasta 9.000 €, y 75, 50 o 25 € por cada tramo de 1.000 € hasta 12.000 €).",
        ],
      },
      {
        h: "Ejemplo",
        list: [
          "Primer trimestre: ingresos 6.000 €, gastos 1.500 € → rendimiento 4.500 € → 20 % = 900 €. Sin retenciones: pagas 900 €.",
          "Segundo trimestre (acumulado): ingresos 13.000 €, gastos 3.000 € → rendimiento 10.000 € → 20 % = 2.000 €. Menos los 900 € ya pagados: pagas 1.100 €.",
        ],
        p: ["Si el resultado sale negativo, presentas el modelo igualmente con resultado cero: lo negativo se compensa en los trimestres siguientes del mismo año."],
      },
      {
        h: "Plazos",
        list: [
          "Primer trimestre: del 1 al 20 de abril.",
          "Segundo trimestre: del 1 al 20 de julio.",
          "Tercer trimestre: del 1 al 20 de octubre.",
          "Cuarto trimestre: del 1 al 30 de enero del año siguiente. En 2027, hasta el lunes 1 de febrero, porque el 30 cae en sábado.",
        ],
        p: ["Si domicilias el pago, el plazo termina unos días antes. Si el último día cae en festivo o fin de semana, se pasa al siguiente día hábil."],
      },
      {
        h: "Qué gastos cuentan",
        p: [
          "Los gastos deducibles de tu actividad: cuota de autónomos, gestoría, material, suministros afectos, software, seguros, formación… Siempre con factura y relacionados con tu trabajo. Los impuestos como el propio IRPF o las sanciones no cuentan.",
        ],
      },
    ],
    cta: {
      text: "Masquedf calcula el resumen del 303 y del 130 de cada trimestre con tus facturas y gastos, y se lo puedes mandar a tu gestoría en un clic.",
      href: "/novedades#gestoria",
      label: "Ver cómo funciona",
    },
    faqs: [
      {
        q: "¿Tengo que presentar el modelo 130 si no he facturado nada?",
        a: "Sí, si estás obligado a presentarlo: se presenta con resultado cero aunque no hayas tenido ingresos en el trimestre.",
      },
      {
        q: "¿El modelo 130 es un impuesto extra?",
        a: "No. Es un adelanto de tu Renta: en la declaración anual restas todo lo que hayas pagado con los modelos 130.",
      },
      {
        q: "¿Qué pasa si se me olvida presentarlo?",
        a: "Si lo presentas tarde sin que Hacienda te lo haya requerido, pagas un recargo según el retraso. Si te lo requiere Hacienda, puede haber sanción. Consulta tu caso con tu gestoría.",
      },
    ],
  },
  {
    slug: "modelo-111-paso-a-paso",
    title: "Modelo 111: las retenciones que tienes que ingresar como autónomo",
    metaTitle: "Modelo 111 para autónomos: quién lo presenta, ejemplo y plazos",
    description:
      "Qué es el modelo 111, cuándo lo tiene que presentar un autónomo (facturas de profesionales con retención y nóminas), cómo se rellena con un ejemplo y los plazos de cada trimestre.",
    emoji: "📤",
    updated: "2026-12-18",
    minutes: 5,
    intro:
      "Si pagas a un profesional que te factura con retención de IRPF (tu gestoría, un abogado, un diseñador freelance) o tienes trabajadores, esa retención no se la pagas a él: la ingresas tú a Hacienda con el modelo 111. Te explicamos cuándo te toca y cómo hacerlo.",
    sections: [
      {
        h: "Quién tiene que presentarlo",
        list: [
          "Autónomos que pagan facturas de profesionales con retención de IRPF (15 %, o 7 % si el profesional está en sus primeros años).",
          "Autónomos con trabajadores en nómina: las retenciones de sus nóminas también van en el 111.",
          "Si en un trimestre no has pagado ninguna factura ni nómina con retención, no tienes que presentarlo.",
        ],
      },
      {
        h: "Cómo funciona, con un ejemplo",
        p: ["Tu gestoría te factura 100 € más IVA, con retención del 15 %:"],
        list: [
          "Base: 100 €. IVA 21 %: 21 €. Retención 15 %: −15 €.",
          "Le pagas a la gestoría 106 € (100 + 21 − 15).",
          "Los 15 € de la retención los ingresas tú a Hacienda en el modelo 111 del trimestre.",
          "En el 111 sumas todas las retenciones del trimestre: número de perceptores, base total y retención total.",
        ],
      },
      {
        h: "Plazos",
        list: [
          "Primer trimestre: del 1 al 20 de abril.",
          "Segundo trimestre: del 1 al 20 de julio.",
          "Tercer trimestre: del 1 al 20 de octubre.",
          "Cuarto trimestre: del 1 al 20 de enero del año siguiente.",
          "Además, en enero presentas el resumen anual de estas retenciones: el modelo 190.",
        ],
        p: ["Las grandes empresas lo presentan cada mes; un autónomo normal, cada trimestre."],
      },
      {
        h: "Errores habituales",
        list: [
          "Pagar al profesional el total sin restar la retención: entonces la retención te la comes tú.",
          "Olvidar el 111 del trimestre en que pagaste una sola factura con retención.",
          "Confundirlo con el 115, que es el de las retenciones del alquiler de un local.",
        ],
      },
    ],
    cta: {
      text: "Calcula al momento el IVA, la retención y el total a pagar de cualquier factura con nuestra calculadora gratis.",
      href: "/herramientas-gratis/calculadora-factura-irpf",
      label: "Calcular una factura con retención",
    },
    faqs: [
      {
        q: "¿Tengo que presentar el modelo 111 si no tengo trabajadores?",
        a: "Sí, en los trimestres en que hayas pagado alguna factura a un profesional con retención de IRPF. Si no has pagado ninguna, no lo presentas.",
      },
      {
        q: "¿Cuál es la diferencia entre el modelo 111 y el 130?",
        a: "En el 130 adelantas tu propio IRPF. En el 111 ingresas las retenciones que has hecho a otros (profesionales o trabajadores).",
      },
      {
        q: "¿Qué es el modelo 190?",
        a: "El resumen anual del 111: en enero informas de todas las retenciones del año, con los datos de cada perceptor.",
      },
    ],
  },
  {
    slug: "modelo-115-alquiler-local",
    title: "Modelo 115: la retención del alquiler de tu local u oficina",
    metaTitle: "Modelo 115 para autónomos: retención del 19 % del alquiler, ejemplo y plazos",
    description:
      "Si alquilas un local u oficina para tu negocio, tienes que retener el 19 % y presentar el modelo 115. Quién lo presenta, ejemplo de factura y plazos.",
    emoji: "🏢",
    updated: "2026-12-18",
    minutes: 4,
    intro:
      "Cuando un autónomo alquila un local, oficina o nave para su actividad, en general tiene que retener el 19 % del alquiler e ingresarlo a Hacienda con el modelo 115. Así funciona.",
    sections: [
      {
        h: "Quién tiene que presentarlo",
        list: [
          "Autónomos y empresas que pagan el alquiler de un inmueble urbano (local, oficina, nave) para su actividad.",
          "No se aplica al alquiler de tu vivienda habitual, aunque trabajes desde casa.",
          "Hay excepciones en las que no se retiene: por ejemplo, si el total que pagas al mismo arrendador en el año no supera 900 €, o si el arrendador te da un certificado de Hacienda que le exime.",
        ],
      },
      {
        h: "Ejemplo",
        p: ["Alquiler de una oficina de 500 € al mes más IVA:"],
        list: [
          "Base: 500 €. IVA 21 %: 105 €. Retención 19 %: −95 €.",
          "Pagas al arrendador 510 € (500 + 105 − 95).",
          "Los 95 € los ingresas tú en el 115: en el trimestre, 285 € (3 × 95).",
          "El IVA del alquiler te lo puedes deducir en el 303 y el alquiler es gasto deducible.",
        ],
      },
      {
        h: "Plazos",
        list: [
          "Primer trimestre: del 1 al 20 de abril.",
          "Segundo trimestre: del 1 al 20 de julio.",
          "Tercer trimestre: del 1 al 20 de octubre.",
          "Cuarto trimestre: del 1 al 20 de enero del año siguiente.",
          "En enero presentas además el resumen anual: el modelo 180.",
        ],
      },
    ],
    cta: {
      text: "Calcula la retención, el IVA y el total de cualquier factura en segundos, gratis.",
      href: "/herramientas-gratis/calculadora-factura-irpf",
      label: "Abrir la calculadora",
    },
    faqs: [
      {
        q: "¿Si trabajo desde casa presento el modelo 115?",
        a: "No. El 115 es para el alquiler de inmuebles urbanos dedicados a la actividad, no para tu vivienda habitual.",
      },
      {
        q: "¿Quién paga la retención, el casero o yo?",
        a: "La retención es un adelanto del impuesto del arrendador, pero eres tú quien se la descuenta de lo que le pagas y la ingresa a Hacienda.",
      },
      {
        q: "¿Qué pasa si el arrendador no me factura con retención?",
        a: "Si estás obligado a retener, la obligación es tuya: Hacienda puede reclamarte la retención aunque no la hayas descontado. Habla con el arrendador para que la factura la incluya.",
      },
    ],
  },
  {
    slug: "modelo-390-resumen-anual-iva",
    title: "Modelo 390: el resumen anual del IVA",
    metaTitle: "Modelo 390: qué es, quién lo presenta y plazo (enero)",
    description:
      "El modelo 390 es el resumen anual de tus modelos 303. Qué incluye, quién está exonerado, cómo cuadrarlo y el plazo de presentación en enero.",
    emoji: "📚",
    updated: "2026-12-20",
    minutes: 4,
    intro:
      "El 390 no es un pago: es la declaración informativa que resume todo el IVA del año que ya has declarado en tus cuatro modelos 303. Se presenta en enero.",
    sections: [
      {
        h: "Qué es y qué incluye",
        list: [
          "El total del año de tu IVA repercutido (el que cobras) y soportado (el que pagas), por tipos.",
          "Tus datos de actividad y el volumen de operaciones.",
          "Las cifras tienen que cuadrar con la suma de tus cuatro 303 del año.",
        ],
      },
      {
        h: "Quién lo presenta",
        p: [
          "En general, todos los autónomos que presentan el 303. Hay exoneraciones, por ejemplo para quienes llevan los libros en el SII o quienes solo tributan en el régimen simplificado del IVA (módulos) o solo alquilan inmuebles urbanos, con matices. Si tienes dudas, tu gestoría te lo confirma.",
        ],
      },
      {
        h: "Plazo",
        list: ["Del 1 al 30 de enero del año siguiente, a la vez que el 303 del cuarto trimestre.", "El 390 de 2026 se presenta hasta el lunes 1 de febrero de 2027, porque el 30 de enero cae en sábado."],
      },
      {
        h: "Cómo hacerlo sin errores",
        list: [
          "Revisa que todas tus facturas emitidas y recibidas del año estén registradas.",
          "Suma tus cuatro 303 y comprueba que coinciden con los totales del 390.",
          "Si en algún trimestre te equivocaste, corrige antes con una declaración complementaria.",
        ],
      },
    ],
    cta: {
      text: "Calcula el IVA de cada trimestre con la calculadora del modelo 303, gratis.",
      href: "/herramientas-gratis/calculadora-modelo-303",
      label: "Calcular mi 303",
    },
    faqs: [
      {
        q: "¿En el 390 se paga algo?",
        a: "No. Es una declaración informativa: el IVA ya lo has pagado (o compensado) en tus modelos 303.",
      },
      {
        q: "¿Si me di de alta a mitad de año presento el 390?",
        a: "Sí, con las operaciones desde tu alta hasta el 31 de diciembre.",
      },
    ],
  },
  {
    slug: "modelo-347-operaciones-terceros",
    title: "Modelo 347: operaciones con terceros de más de 3.005,06 €",
    metaTitle: "Modelo 347 para autónomos: quién lo presenta, qué incluye y plazo",
    description:
      "Si con un mismo cliente o proveedor superas 3.005,06 € en el año, tienes que declararlo en el modelo 347 en febrero. Qué se incluye, qué no y cómo prepararlo.",
    emoji: "🤝",
    updated: "2026-12-18",
    minutes: 4,
    intro:
      "El modelo 347 es una declaración informativa: le cuentas a Hacienda con qué clientes y proveedores has tenido operaciones de más de 3.005,06 € (IVA incluido) en el año. Hacienda cruza los datos de unos y otros.",
    sections: [
      {
        h: "Quién lo presenta",
        list: [
          "Autónomos y empresas que, con una misma persona o entidad, hayan superado 3.005,06 € en el año, sumando todas las operaciones con IVA incluido.",
          "Cuenta tanto lo que vendes a un cliente como lo que compras a un proveedor (por separado).",
          "Si no superas ese importe con nadie, no lo presentas.",
        ],
      },
      {
        h: "Qué no se incluye",
        list: [
          "Las facturas con retención de IRPF (por ejemplo, las de profesionales o el alquiler con retención): ya se declaran en los modelos 190 y 180.",
          "Las operaciones intracomunitarias que ya declaras en el 349.",
          "Las importaciones y exportaciones de bienes.",
          "Si llevas los libros en el SII, tampoco lo presentas.",
        ],
      },
      {
        h: "Plazo y cómo prepararlo",
        list: [
          "Se presenta del 1 al 28 de febrero (29 en año bisiesto) con los datos del año anterior.",
          "Para cada cliente o proveedor: NIF, nombre y el importe de cada trimestre por separado.",
          "Avisa a tus clientes y proveedores habituales de las cifras que vas a declarar: si no coinciden con las suyas, Hacienda puede pedir explicaciones.",
        ],
      },
    ],
    cta: {
      text: "Con Masquedf tienes todas tus facturas y gastos por cliente y proveedor, listos para mandar a tu gestoría.",
      href: "/novedades#gestoria",
      label: "Ver cómo funciona",
    },
    faqs: [
      {
        q: "¿El límite de 3.005,06 € es con IVA o sin IVA?",
        a: "Con IVA incluido: se suma el total de las facturas del año con esa persona o entidad.",
      },
      {
        q: "¿Los cobros en efectivo se declaran?",
        a: "Sí: además, los cobros en metálico de más de 6.000 € con un mismo cliente se indican aparte en el 347.",
      },
    ],
  },
  {
    slug: "modelo-349-operaciones-intracomunitarias",
    title: "Modelo 349: facturar a clientes de la Unión Europea",
    metaTitle: "Modelo 349 para autónomos: operaciones intracomunitarias, ROI y plazos",
    description:
      "Si vendes o prestas servicios a empresas de otros países de la UE sin IVA, tienes que estar en el ROI y presentar el modelo 349. Qué incluye, claves y plazos.",
    emoji: "🇪🇺",
    updated: "2026-12-20",
    minutes: 5,
    intro:
      "Cuando facturas a una empresa de otro país de la UE con NIF-IVA válido, normalmente no le cobras IVA (inversión del sujeto pasivo). A cambio, informas de esas operaciones a Hacienda en el modelo 349.",
    sections: [
      {
        h: "Antes de nada: el ROI",
        p: [
          "Para operar sin IVA con empresas de la UE tienes que estar dado de alta en el Registro de Operadores Intracomunitarios (ROI). Se pide con el modelo 036. Tu cliente también tiene que estar en el registro de su país: compruébalo en el VIES de la Comisión Europea.",
        ],
      },
      {
        h: "Qué operaciones se incluyen",
        list: [
          "Servicios que prestas a empresas de otros países de la UE (clave S).",
          "Servicios que te prestan empresas de la UE, como software o publicidad facturados desde otro país (clave I).",
          "Entregas y compras de bienes a empresas de la UE (claves E y A).",
          "Para cada operación: NIF-IVA del cliente o proveedor, nombre, clave e importe sin IVA.",
        ],
      },
      {
        h: "Plazos",
        list: [
          "Se presenta del 1 al 20 del mes siguiente al periodo; el de diciembre o del cuarto trimestre, hasta el 30 de enero (en 2027, hasta el 1 de febrero, porque el 30 es sábado).",
          "Es trimestral si tus entregas de bienes y prestaciones de servicios intracomunitarias no superan 50.000 € en el trimestre ni en ninguno de los cuatro anteriores. Si no, es mensual.",
          "Solo lo presentas en los periodos en que hayas tenido operaciones intracomunitarias.",
        ],
      },
      {
        h: "Cómo se refleja en la factura y en el 303",
        list: [
          "En la factura: IVA 0 y la mención «Inversión del sujeto pasivo».",
          "Esas operaciones también aparecen en tu modelo 303 en sus casillas propias.",
        ],
      },
    ],
    cta: {
      text: "Haz facturas a clientes extranjeros con la mención correcta en el generador gratis.",
      href: "/herramientas-gratis/generador-facturas",
      label: "Crear factura",
    },
    faqs: [
      {
        q: "¿Si facturo a un particular de otro país de la UE presento el 349?",
        a: "No. El 349 es para operaciones con empresas o profesionales con NIF-IVA. A los particulares, en general, les cobras el IVA que corresponda.",
      },
      {
        q: "¿Las suscripciones a software extranjero van en el 349?",
        a: "Si te las factura una empresa de otro país de la UE sin IVA, sí: son adquisiciones de servicios intracomunitarios (clave I) y también van en el 303 por inversión del sujeto pasivo.",
      },
      {
        q: "¿Qué pasa si no estoy en el ROI?",
        a: "No puedes aplicar la exención en las operaciones intracomunitarias de bienes ni facturar como operador intracomunitario. Date de alta con el modelo 036 antes de empezar.",
      },
    ],
  },
  {
    slug: "que-enviar-a-la-gestoria",
    title: "Qué enviar a tu gestoría cada trimestre (lista completa para autónomos)",
    metaTitle: "Qué documentación enviar a la gestoría cada trimestre: lista para autónomos",
    description:
      "La lista de lo que tu gestoría necesita cada trimestre para presentar el IVA y el IRPF: facturas emitidas, gastos, extractos y casos especiales, y cómo mandarlo ordenado.",
    emoji: "📦",
    updated: "2026-12-20",
    minutes: 5,
    intro:
      "Cada trimestre tu gestoría tiene que presentar tus impuestos y para eso necesita tus papeles a tiempo y ordenados. Esta es la lista de lo que suelen pedir, para que no te falte nada ni tengas que reenviar correos.",
    sections: [
      {
        h: "Lo básico, todos los trimestres",
        list: [
          "Facturas emitidas: todas las del trimestre, en PDF, incluidas las rectificativas y las anuladas, en orden de número.",
          "Facturas de gastos: las facturas completas de tus compras y gastos de la actividad (con tu NIF), no solo los tiques, si quieres deducir el IVA.",
          "Un listado de ingresos y gastos: una hoja con fecha, concepto, base, IVA y total ahorra mucho trabajo.",
          "Recibos de la cuota de autónomos.",
          "Extractos bancarios de la cuenta que usas para el negocio, si tu gestoría los pide.",
        ],
      },
      {
        h: "Si te afecta alguno de estos casos",
        list: [
          "Tienes trabajadores o pagas a profesionales que te facturan con retención: nóminas y facturas con IRPF (modelo 111).",
          "Alquilas un local: el contrato y los recibos del alquiler con retención (modelo 115).",
          "Compras o vendes a empresas de otros países de la UE: esas facturas por separado (modelo 349).",
          "Has comprado un ordenador, un vehículo u otro bien de inversión: la factura, porque se amortiza.",
          "Has cobrado subvenciones o ayudas: la resolución.",
        ],
      },
      {
        h: "Cuándo enviarlo",
        p: [
          "Los plazos de los modelos 303 y 130 terminan el día 20 de abril, julio y octubre, y el 30 de enero (en 2027, el 1 de febrero). Para que tu gestoría tenga margen, intenta mandarlo todo en los primeros 10 días del mes.",
        ],
      },
      {
        h: "Cómo mandarlo ordenado",
        list: [
          "Una carpeta por trimestre: «2026 T4».",
          "Dentro, «Facturas emitidas» y «Gastos», con los archivos nombrados por número o fecha.",
          "La hoja de ingresos y gastos y, si la tienes, una estimación del IVA y del IRPF del trimestre para comprobar.",
          "Todo en un solo email o en un único archivo ZIP, mejor que en veinte mensajes sueltos.",
        ],
      },
    ],
    cta: {
      text: "Con Masquedf es un botón: un ZIP con tus facturas en PDF, el Excel de ingresos y gastos y el resumen del 303 y el 130, listo para descargar o enviar a tu gestoría por email.",
      href: "/novedades#gestoria",
      label: "Ver «Envíalo a la gestoría»",
    },
    faqs: [
      {
        q: "¿Vale con mandar los tiques de compra?",
        a: "Para deducir el IVA necesitas factura completa con tu NIF. Un tique (factura simplificada) sin tus datos normalmente no permite deducir el IVA, aunque el gasto pueda contar en el IRPF.",
      },
      {
        q: "¿Tengo que guardar las facturas en papel?",
        a: "No: puedes conservarlas en formato electrónico, siempre que sean legibles y estén disponibles. Hay que guardarlas al menos 4 años (más si tu gestoría te lo recomienda).",
      },
      {
        q: "¿Y si se me olvida una factura de un trimestre anterior?",
        a: "Envíasela a tu gestoría en cuanto la encuentres: según el caso, se podrá incluir en el trimestre siguiente o habrá que corregir la declaración.",
      },
    ],
  },
  {
    slug: "programa-facturacion-autonomos",
    title: "Cómo elegir un programa de facturación para autónomos (y que cumpla VERI*FACTU)",
    metaTitle: "Programa de facturación para autónomos: cómo elegir y qué debe cumplir",
    description:
      "Qué tiene que tener un programa de facturación para autónomos en España: datos obligatorios de la factura, VERI*FACTU, rectificativas, IVA e IRPF, gestoría y precio. Con una lista para comparar.",
    emoji: "🧾",
    updated: "2026-12-18",
    minutes: 6,
    intro:
      "Hay decenas de programas de facturación y casi todos prometen lo mismo. Esta lista te ayuda a fijarte en lo que de verdad importa a un autónomo: que tus facturas sean legales, que cumpla VERI*FACTU, que te ahorre tiempo con la gestoría y que no pagues de más.",
    sections: [
      {
        h: "Lo que debe llevar cada factura",
        p: ["El programa tiene que incluir todos los datos obligatorios del Reglamento de facturación (Real Decreto 1619/2012):"],
        list: [
          "Número y serie correlativos, y fecha de expedición.",
          "Nombre o razón social, NIF y domicilio tuyos y de tu cliente.",
          "Descripción de lo que facturas, base imponible, tipo y cuota de IVA (o IGIC en Canarias) y, si aplica, la retención de IRPF.",
          "La fecha de la operación si es distinta de la de la factura y, si no lleva IVA, el motivo de la exención.",
        ],
      },
      {
        h: "Que cumpla VERI*FACTU",
        list: [
          "El fabricante debe firmar una declaración responsable de que el sistema cumple el Reglamento (Real Decreto 1007/2023). No hay una «homologación» oficial: pide ver esa declaración.",
          "Cada factura debe generar un registro con huella encadenada y llevar el código QR tributario.",
          "Las facturas emitidas no se pueden modificar ni borrar: se corrigen con una factura rectificativa.",
          "Mejor si funciona en modalidad VERI*FACTU (envía los registros a Hacienda): es la más sencilla para un autónomo.",
        ],
      },
      {
        h: "Lo que te ahorra tiempo",
        list: [
          "IVA, IGIC e IRPF calculados solos y numeración automática.",
          "Presupuestos que se convierten en factura sin volver a escribirlos.",
          "Exportación para la gestoría: facturas en PDF, Excel de ingresos y gastos y resumen de los modelos 303 y 130.",
          "Que funcione en el móvil, para facturar en el momento.",
        ],
      },
      {
        h: "Precio y letra pequeña",
        list: [
          "Mira el precio con IVA y si sube al acabar la oferta de bienvenida.",
          "Comprueba si hay permanencia y cómo se cancela.",
          "Asegúrate de que puedes descargar todos tus datos si te vas.",
          "Desconfía de los programas gratis sin modelo de negocio claro: tus datos fiscales son importantes.",
        ],
      },
    ],
    cta: {
      text: "Masquedf cumple esta lista por 4,99 €/mes con IVA, sin permanencia: facturas con tu logo, preparado para VERI*FACTU, presupuestos que se aceptan con un clic y envío a la gestoría. Pruébalo gratis.",
      href: "/registro",
      label: "Probar Masquedf gratis",
    },
    faqs: [
      {
        q: "¿Puedo seguir haciendo facturas en Word o Excel?",
        a: "Un procesador de textos o una hoja de cálculo usados como simple plantilla, en principio, no se consideran un sistema de facturación; si se les añaden automatismos, la cosa puede cambiar. Consulta las preguntas frecuentes de la Agencia Tributaria y, ante la duda, usa un programa que cumpla VERI*FACTU.",
      },
      {
        q: "¿Qué pasa si mi programa no cumple VERI*FACTU?",
        a: "La Ley Antifraude prevé sanciones de hasta 50.000 € por ejercicio para quien use un sistema que no cumpla, además de las del fabricante.",
      },
      {
        q: "¿Cuándo es obligatorio VERI*FACTU?",
        a: "Con el Real Decreto-ley 43/2026, la fecha prevista es el 6 de octubre de 2028, pendiente de convalidación en el Congreso. Consulta la web de la Agencia Tributaria para confirmarla.",
      },
    ],
  },
  {
    slug: "primera-factura-autonomo",
    title: "Cómo hacer tu primera factura como autónomo: paso a paso y con ejemplo",
    metaTitle: "Primera factura de autónomo: paso a paso, datos obligatorios y ejemplo",
    description:
      "Cómo hacer tu primera factura como autónomo en España: qué datos debe llevar, cómo numerarla, cuánto IVA e IRPF aplicar y un ejemplo con números. En 2 minutos y sin errores.",
    emoji: "✨",
    updated: "2026-12-18",
    minutes: 6,
    intro:
      "Te acabas de dar de alta y llega el momento: tu primera factura. No es difícil, pero hay datos que no pueden faltar y dos impuestos que conviene entender bien (IVA e IRPF). Aquí tienes los pasos, un ejemplo con números y los errores más habituales.",
    sections: [
      {
        h: "1. Prepara tus datos y los de tu cliente",
        list: [
          "Tuyos: nombre y apellidos (o razón social), NIF y domicilio fiscal.",
          "De tu cliente: nombre o razón social, NIF y domicilio, obligatorios en la factura completa. Si vendes a un particular por importes pequeños, puede bastar una factura simplificada.",
          "Opcional pero útil: tu logo, tu email o teléfono y tu IBAN para que te paguen por transferencia.",
        ],
      },
      {
        h: "2. Ponle número y fecha",
        list: [
          "La numeración debe ser correlativa y sin saltos: por ejemplo F-2026-0001, F-2026-0002…",
          "Puedes usar series distintas (por ejemplo una para rectificativas, R-2026-0001), pero cada serie va seguida.",
          "La fecha de expedición es la del día en que haces la factura. Si el trabajo se hizo en otra fecha, indica también la fecha de la operación.",
        ],
      },
      {
        h: "3. Describe el trabajo y el importe",
        p: [
          "Explica qué has hecho o vendido de forma clara («Diseño de logotipo y manual de marca», «10 horas de consultoría en marzo») y pon el importe sin impuestos: es la base imponible.",
        ],
      },
      {
        h: "4. Calcula el IVA y la retención de IRPF",
        list: [
          "IVA: lo normal es el 21 %. Hay tipos reducidos (10 % y 4 %) y operaciones exentas; en Canarias se aplica IGIC en lugar de IVA.",
          "IRPF: si eres profesional (actividad del grupo de profesionales del IAE) y facturas a una empresa u otro autónomo, retienes un 15 %, o un 7 % el año de alta y los dos siguientes. A particulares no se retiene.",
          "Total a cobrar = base + IVA − retención de IRPF.",
        ],
      },
      {
        h: "Ejemplo con números",
        list: [
          "Base imponible: 450,00 €",
          "IVA (21 %): + 94,50 €",
          "Total factura: 544,50 €",
          "Retención de IRPF (15 %): − 67,50 €",
          "Total a cobrar: 477,00 €",
        ],
        p: ["El IVA (94,50 €) lo ingresarás en el modelo 303 del trimestre. La retención (67,50 €) la ingresa tu cliente a Hacienda a tu nombre y te la descuentas en la renta."],
      },
      {
        h: "Errores típicos en la primera factura",
        list: [
          "Saltarse números o empezar la numeración cada mes.",
          "Olvidar tu NIF o el de tu cliente.",
          "Aplicar retención a un particular, o no aplicarla a una empresa cuando eres profesional.",
          "Modificar o borrar una factura ya enviada: se corrige con una factura rectificativa.",
          "No guardar una copia: tienes que conservarlas al menos 4 años (6 a efectos mercantiles).",
        ],
      },
    ],
    cta: {
      text: "En Masquedf, «Primeros pasos» te guía en 2 minutos: tus datos, tu logo, tu cliente y tu primera factura, con vista previa en directo e IVA e IRPF calculados solos. Preparado para VERI*FACTU, por 4,99 €/mes.",
      href: "/registro",
      label: "Hacer mi primera factura",
    },
    faqs: [
      {
        q: "¿Puedo hacer una factura antes de darme de alta como autónomo?",
        a: "En general no: para facturar de forma habitual tienes que estar dado de alta en Hacienda (modelo 036/037) y, normalmente, en la Seguridad Social. Hay casos puntuales que conviene consultar con un asesor.",
      },
      {
        q: "¿Tengo que enviar la factura en papel?",
        a: "No. Puedes enviarla en PDF por email si tu cliente lo acepta, que es lo habitual. Guarda siempre una copia.",
      },
      {
        q: "¿Cuándo tengo que poner el 7 % de IRPF en vez del 15 %?",
        a: "El año en que empiezas la actividad profesional y los dos siguientes, siempre que no hayas ejercido una actividad profesional en el año anterior. Tienes que comunicárselo a tu cliente.",
      },
    ],
  },
  {
    slug: "tickets-gastos-autonomo",
    title: "Tickets y facturas de gastos: cómo guardarlos y deducirlos siendo autónomo",
    metaTitle: "Tickets de gastos de autónomo: cuáles valen, cómo guardarlos y deducir el IVA",
    description:
      "Qué tickets y facturas de gastos puedes deducir como autónomo, cuándo un ticket sirve para deducir el IVA, cuánto tiempo guardarlos y cómo apuntarlos sin perder ninguno (con una foto).",
    emoji: "📷",
    updated: "2026-12-18",
    minutes: 6,
    intro:
      "Cada tique que se pierde es dinero que pagas de más en el IVA y en la renta. La clave es saber qué documento pedir en cada compra y apuntar el gasto en el momento, no a final de trimestre.",
    sections: [
      {
        h: "Factura completa, factura simplificada y ticket",
        list: [
          "Factura completa: lleva tus datos (nombre, NIF y domicilio) como destinatario. Es la que te permite deducir el IVA sin problemas.",
          "Factura simplificada (lo que solemos llamar «ticket»): sirve para deducir el gasto en el IRPF si está relacionado con tu actividad y lo puedes justificar.",
          "Para deducir el IVA con una factura simplificada, tiene que incluir tu NIF y tu domicilio y la cuota de IVA desglosada. Si no, pide factura completa en el momento.",
        ],
      },
      {
        h: "Qué gastos puedes deducir",
        list: [
          "Los que estén vinculados a tu actividad, justificados con factura y anotados en tus libros.",
          "Habituales: material, software, cuota de autónomos, alquiler del local, asesoría, formación, teléfono e internet (en la parte afecta a la actividad).",
          "Las comidas con clientes o en desplazamientos tienen límites y requisitos: deben pagarse por medios electrónicos y estar ligadas a la actividad.",
        ],
      },
      {
        h: "Cuánto tiempo hay que guardarlos",
        list: [
          "Al menos 4 años a efectos fiscales (el plazo de prescripción), y 6 años según el Código de Comercio.",
          "Una foto o un escaneo sencillo te ayuda a no perder la información, pero no sustituye al original salvo que uses un sistema de digitalización certificada homologado por la Agencia Tributaria. Guarda el papel.",
          "Los tickets térmicos se borran con el tiempo: hacerles una foto en el momento te asegura poder leerlos más adelante.",
        ],
      },
      {
        h: "Un sistema que funciona",
        list: [
          "Apunta el gasto el mismo día, con foto incluida.",
          "Clasifícalo por categoría e indica el IVA soportado.",
          "Guarda los originales en un sobre o carpeta por trimestre.",
          "Al cerrar el trimestre, envía a tu gestoría el resumen de gastos e ingresos y los modelos 303 y 130.",
        ],
      },
    ],
    cta: {
      text: "Con Masquedf haces una foto al ticket o subes el PDF de la factura y la IA rellena el gasto: importe, fecha, IVA, categoría y proveedor. Luego lo mandas todo a la gestoría en un ZIP. 4,99 €/mes.",
      href: "/registro",
      label: "Probar los gastos con foto",
    },
    faqs: [
      {
        q: "¿Puedo deducirme un ticket sin mis datos?",
        a: "En el IRPF puede servir si el gasto está relacionado con tu actividad y lo justificas. Para deducir el IVA necesitas factura completa, o una simplificada que incluya tu NIF, tu domicilio y la cuota de IVA desglosada.",
      },
      {
        q: "¿Vale una foto del ticket como justificante?",
        a: "Una foto sencilla no sustituye al original. Solo la digitalización certificada con un software homologado por la Agencia Tributaria permite destruir el papel. Usa la foto para registrar el gasto y guarda el original.",
      },
      {
        q: "¿Qué hago si he perdido un ticket?",
        a: "Pide un duplicado al proveedor: está obligado a conservar una copia y puede expedirte un duplicado o una factura completa a tu nombre.",
      },
    ],
  },
  {
    slug: "factura-simplificada",
    title: "Factura simplificada (ticket): cuándo puedes hacerla y qué debe llevar",
    metaTitle: "Factura simplificada: límites (400 € y 3.000 €), requisitos y ejemplo",
    description:
      "Qué es una factura simplificada, cuándo la puedes emitir como autónomo (límite de 400 € o 3.000 € según la actividad), qué datos debe llevar y cuándo tienes que hacer una factura completa.",
    emoji: "🧾",
    updated: "2026-12-18",
    minutes: 5,
    intro:
      "La factura simplificada es la versión corta de la factura, la que sustituye a los antiguos tickets. Es muy útil si vendes a particulares, pero tiene límites y hay casos en los que estás obligado a hacer una factura completa.",
    sections: [
      {
        h: "Cuándo puedes hacer una factura simplificada",
        list: [
          "Cuando el importe no supera 400 € con IVA incluido.",
          "Cuando no supera 3.000 € con IVA incluido en ciertas actividades: ventas al por menor, hostelería y restauración, transporte de personas, peluquerías, aparcamientos, servicios de revelado, entre otras.",
          "En las facturas rectificativas.",
        ],
      },
      {
        h: "Qué datos debe llevar",
        list: [
          "Número y, en su caso, serie (correlativos).",
          "Fecha de expedición y, si es distinta, fecha de la operación.",
          "Tu NIF y tu nombre o razón social.",
          "Descripción de lo vendido o del servicio.",
          "Tipo de IVA aplicado (o «IVA incluido») y el importe total.",
        ],
      },
      {
        h: "Cuándo tienes que hacer una factura completa",
        list: [
          "Si tu cliente es empresario o profesional y te pide factura para deducirse el gasto.",
          "Si superas los límites de importe anteriores.",
          "En entregas intracomunitarias y otras operaciones con el extranjero que lo exigen.",
          "Si tu cliente necesita deducirse el IVA, la simplificada debe incluir además su NIF, su domicilio y la cuota de IVA desglosada.",
        ],
      },
      {
        h: "VERI*FACTU también aplica",
        p: [
          "Las facturas simplificadas también se registran en el sistema VERI*FACTU y llevan el código QR, igual que las completas. Usa un programa preparado para ello.",
        ],
      },
    ],
    cta: {
      text: "Masquedf te hace facturas completas con tus datos y los de tu cliente, IVA e IRPF calculados solos y preparadas para VERI*FACTU. Empieza con el asistente de primeros pasos: 2 minutos.",
      href: "/registro",
      label: "Probar Masquedf gratis",
    },
    faqs: [
      {
        q: "¿Un autónomo puede hacer facturas simplificadas?",
        a: "Sí, siempre que se cumplan los límites de importe o la actividad lo permita, y salvo que el cliente (empresario o profesional) pida factura completa.",
      },
      {
        q: "¿Es lo mismo un ticket que una factura simplificada?",
        a: "En la práctica sí: desde 2013 los tickets se sustituyeron por las facturas simplificadas, que deben llevar numeración, fecha, NIF del emisor y desglose del IVA aplicado.",
      },
      {
        q: "¿Puedo deducirme el IVA de una factura simplificada?",
        a: "Sí, si incluye tu NIF y domicilio como destinatario y la cuota de IVA desglosada.",
      },
    ],
  },
];

export function guide(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
