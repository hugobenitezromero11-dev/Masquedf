/**
 * Modelos de factura por profesión (páginas para Google). Cada una abre el
 * generador gratis con el IVA, la retención y unos conceptos de ejemplo.
 * Revisa los tipos si cambia la normativa.
 */

export type ProfessionLine = { description: string; quantity: string; price: string };

export type Profession = {
  slug: string;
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
];

export function profession(slug: string): Profession | undefined {
  return PROFESSIONS.find((p) => p.slug === slug);
}
