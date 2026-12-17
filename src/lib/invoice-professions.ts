/**
 * Modelos de factura por profesión (páginas para Google). Cada una abre el
 * generador gratis con el IVA, la retención y unos conceptos de ejemplo.
 * Revisa los tipos si cambia la normativa.
 */

export type ProfessionLine = { description: string; quantity: string; price: string };

export type ProfessionGroup = "digital" | "salud" | "oficios" | "profesionales" | "formacion";

/** Grupos del índice, en el orden en que se muestran. */
export const PROFESSION_GROUPS: { id: ProfessionGroup; label: string }[] = [
  { id: "digital", label: "Creativos y digital" },
  { id: "salud", label: "Salud, belleza y bienestar" },
  { id: "oficios", label: "Oficios, hogar y reformas" },
  { id: "profesionales", label: "Profesionales y servicios" },
  { id: "formacion", label: "Formación, deporte y espectáculos" },
];

export type Profession = {
  slug: string;
  group: ProfessionGroup;
  /** «diseñadores gráficos» → «Modelo de factura para diseñadores gráficos». */
  plural: string;
  emoji: string;
  vat: number;
  irpf: number;
  lines: ProfessionLine[];
  notes: string;
  intro: string;
  tips: string[];
  faqs: { q: string; a: string }[];
};

export const PROFESSIONS_PATH = "/modelo-factura";

const RET_PRO =
  "Si facturas a una empresa o a otro autónomo, aplica una retención de IRPF del 15 % (7 % el año en que te das de alta y los dos siguientes). Si facturas a un particular, sin retención.";
const EU_B2B =
  "Si tu cliente es una empresa de otro país de la UE con NIF-IVA válido (inscrita en el ROI), no repercutes IVA: indica «Inversión del sujeto pasivo» y declara la operación en el modelo 349.";

export const PROFESSIONS: Profession[] = [
  {
    slug: "disenadores",
    group: "digital",
    plural: "diseñadores gráficos",
    emoji: "🎨",
    vat: 21,
    irpf: 15,
    lines: [
      { description: "Diseño de logotipo y manual de marca", quantity: "1", price: "450" },
      { description: "Diseño de tarjetas de visita", quantity: "1", price: "80" },
    ],
    notes: "Incluye 2 rondas de cambios. Pago por transferencia a 30 días.",
    intro: "Factura tus proyectos de diseño (logotipos, branding, web, ilustración) con el IVA y la retención bien calculados, en 2 minutos.",
    tips: [
      "IVA: 21 % en los servicios de diseño.",
      RET_PRO,
      "Describe bien cada entregable y el número de rondas de cambios incluidas: evita discusiones después.",
      "Si cedes derechos de uso de tus diseños, puedes indicarlo en las notas.",
      EU_B2B,
    ],
    faqs: [
      { q: "¿Un diseñador tiene que aplicar retención?", a: "Sí, si factura a empresas o autónomos y está dado de alta en una actividad profesional: 15 %, o 7 % en los primeros años. A particulares, no." },
      { q: "¿Puedo facturar a un cliente de fuera de España?", a: "Sí. A empresas de la UE con NIF-IVA, sin IVA (inversión del sujeto pasivo). A clientes fuera de la UE, normalmente tampoco se repercute IVA español." },
    ],
  },
  {
    slug: "programadores",
    group: "digital",
    plural: "programadores y desarrolladores web",
    emoji: "💻",
    vat: 21,
    irpf: 15,
    lines: [
      { description: "Desarrollo de página web corporativa", quantity: "1", price: "1200" },
      { description: "Horas de mantenimiento", quantity: "10", price: "35" },
    ],
    notes: "Hosting y dominio no incluidos. Pago por transferencia a 30 días.",
    intro: "Factura tus desarrollos, horas de mantenimiento o proyectos de software con IVA y retención calculados al céntimo.",
    tips: [
      "IVA: 21 %.",
      RET_PRO,
      "Si cobras por horas, pon las horas como cantidad y tu tarifa como precio.",
      "Separa en líneas distintas el desarrollo, el mantenimiento y los gastos que repercutas (licencias, hosting).",
      EU_B2B,
    ],
    faqs: [
      { q: "¿Cómo facturo a una empresa extranjera?", a: "Si es de la UE y tiene NIF-IVA, sin IVA y con la mención «Inversión del sujeto pasivo». Si es de fuera de la UE, normalmente sin IVA español por reglas de localización. Revísalo con tu gestoría la primera vez." },
      { q: "¿Pongo retención si trabajo para una startup española?", a: "Sí: si tu cliente es empresa o autónomo y tu actividad es profesional, aplica el 15 % (o el 7 % en los primeros años)." },
    ],
  },
  {
    slug: "traductores",
    group: "digital",
    plural: "traductores",
    emoji: "🌍",
    vat: 21,
    irpf: 15,
    lines: [{ description: "Traducción inglés-español (palabras)", quantity: "3500", price: "0,08" }],
    notes: "Traducción revisada. Entrega en formato Word.",
    intro: "Crea facturas de traducción por palabras, por página o por proyecto, con el IVA y la retención correctos.",
    tips: [
      "IVA: 21 %.",
      RET_PRO,
      "Si cobras por palabras, pon el número de palabras como cantidad y el precio por palabra (por ejemplo, 0,08).",
      EU_B2B,
      "Las traducciones juradas también llevan IVA del 21 %.",
    ],
    faqs: [
      { q: "¿Cómo pongo el precio por palabra?", a: "Escribe el número de palabras en «Cant.» y el precio por palabra en «Precio»: el generador multiplica y redondea al céntimo." },
      { q: "¿Y si traduzco para una agencia de otro país?", a: "Si es una empresa de la UE con NIF-IVA, factura sin IVA con la mención «Inversión del sujeto pasivo» y declárala en el modelo 349." },
    ],
  },
  {
    slug: "fotografos",
    group: "digital",
    plural: "fotógrafos",
    emoji: "📷",
    vat: 21,
    irpf: 0,
    lines: [
      { description: "Sesión de fotos de producto (media jornada)", quantity: "1", price: "350" },
      { description: "Edición de fotografías", quantity: "20", price: "6" },
    ],
    notes: "Entrega de fotografías editadas en alta resolución en un plazo de 7 días.",
    intro: "Factura sesiones, bodas, reportajes o fotografía de producto en un momento, con el IVA correcto.",
    tips: [
      "IVA: 21 %.",
      "La retención depende de tu epígrafe: si estás dado de alta como actividad empresarial (por ejemplo, el epígrafe 973 de servicios fotográficos), no aplicas retención. Si tu actividad es profesional o artística y facturas a empresas, aplica el 15 %.",
      "Si cedes derechos de imagen o de uso de las fotos, indícalo en las notas.",
      "Pide una señal al reservar y refléjala en la factura final.",
    ],
    faqs: [
      { q: "¿Un fotógrafo aplica retención de IRPF?", a: "Depende de su epígrafe del IAE. Con una actividad empresarial, no. Con una actividad profesional o artística facturando a empresas, sí (15 %). Consulta tu alta en Hacienda (modelo 036)." },
      { q: "¿Qué IVA lleva un reportaje de boda?", a: "El 21 %." },
    ],
  },
  {
    slug: "profesores-particulares",
    group: "formacion",
    plural: "profesores particulares",
    emoji: "📚",
    vat: 0,
    irpf: 0,
    lines: [{ description: "Clases particulares de matemáticas (horas)", quantity: "8", price: "20" }],
    notes: "Operación exenta de IVA según el artículo 20.Uno.10.º de la Ley 37/1992 del IVA.",
    intro: "Factura tus clases particulares sin IVA (exentas) y con la mención legal que exige Hacienda.",
    tips: [
      "Las clases particulares que da una persona física sobre materias de los planes de estudios oficiales (primaria, ESO, bachillerato, FP, universidad, idiomas…) están exentas de IVA. Pon IVA 0 % e incluye la mención de la exención.",
      "Si das clases a través de una academia (que es empresa), la academia te aplicará una retención del 15 %.",
      "Si las clases son de materias fuera de los planes de estudios (por ejemplo, ciertos cursos de ocio), sí llevan IVA del 21 %.",
    ],
    faqs: [
      { q: "¿Las clases particulares llevan IVA?", a: "No, si las da una persona física y son materias de los planes de estudios oficiales: están exentas (artículo 20.Uno.10.º de la Ley del IVA). En la factura hay que indicar la exención." },
      { q: "¿Tengo que presentar el modelo 303?", a: "Si todas tus operaciones están exentas de IVA, normalmente no. Confírmalo con tu gestoría al darte de alta." },
    ],
  },
  {
    slug: "psicologos",
    group: "salud",
    plural: "psicólogos",
    emoji: "🧠",
    vat: 0,
    irpf: 0,
    lines: [{ description: "Sesión de psicoterapia individual", quantity: "4", price: "60" }],
    notes: "Operación exenta de IVA según el artículo 20.Uno.3.º de la Ley 37/1992 del IVA.",
    intro: "Factura tus sesiones de terapia sin IVA (asistencia sanitaria exenta) y con la mención legal correcta.",
    tips: [
      "Las sesiones de psicología con fines de diagnóstico, prevención o tratamiento de la salud están exentas de IVA: pon 0 % e incluye la mención de la exención.",
      "A tus pacientes particulares no se les aplica retención. Si facturas a una clínica o empresa, aplica el 15 % (7 % en los primeros años).",
      "Los servicios que no son sanitarios (formación a empresas, selección de personal…) sí llevan IVA del 21 %.",
    ],
    faqs: [
      { q: "¿Un psicólogo cobra IVA?", a: "No en la atención sanitaria a personas: está exenta de IVA (artículo 20.Uno.3.º de la Ley del IVA). Sí lo cobra en servicios no sanitarios, como formación o selección de personal." },
      { q: "¿Qué datos del paciente pongo en la factura?", a: "Nombre, NIF y dirección. No incluyas datos de salud ni diagnósticos en el concepto: basta «Sesión de psicoterapia»." },
    ],
  },
  {
    slug: "fisioterapeutas",
    group: "salud",
    plural: "fisioterapeutas",
    emoji: "💆",
    vat: 0,
    irpf: 0,
    lines: [{ description: "Sesión de fisioterapia", quantity: "5", price: "40" }],
    notes: "Operación exenta de IVA según el artículo 20.Uno.3.º de la Ley 37/1992 del IVA.",
    intro: "Factura tus sesiones de fisioterapia exentas de IVA, con la mención legal y sin errores.",
    tips: [
      "La fisioterapia como asistencia sanitaria está exenta de IVA: pon 0 % e incluye la mención de la exención.",
      "A particulares, sin retención. Si facturas a una clínica, mutua o empresa, aplica el 15 % (7 % en los primeros años).",
      "Los masajes con fines estéticos o de relajación no son asistencia sanitaria y llevan IVA del 21 %.",
    ],
    faqs: [
      { q: "¿La fisioterapia lleva IVA?", a: "No, cuando es asistencia sanitaria prestada por un fisioterapeuta colegiado: está exenta (artículo 20.Uno.3.º de la Ley del IVA)." },
      { q: "¿Y si trabajo para una clínica?", a: "Le facturas a la clínica sin IVA (si es asistencia sanitaria) y con retención de IRPF del 15 % (o 7 % en los primeros años)." },
    ],
  },
  {
    slug: "fontaneros",
    group: "oficios",
    plural: "fontaneros",
    emoji: "🔧",
    vat: 21,
    irpf: 0,
    lines: [
      { description: "Reparación de fuga en baño (mano de obra)", quantity: "2", price: "35" },
      { description: "Materiales: llave de paso y racores", quantity: "1", price: "28,50" },
    ],
    notes: "Garantía de la reparación: 6 meses.",
    intro: "Factura reparaciones e instalaciones de fontanería con el IVA correcto, separando mano de obra y materiales.",
    tips: [
      "IVA general: 21 %.",
      "IVA reducido del 10 % en reparaciones y renovaciones de viviendas para particulares, si la vivienda se terminó hace al menos 2 años y los materiales que aportas no superan el 40 % del total.",
      "Como actividad empresarial, en estimación directa no aplicas retención de IRPF. Si estás en módulos y facturas a empresas, te retienen el 1 %.",
      "Separa en líneas la mano de obra y los materiales.",
    ],
    faqs: [
      { q: "¿Cuándo puedo poner IVA del 10 %?", a: "En obras de reparación o renovación de una vivienda de un particular, terminada hace al menos 2 años, si el coste de los materiales que aportas no supera el 40 % de la base imponible." },
      { q: "¿Un fontanero aplica retención?", a: "En estimación directa, no. En módulos, si factura a empresas o profesionales, le retienen un 1 %." },
    ],
  },
  {
    slug: "electricistas",
    group: "oficios",
    plural: "electricistas",
    emoji: "⚡",
    vat: 21,
    irpf: 0,
    lines: [
      { description: "Instalación de 4 puntos de luz (mano de obra)", quantity: "3", price: "35" },
      { description: "Materiales eléctricos", quantity: "1", price: "64" },
    ],
    notes: "Instalación conforme al REBT. Garantía: 6 meses.",
    intro: "Factura instalaciones y reparaciones eléctricas con IVA bien calculado y la mano de obra separada de los materiales.",
    tips: [
      "IVA general: 21 %.",
      "IVA reducido del 10 % en reparaciones y renovaciones de viviendas para particulares, si la vivienda se terminó hace al menos 2 años y los materiales que aportas no superan el 40 % del total.",
      "En estimación directa no aplicas retención. En módulos, si facturas a empresas, te retienen el 1 %.",
      "Si emites un boletín o certificado de instalación, puedes añadirlo como línea aparte.",
    ],
    faqs: [
      { q: "¿Qué IVA pongo al cambiar la instalación de un piso?", a: "21 % en general, o 10 % si es una renovación de la vivienda de un particular terminada hace más de 2 años y los materiales no superan el 40 % de la base." },
      { q: "¿Puedo facturar mano de obra y materiales juntos?", a: "Sí, pero separarlos en líneas es más claro para el cliente y para justificar el IVA reducido." },
    ],
  },
  {
    slug: "abogados",
    group: "profesionales",
    plural: "abogados",
    emoji: "⚖️",
    vat: 21,
    irpf: 15,
    lines: [
      { description: "Honorarios por redacción de contrato de arrendamiento", quantity: "1", price: "300" },
      { description: "Consulta jurídica (horas)", quantity: "1", price: "80" },
    ],
    notes: "Suplidos (tasas y aranceles) no incluidos en la base imponible.",
    intro: "Factura honorarios, consultas y provisiones de fondos con el IVA y la retención correctos.",
    tips: [
      "IVA: 21 % en los honorarios.",
      RET_PRO,
      "Los suplidos (tasas judiciales, aranceles del procurador o del notario pagados en nombre del cliente) no forman parte de la base imponible: no llevan IVA ni retención.",
      "Las provisiones de fondos no son factura: se factura al terminar el servicio y se descuenta lo ya cobrado.",
    ],
    faqs: [
      { q: "¿Los suplidos llevan IVA?", a: "No. Si pagas gastos en nombre y por cuenta del cliente con justificante a su nombre, se incluyen aparte, sin IVA ni retención." },
      { q: "¿Qué retención aplica un abogado?", a: "15 % a empresas y profesionales (7 % el año de alta y los dos siguientes). A particulares, sin retención." },
    ],
  },
  {
    slug: "arquitectos",
    group: "profesionales",
    plural: "arquitectos",
    emoji: "📐",
    vat: 21,
    irpf: 15,
    lines: [
      { description: "Proyecto básico y de ejecución de reforma", quantity: "1", price: "1800" },
      { description: "Dirección de obra", quantity: "1", price: "900" },
    ],
    notes: "Visado colegial no incluido. Pago fraccionado según hitos del proyecto.",
    intro: "Factura proyectos, direcciones de obra y certificados con el IVA y la retención correctos.",
    tips: [
      "IVA: 21 % en los servicios de arquitectura (el IVA reducido de la obra no se aplica a los honorarios del proyecto).",
      RET_PRO,
      "Si cobras por hitos, emite una factura por cada hito con el porcentaje correspondiente.",
    ],
    faqs: [
      { q: "¿Los honorarios de un arquitecto para una vivienda llevan IVA reducido?", a: "No: los servicios profesionales de arquitectura llevan el 21 %, aunque la obra en sí pueda tener IVA reducido." },
      { q: "¿Y el visado del colegio?", a: "Si lo pagas en nombre del cliente con justificante a su nombre, es un suplido: va aparte y sin IVA." },
    ],
  },
  {
    slug: "consultores",
    group: "profesionales",
    plural: "consultores y coaches",
    emoji: "📈",
    vat: 21,
    irpf: 15,
    lines: [
      { description: "Sesión de consultoría estratégica (horas)", quantity: "6", price: "70" },
      { description: "Informe y plan de acción", quantity: "1", price: "250" },
    ],
    notes: "Pago por transferencia a 15 días.",
    intro: "Factura consultorías, sesiones de coaching o formación con el IVA y la retención bien calculados.",
    tips: [
      "IVA: 21 %.",
      RET_PRO,
      "La formación para empresas lleva IVA del 21 %; solo está exenta la enseñanza reglada o la de centros autorizados en ciertos casos.",
      EU_B2B,
    ],
    faqs: [
      { q: "¿El coaching lleva IVA?", a: "Sí, el 21 %. Solo está exento si se trata de asistencia sanitaria prestada por un profesional sanitario." },
      { q: "¿Qué retención aplico?", a: "15 % si facturas a empresas o autónomos (7 % los primeros años). A particulares, ninguna." },
    ],
  },
  {
    slug: "community-managers",
    group: "digital",
    plural: "community managers y especialistas en marketing",
    emoji: "📣",
    vat: 21,
    irpf: 15,
    lines: [
      { description: "Gestión de redes sociales (mensual)", quantity: "1", price: "350" },
      { description: "Campaña de anuncios en Instagram (gestión)", quantity: "1", price: "150" },
    ],
    notes: "El presupuesto de anuncios lo paga directamente el cliente a la plataforma.",
    intro: "Factura tus cuotas mensuales de redes sociales, campañas y contenidos con el IVA y la retención correctos.",
    tips: [
      "IVA: 21 %.",
      RET_PRO,
      "Si pagas tú la publicidad y la repercutes al cliente, inclúyela como línea aparte con IVA. Si la paga el cliente directamente, no la incluyas.",
      EU_B2B,
    ],
    faqs: [
      { q: "¿Debo aplicar retención como community manager?", a: "Depende de tu epígrafe: con una actividad profesional y clientes empresa, sí (15 % o 7 %). Revisa tu alta (modelo 036)." },
      { q: "¿Cómo facturo una cuota mensual?", a: "Una factura al mes con el concepto y el mes, por ejemplo: «Gestión de redes sociales – enero»." },
    ],
  },
  {
    slug: "redactores",
    group: "digital",
    plural: "redactores y copywriters",
    emoji: "✍️",
    vat: 21,
    irpf: 15,
    lines: [
      { description: "Artículos de blog optimizados para SEO", quantity: "4", price: "60" },
      { description: "Textos para página de inicio", quantity: "1", price: "180" },
    ],
    notes: "Incluye una ronda de revisión por texto.",
    intro: "Factura artículos, textos web y contenidos con el IVA y la retención bien calculados.",
    tips: [
      "IVA: 21 %.",
      RET_PRO,
      "Si cobras por artículo o por palabras, usa la cantidad para el número y el precio unitario.",
      EU_B2B,
    ],
    faqs: [
      { q: "¿Un redactor freelance aplica retención?", a: "Sí, si factura a empresas o autónomos con una actividad profesional: 15 % (7 % en los primeros años)." },
      { q: "¿Los derechos de autor llevan IVA distinto?", a: "La cesión de derechos por el propio autor puede tener particularidades; si cedes derechos de forma habitual, consúltalo con tu gestoría." },
    ],
  },
  {
    slug: "peluqueros",
    group: "salud",
    plural: "peluqueros y barberos",
    emoji: "💇",
    vat: 21,
    irpf: 0,
    lines: [
      { description: "Corte y peinado", quantity: "1", price: "18" },
      { description: "Coloración completa", quantity: "1", price: "35" },
    ],
    notes: "Pago en efectivo o con tarjeta en el momento del servicio.",
    intro: "Haz la factura de un servicio de peluquería o barbería con el IVA correcto cuando un cliente o una empresa te la pida.",
    tips: [
      "IVA: 21 % en los servicios de peluquería y barbería, y también en los productos que vendas (champús, tratamientos…).",
      "Como actividad empresarial, normalmente no aplicas retención de IRPF: tus clientes son particulares.",
      "En peluquería puedes emitir factura simplificada (el ticket) hasta 3.000 € con IVA incluido. Si el cliente te pide factura completa con sus datos, tienes que dársela.",
      "Separa en líneas los servicios y los productos que vendas: te ayuda a llevar tus cuentas.",
    ],
    faqs: [
      { q: "¿Una peluquería tiene que dar factura?", a: "Sí, pero basta con un ticket (factura simplificada) hasta 3.000 € con IVA incluido. Si el cliente pide factura completa con su nombre y NIF, hay que emitirla." },
      { q: "¿Qué IVA lleva un corte de pelo?", a: "El 21 %." },
    ],
  },
  {
    slug: "esteticistas",
    group: "salud",
    plural: "esteticistas y centros de belleza",
    emoji: "💅",
    vat: 21,
    irpf: 0,
    lines: [
      { description: "Limpieza facial profunda", quantity: "1", price: "45" },
      { description: "Bono de 5 sesiones de depilación láser", quantity: "1", price: "250" },
    ],
    notes: "Bono válido durante 12 meses desde la fecha de compra.",
    intro: "Factura tratamientos, manicuras, depilaciones o bonos de sesiones con el IVA bien calculado.",
    tips: [
      "IVA: 21 % en los tratamientos de estética y en los productos que vendas.",
      "Sin retención de IRPF en lo que facturas a particulares.",
      "Si vendes bonos, el IVA se devenga al cobrarlos: haz la factura en el momento del pago, no en cada sesión.",
      "Los institutos de belleza pueden emitir factura simplificada (ticket) hasta 3.000 € con IVA incluido.",
    ],
    faqs: [
      { q: "¿Cuándo facturo un bono de sesiones?", a: "Cuando lo cobras: el pago por anticipado ya genera el IVA. Después no hace falta facturar cada sesión." },
      { q: "¿Los tratamientos estéticos pueden ir sin IVA?", a: "No. Solo está exenta la asistencia sanitaria con fines de salud prestada por profesionales sanitarios; la estética lleva el 21 %." },
    ],
  },
  {
    slug: "nutricionistas",
    group: "salud",
    plural: "nutricionistas y dietistas",
    emoji: "🥗",
    vat: 0,
    irpf: 0,
    lines: [
      { description: "Consulta de nutrición y plan de alimentación", quantity: "1", price: "60" },
      { description: "Consulta de seguimiento", quantity: "3", price: "35" },
    ],
    notes: "Operación exenta de IVA según el artículo 20.Uno.3.º de la Ley 37/1992 del IVA.",
    intro: "Factura tus consultas de nutrición sin IVA cuando son asistencia sanitaria, con la mención legal correcta.",
    tips: [
      "Los dietistas-nutricionistas son profesión sanitaria: sus consultas con fines de prevención, diagnóstico o tratamiento de la salud están exentas de IVA. Pon 0 % e incluye la mención de la exención.",
      "Si el servicio no tiene una finalidad de salud (talleres para empresas, recetas o contenidos para una marca), lleva IVA del 21 %.",
      "A particulares, sin retención. Si facturas a una clínica o empresa, aplica el 15 % (7 % en los primeros años).",
      "No pongas datos de salud en el concepto: «Consulta de nutrición» es suficiente.",
    ],
    faqs: [
      { q: "¿Un nutricionista cobra IVA?", a: "No en las consultas con fines de salud prestadas por un dietista-nutricionista titulado: están exentas. Sí en servicios sin finalidad sanitaria, como formación o contenidos para empresas." },
      { q: "¿Y un coach nutricional sin titulación sanitaria?", a: "Sus servicios no son asistencia sanitaria, así que llevan IVA del 21 %." },
    ],
  },
  {
    slug: "logopedas",
    group: "salud",
    plural: "logopedas",
    emoji: "🗣️",
    vat: 0,
    irpf: 0,
    lines: [{ description: "Sesión de logopedia", quantity: "4", price: "40" }],
    notes: "Operación exenta de IVA según el artículo 20.Uno.3.º de la Ley 37/1992 del IVA.",
    intro: "Factura tus sesiones de logopedia exentas de IVA, con la mención legal y sin errores.",
    tips: [
      "La logopedia es una profesión sanitaria: las sesiones de diagnóstico o tratamiento están exentas de IVA. Pon 0 % e incluye la mención de la exención.",
      "A las familias y pacientes particulares no se les aplica retención. Si facturas a un centro, colegio o empresa, aplica el 15 % (7 % en los primeros años).",
      "Si das formación o charlas que no son tratamiento, llevan IVA del 21 %.",
    ],
    faqs: [
      { q: "¿La logopedia lleva IVA?", a: "No, cuando es asistencia sanitaria prestada por un logopeda colegiado: está exenta (artículo 20.Uno.3.º de la Ley del IVA)." },
      { q: "¿A nombre de quién hago la factura de un niño?", a: "A nombre del padre, la madre o el tutor que paga, con su NIF. En el concepto puedes indicar el nombre del paciente." },
    ],
  },
  {
    slug: "dentistas",
    group: "salud",
    plural: "dentistas y odontólogos",
    emoji: "🦷",
    vat: 0,
    irpf: 15,
    lines: [{ description: "Honorarios por tratamientos odontológicos (mes)", quantity: "1", price: "3200" }],
    notes: "Operación exenta de IVA según el artículo 20.Uno.3.º de la Ley 37/1992 del IVA.",
    intro: "Si trabajas como autónomo para una clínica dental, factúrale tus honorarios sin IVA y con la retención correcta.",
    tips: [
      "La odontología es asistencia sanitaria: exenta de IVA. Las prótesis dentales que entregan dentistas y protésicos también están exentas.",
      "Si facturas a una clínica (empresa), aplica la retención de IRPF del 15 % (7 % el año de alta y los dos siguientes).",
      "A pacientes particulares, sin retención.",
      "Los tratamientos puramente estéticos (por ejemplo, un blanqueamiento sin fin terapéutico) llevan IVA del 21 %.",
    ],
    faqs: [
      { q: "¿El blanqueamiento dental lleva IVA?", a: "Si es puramente estético, sí: el 21 %. Si forma parte de un tratamiento con fin de salud, está exento." },
      { q: "¿Cómo facturo a la clínica donde colaboro?", a: "Una factura al mes con tus honorarios (normalmente un porcentaje de lo que produces), sin IVA y con retención del 15 % o el 7 %." },
    ],
  },
  {
    slug: "osteopatas",
    group: "salud",
    plural: "osteópatas y quiromasajistas",
    emoji: "🤲",
    vat: 21,
    irpf: 0,
    lines: [{ description: "Sesión de osteopatía", quantity: "3", price: "50" }],
    notes: "Pago en el momento de la sesión.",
    intro: "Factura tus sesiones de osteopatía o quiromasaje con el IVA que corresponde a tu titulación.",
    tips: [
      "En España la osteopatía y el quiromasaje no son profesiones sanitarias reguladas: llevan IVA del 21 %.",
      "Si eres fisioterapeuta o médico colegiado y la sesión es un tratamiento de salud, está exenta de IVA: usa el modelo de factura para fisioterapeutas.",
      "A particulares, sin retención.",
    ],
    faqs: [
      { q: "¿La osteopatía lleva IVA?", a: "Sí, el 21 %, salvo que la preste un profesional sanitario (por ejemplo, un fisioterapeuta) como asistencia sanitaria: entonces está exenta." },
      { q: "¿Y los masajes deportivos o de relajación?", a: "Llevan el 21 %." },
    ],
  },
  {
    slug: "reformas",
    group: "oficios",
    plural: "reformas y albañiles",
    emoji: "🧱",
    vat: 21,
    irpf: 0,
    lines: [
      { description: "Reforma de baño: mano de obra", quantity: "1", price: "1600" },
      { description: "Materiales: azulejos, plato de ducha y grifería", quantity: "1", price: "950" },
    ],
    notes: "Garantía de la obra: 1 año. Pago: 40 % al inicio y 60 % al terminar.",
    intro: "Factura reformas y obras con el IVA correcto (21 % o 10 %), separando mano de obra y materiales.",
    tips: [
      "IVA general: 21 %.",
      "IVA reducido del 10 % en reparaciones y renovaciones de viviendas de particulares, si la vivienda se terminó hace al menos 2 años y los materiales que aportas no superan el 40 % de la base imponible. Pide al cliente una declaración por escrito de que es su vivienda.",
      "Si te subcontrata otro constructor para una obra de construcción o rehabilitación, no repercutes IVA: indica «Inversión del sujeto pasivo (art. 84.Uno.2.º f de la Ley del IVA)».",
      "En estimación directa no aplicas retención. En módulos, si facturas a empresas o profesionales, te retienen el 1 %.",
      "Si cobras por adelantado una parte, haz una factura por ese anticipo: el IVA se devenga al cobrarlo.",
    ],
    faqs: [
      { q: "¿Cuándo una reforma lleva IVA del 10 %?", a: "Cuando es la renovación o reparación de la vivienda de un particular, terminada hace al menos 2 años, y los materiales que aportas no superan el 40 % de la base imponible." },
      { q: "¿Qué es la inversión del sujeto pasivo en obras?", a: "Cuando trabajas como subcontrata de otra empresa en una obra de construcción o rehabilitación, la factura va sin IVA y es tu cliente quien lo declara." },
    ],
  },
  {
    slug: "pintores",
    group: "oficios",
    plural: "pintores",
    emoji: "🖌️",
    vat: 21,
    irpf: 0,
    lines: [
      { description: "Pintura de vivienda (m² de pared)", quantity: "180", price: "6,50" },
      { description: "Pintura plástica y material", quantity: "1", price: "240" },
    ],
    notes: "Incluye protección de suelos y muebles y limpieza final.",
    intro: "Factura trabajos de pintura por metro cuadrado o por obra, con el IVA correcto para cada cliente.",
    tips: [
      "IVA general: 21 %.",
      "Pintar la vivienda de un particular puede llevar IVA del 10 % si la vivienda tiene al menos 2 años y la pintura y materiales no superan el 40 % de la base imponible.",
      "Si cobras por metros, pon los m² como cantidad y el precio por m².",
      "Si trabajas como subcontrata en una obra de construcción o rehabilitación, factura sin IVA con la mención «Inversión del sujeto pasivo».",
      "En estimación directa no aplicas retención. En módulos, si facturas a empresas, te retienen el 1 %.",
    ],
    faqs: [
      { q: "¿Pintar un piso lleva IVA del 10 % o del 21 %?", a: "10 % si es la vivienda de un particular terminada hace más de 2 años y los materiales no superan el 40 % de la base. En los demás casos, 21 %." },
      { q: "¿Cómo facturo por metros cuadrados?", a: "Escribe los m² en «Cant.» y tu precio por m² en «Precio»: el generador multiplica y suma el IVA." },
    ],
  },
  {
    slug: "carpinteros",
    group: "oficios",
    plural: "carpinteros y ebanistas",
    emoji: "🪚",
    vat: 21,
    irpf: 0,
    lines: [
      { description: "Armario empotrado a medida (fabricación e instalación)", quantity: "1", price: "1350" },
      { description: "Ajuste y reparación de puertas", quantity: "3", price: "45" },
    ],
    notes: "Garantía de 2 años en los muebles fabricados.",
    intro: "Factura muebles a medida, instalaciones y reparaciones de carpintería con el IVA que toca.",
    tips: [
      "IVA general: 21 %. Un mueble a medida es, normalmente, una entrega de un bien: lleva el 21 %, aunque lo instales en una vivienda.",
      "Las reparaciones en la vivienda de un particular pueden llevar el 10 % si la vivienda tiene al menos 2 años y los materiales no superan el 40 % de la base imponible.",
      "Pide una señal al encargar el mueble y factúrala al cobrarla.",
      "En estimación directa no aplicas retención. En módulos, si facturas a empresas, te retienen el 1 %.",
    ],
    faqs: [
      { q: "¿Una cocina a medida lleva IVA reducido?", a: "Normalmente no: al ser sobre todo material, se trata como entrega de bienes y lleva el 21 %." },
      { q: "¿Facturo la señal aparte?", a: "Sí: el anticipo genera IVA al cobrarlo. Después, en la factura final, descuentas lo ya facturado." },
    ],
  },
  {
    slug: "jardineros",
    group: "oficios",
    plural: "jardineros",
    emoji: "🌳",
    vat: 21,
    irpf: 0,
    lines: [
      { description: "Mantenimiento de jardín (mensual)", quantity: "1", price: "120" },
      { description: "Poda de árboles (horas)", quantity: "4", price: "25" },
    ],
    notes: "Retirada de restos vegetales incluida.",
    intro: "Factura el mantenimiento de jardines, podas y trabajos puntuales con el IVA bien calculado.",
    tips: [
      "IVA: 21 % en los servicios de jardinería.",
      "Si vendes plantas sueltas, llevan IVA del 10 %; si las plantas forman parte de un trabajo de jardinería, todo va al 21 %.",
      "Sin retención de IRPF como actividad empresarial.",
      "Si cobras una cuota mensual a una comunidad de vecinos, emite una factura al mes con el mes en el concepto.",
    ],
    faqs: [
      { q: "¿Qué IVA lleva el mantenimiento de un jardín?", a: "El 21 %." },
      { q: "¿Facturo a la comunidad de vecinos o al presidente?", a: "A la comunidad de propietarios, con su NIF (empieza por H) y su dirección." },
    ],
  },
  {
    slug: "limpieza",
    group: "oficios",
    plural: "servicios de limpieza",
    emoji: "🧽",
    vat: 21,
    irpf: 0,
    lines: [
      { description: "Limpieza de oficina (horas)", quantity: "20", price: "15" },
      { description: "Limpieza de cristales", quantity: "1", price: "60" },
    ],
    notes: "Productos de limpieza incluidos.",
    intro: "Factura la limpieza de casas, oficinas o comunidades por horas o por cuota mensual, con el IVA correcto.",
    tips: [
      "IVA: 21 % en los servicios de limpieza.",
      "Sin retención de IRPF como actividad empresarial.",
      "Si cobras por horas, pon las horas como cantidad y tu tarifa por hora como precio.",
      "Si una familia te contrata como empleada del hogar, no facturas: te dan de alta en la Seguridad Social. Si trabajas como autónoma para varios clientes, sí.",
    ],
    faqs: [
      { q: "¿La limpieza de una vivienda lleva IVA reducido?", a: "No, lleva el 21 %." },
      { q: "¿Cómo facturo una limpieza mensual?", a: "Una factura al mes con el número de horas o la cuota fija y el mes en el concepto." },
    ],
  },
  {
    slug: "mecanicos",
    group: "oficios",
    plural: "mecánicos y talleres",
    emoji: "🔩",
    vat: 21,
    irpf: 0,
    lines: [
      { description: "Cambio de aceite y filtros (mano de obra)", quantity: "1", price: "40" },
      { description: "Aceite 5W30 (litros)", quantity: "5", price: "9" },
      { description: "Filtro de aceite", quantity: "1", price: "12" },
    ],
    notes: "Garantía de la reparación: 3 meses o 2.000 km.",
    intro: "Factura reparaciones de vehículos separando piezas y mano de obra, como exige la normativa de talleres.",
    tips: [
      "IVA: 21 % en piezas y mano de obra.",
      "La factura del taller debe detallar por separado las piezas (con su precio) y la mano de obra (horas y precio por hora).",
      "El cliente tiene derecho a un presupuesto por escrito antes de la reparación, salvo que renuncie a él.",
      "Sin retención de IRPF como actividad empresarial.",
    ],
    faqs: [
      { q: "¿Tengo que separar piezas y mano de obra?", a: "Sí: en los talleres de reparación de vehículos la factura debe desglosar las piezas y la mano de obra." },
      { q: "¿Qué IVA lleva la reparación de un coche?", a: "El 21 %." },
    ],
  },
  {
    slug: "agentes-inmobiliarios",
    group: "profesionales",
    plural: "agentes inmobiliarios",
    emoji: "🏠",
    vat: 21,
    irpf: 0,
    lines: [{ description: "Honorarios por intermediación en la compraventa de vivienda (3 % de 180.000 €)", quantity: "1", price: "5400" }],
    notes: "Honorarios devengados a la firma de la escritura de compraventa.",
    intro: "Factura tus honorarios de intermediación en ventas o alquileres con el IVA y la retención correctos.",
    tips: [
      "IVA: 21 % sobre los honorarios.",
      "Si tu cliente es una empresa o un profesional y tu actividad es profesional, aplica la retención del 15 % (7 % en los primeros años). A particulares, sin retención.",
      "Indica en el concepto la operación y la base de tu comisión (por ejemplo, el 3 % del precio de venta).",
      "Factura cuando se cumple la condición pactada (normalmente la firma) o cuando cobras, si es antes.",
    ],
    faqs: [
      { q: "¿La comisión inmobiliaria lleva IVA?", a: "Sí, el 21 %, aunque la venta de una vivienda usada no lleve IVA." },
      { q: "¿Y si cobro al comprador y al vendedor?", a: "Haz una factura a cada uno por la parte de honorarios que paga." },
    ],
  },
  {
    slug: "organizadores-eventos",
    group: "profesionales",
    plural: "organizadores de eventos y wedding planners",
    emoji: "🎉",
    vat: 21,
    irpf: 0,
    lines: [
      { description: "Organización integral de boda", quantity: "1", price: "1800" },
      { description: "Coordinación el día del evento", quantity: "1", price: "450" },
    ],
    notes: "Pago: 30 % a la firma del contrato, 70 % una semana antes del evento.",
    intro: "Factura la organización y coordinación de bodas y eventos con el IVA correcto y los anticipos bien hechos.",
    tips: [
      "IVA: 21 % en tus servicios.",
      "Si pagas a otros proveedores (catering, flores) en tu nombre y se lo repercutes al cliente, va en tu factura con IVA. Solo es un suplido sin IVA si lo pagas en nombre del cliente y la factura del proveedor está a su nombre.",
      "La retención depende de tu epígrafe: con una actividad empresarial no aplicas retención; con una profesional y clientes empresa, el 15 %.",
      "Factura cada anticipo al cobrarlo y descuéntalo en la factura final.",
    ],
    faqs: [
      { q: "¿Cómo facturo la señal de una boda?", a: "Con una factura de anticipo cuando la cobras (con su IVA). En la factura final pones el total y restas lo ya facturado." },
      { q: "¿Incluyo el catering en mi factura?", a: "Solo si lo contratas tú y se lo cobras al cliente: entonces va con IVA. Si el cliente lo contrata directamente, no." },
    ],
  },
  {
    slug: "entrenadores-personales",
    group: "formacion",
    plural: "entrenadores personales",
    emoji: "🏋️",
    vat: 21,
    irpf: 0,
    lines: [
      { description: "Sesiones de entrenamiento personal", quantity: "8", price: "35" },
      { description: "Plan de entrenamiento personalizado", quantity: "1", price: "40" },
    ],
    notes: "Bono de 8 sesiones válido durante 2 meses.",
    intro: "Factura sesiones, bonos y planes de entrenamiento con el IVA y la retención bien calculados.",
    tips: [
      "IVA: 21 %. Las clases deportivas no están exentas cuando las da un autónomo.",
      "A tus clientes particulares, sin retención. Si facturas a un gimnasio o empresa y tu actividad es profesional, aplica el 15 % (7 % en los primeros años).",
      "Si vendes bonos, factúralos al cobrarlos, no sesión a sesión.",
      "Si das clases online a clientes de otros países de la UE que son particulares, consulta las reglas de IVA de servicios electrónicos.",
    ],
    faqs: [
      { q: "¿Un entrenador personal cobra IVA?", a: "Sí, el 21 %." },
      { q: "¿Y si trabajo para varios gimnasios?", a: "Factura a cada gimnasio sus horas o clases. Si tu epígrafe es profesional, con retención del 15 % o el 7 %." },
    ],
  },
  {
    slug: "profesores-yoga",
    group: "formacion",
    plural: "profesores de yoga y pilates",
    emoji: "🧘",
    vat: 21,
    irpf: 15,
    lines: [{ description: "Clases de yoga impartidas en el centro (horas)", quantity: "12", price: "25" }],
    notes: "Clases impartidas en el mes de enero.",
    intro: "Factura tus clases de yoga o pilates a un centro o a tus alumnos con el IVA y la retención correctos.",
    tips: [
      "IVA: 21 %. El yoga y el pilates no forman parte de los planes de estudios oficiales, así que no están exentos.",
      "Si facturas a un centro o estudio (empresa) y tu actividad es profesional, aplica la retención del 15 % (7 % en los primeros años).",
      "A alumnos particulares, sin retención.",
      "Si das clases en varios centros, emite una factura al mes a cada uno con las horas impartidas.",
    ],
    faqs: [
      { q: "¿Las clases de yoga llevan IVA?", a: "Sí, el 21 %. La exención de IVA de la enseñanza solo cubre materias de los planes de estudios oficiales." },
      { q: "¿El centro me tiene que retener?", a: "Si estás dado de alta en una actividad profesional, sí: el 15 % (o el 7 % los primeros años)." },
    ],
  },
  {
    slug: "musicos",
    group: "formacion",
    plural: "músicos y DJ",
    emoji: "🎸",
    vat: 21,
    irpf: 0,
    lines: [{ description: "Actuación musical en ceremonia y cóctel de boda", quantity: "1", price: "650" }],
    notes: "Incluye equipo de sonido. Desplazamiento incluido hasta 50 km.",
    intro: "Factura actuaciones en bodas, salas o festivales con el IVA (21 % o 10 %) y la retención que corresponden.",
    tips: [
      "IVA general: 21 % (por ejemplo, tocar en una boda o en un evento de empresa).",
      "IVA reducido del 10 % si eres artista (persona física) y actúas para el organizador de un concierto o espectáculo musical.",
      "Si facturas a una empresa (una sala, un festival, un ayuntamiento), aplica la retención del 15 % por actividad artística. A particulares, sin retención.",
      "Si tocas en grupo, cada músico autónomo factura su parte, o factura uno y paga a los demás contra factura.",
    ],
    faqs: [
      { q: "¿Qué IVA pongo en un concierto?", a: "10 % si actúas como artista para el organizador del concierto. 21 % en bodas, fiestas privadas o eventos de empresa." },
      { q: "¿Me tienen que retener?", a: "Si facturas a una empresa o entidad, sí: el 15 %. A particulares, no." },
    ],
  },
  {
    slug: "videografos",
    group: "digital",
    plural: "videógrafos y editores de vídeo",
    emoji: "🎬",
    vat: 21,
    irpf: 15,
    lines: [
      { description: "Grabación y edición de vídeo corporativo", quantity: "1", price: "900" },
      { description: "Versiones cortas para redes sociales", quantity: "3", price: "80" },
    ],
    notes: "Incluye 2 rondas de cambios. Entrega en 4K por enlace de descarga.",
    intro: "Factura grabaciones, edición y piezas para redes con el IVA y la retención bien calculados.",
    tips: [
      "IVA: 21 %.",
      RET_PRO,
      "Separa en líneas la grabación, la edición, las versiones y los gastos (desplazamientos, música con licencia).",
      "Indica en las notas qué derechos de uso cedes y durante cuánto tiempo.",
      EU_B2B,
    ],
    faqs: [
      { q: "¿Un editor de vídeo aplica retención?", a: "Sí, si factura a empresas o autónomos con una actividad profesional: 15 % (7 % en los primeros años)." },
      { q: "¿Qué IVA lleva un vídeo de boda?", a: "El 21 %, y sin retención porque el cliente es particular." },
    ],
  },
  {
    slug: "ilustradores",
    group: "digital",
    plural: "ilustradores",
    emoji: "🖍️",
    vat: 21,
    irpf: 15,
    lines: [
      { description: "Ilustraciones para libro infantil", quantity: "12", price: "90" },
      { description: "Diseño de cubierta", quantity: "1", price: "250" },
    ],
    notes: "Cesión de derechos de reproducción para la primera edición impresa.",
    intro: "Factura ilustraciones por encargo y cesiones de derechos con el IVA y la retención correctos.",
    tips: [
      "IVA: 21 %.",
      RET_PRO,
      "Indica en las notas qué derechos cedes (reproducción, distribución…), para qué uso y durante cuánto tiempo.",
      "Si cobras por ilustración, pon el número de ilustraciones como cantidad y el precio de cada una.",
      EU_B2B,
    ],
    faqs: [
      { q: "¿Una editorial me tiene que retener?", a: "Sí: 15 % (o 7 % en los primeros años de actividad)." },
      { q: "¿Puedo vender ilustraciones a particulares?", a: "Sí, con IVA del 21 % y sin retención." },
    ],
  },
  {
    slug: "creadores-contenido",
    group: "digital",
    plural: "creadores de contenido e influencers",
    emoji: "📱",
    vat: 21,
    irpf: 15,
    lines: [
      { description: "Campaña en Instagram: 1 reel y 3 stories", quantity: "1", price: "600" },
      { description: "Cesión de derechos de uso del contenido (3 meses)", quantity: "1", price: "150" },
    ],
    notes: "Publicaciones previstas para la semana del 10 de febrero.",
    intro: "Factura colaboraciones con marcas, publicaciones patrocinadas y cesiones de contenido con el IVA y la retención correctos.",
    tips: [
      "IVA: 21 % en las colaboraciones con marcas españolas.",
      "La retención depende de tu epígrafe: con una actividad profesional o artística y clientes empresa, el 15 % (7 % en los primeros años). Con una actividad empresarial (por ejemplo, de publicidad), sin retención.",
      "Lo que cobras de plataformas o marcas de otros países de la UE va sin IVA español, con la mención «Inversión del sujeto pasivo», y se declara en el modelo 349.",
      "Los productos que recibes a cambio de publicaciones (canjes) también cuentan como ingresos: valóralos a precio de mercado.",
    ],
    faqs: [
      { q: "¿Tengo que facturar los canjes?", a: "Sí: un canje es una operación con valor. Lleva IVA y es un ingreso en tu IRPF. Consulta con tu gestoría cómo documentarlo." },
      { q: "¿Cómo facturo los ingresos de YouTube o TikTok?", a: "Normalmente te paga una empresa de otro país de la UE: factura sin IVA con «Inversión del sujeto pasivo» y declárala en el modelo 349. Revisa a qué sociedad facturas en tu panel de la plataforma." },
    ],
  },
];

export function profession(slug: string): Profession | undefined {
  return PROFESSIONS.find((p) => p.slug === slug);
}
