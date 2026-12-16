/**
 * Herramientas gratuitas y públicas (sin registro). Atraen visitas desde Google
 * y redes: cada una tiene su página con texto explicativo, preguntas frecuentes
 * y datos estructurados. Solo datos: los componentes están en
 * src/components/free-tools/tool-widget.tsx.
 */

export type FreeToolSlug =
  | "calculadora-iva"
  | "calculadora-factura-irpf"
  | "calculadora-precio-hora-autonomo"
  | "calculadora-margen-beneficio"
  | "calculadora-porcentajes"
  | "calculadora-prestamo"
  | "calculadora-interes-compuesto"
  | "calculadora-vencimiento-facturas"
  | "generador-qr"
  | "generador-contrasenas"
  | "dividir-gastos"
  | "calculadora-modelo-303"
  | "calculadora-modelo-130"
  | "comprimir-imagenes"
  | "video-a-mp3";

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
  related: FreeToolSlug[];
  category: "FinanceApplication" | "BusinessApplication" | "UtilitiesApplication";
};

export const FREE_TOOLS: FreeTool[] = [
  {
    slug: "calculadora-iva",
    name: "Calculadora de IVA",
    emoji: "％",
    color: "from-brand-500 to-indigo-400",
    h1: "Calculadora de IVA online",
    metaTitle: "Calculadora de IVA gratis: añadir o quitar IVA (21 %, 10 %, 4 %)",
    description:
      "Calcula al instante el precio con IVA o sin IVA al 21 %, 10 % o 4 %. Gratis, sin registro y pensada para autónomos y pequeños negocios en España.",
    lead: "Añade o quita el IVA de cualquier precio al momento: 21 %, 10 %, 4 % o 0 %.",
    steps: [
      "Elige si tu precio es sin IVA o con el IVA ya incluido.",
      "Escribe el importe.",
      "Selecciona el tipo de IVA y verás la base, el IVA y el total al instante.",
    ],
    body: [
      {
        h: "Cómo se calcula el IVA",
        p: [
          "Para añadir el IVA a un precio, multiplica la base por el tipo: 100 € al 21 % son 21 € de IVA, así que el total es 121 €.",
          "Para quitar el IVA de un precio que ya lo incluye, divide entre 1 más el tipo: 121 € ÷ 1,21 = 100 € de base. Restar directamente el 21 % al total es un error muy común y da un resultado incorrecto.",
        ],
      },
      {
        h: "Tipos de IVA en España",
        p: [
          "El tipo general es el 21 % y se aplica a la mayoría de productos y servicios. El reducido del 10 % se usa, por ejemplo, en hostelería y transporte de viajeros, y el superreducido del 4 % en productos básicos como el pan, la leche, los libros o los medicamentos.",
          "Algunas actividades están exentas (0 %), como muchos servicios sanitarios o educativos. Si dudas de qué tipo aplicar, consúltalo con tu gestoría.",
        ],
      },
    ],
    faqs: [
      {
        q: "¿Cómo quito el IVA de un precio?",
        a: "Divide el precio final entre 1,21 si el IVA es del 21 % (entre 1,10 si es del 10 % y entre 1,04 si es del 4 %). Por ejemplo, 60,50 € ÷ 1,21 = 50 € de base imponible y 10,50 € de IVA.",
      },
      {
        q: "¿Por qué no puedo restar el 21 % al total?",
        a: "Porque el 21 % se calcula sobre la base, no sobre el total. Si a 121 € le restas el 21 %, obtienes 95,59 €, cuando la base real es 100 €.",
      },
      {
        q: "¿La calculadora es gratis?",
        a: "Sí, es gratis, no necesita registro y los cálculos se hacen en tu propio navegador.",
      },
    ],
    related: ["calculadora-factura-irpf", "calculadora-margen-beneficio", "calculadora-porcentajes"],
    category: "FinanceApplication",
  },
  {
    slug: "calculadora-factura-irpf",
    name: "Factura con IRPF",
    emoji: "🧾",
    color: "from-fuchsia-500 to-pink-400",
    h1: "Calculadora de factura con IVA e IRPF",
    metaTitle: "Calculadora de factura de autónomo con IVA e IRPF (15 % y 7 %)",
    description:
      "Calcula el total de tu factura de autónomo con IVA y retención de IRPF (15 % o 7 %), o cuánto facturar para cobrar una cantidad limpia. Gratis.",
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
    ],
    faqs: [
      {
        q: "¿Cuánto tengo que facturar para cobrar 1.000 € limpios?",
        a: "Elige «cuánto facturar para cobrar X», escribe 1.000 € y la calculadora te dirá la base que debes poner en la factura según el IVA y la retención que elijas.",
      },
      {
        q: "¿La retención de IRPF se pierde?",
        a: "No. Es un adelanto de tu IRPF que el cliente ingresa a Hacienda por ti. Se descuenta después en tu declaración de la renta.",
      },
      {
        q: "¿Puedo hacer la factura en PDF?",
        a: "En Masquedf puedes crear facturas con tu logo, numeración automática y PDF listo para enviar, con estos cálculos ya hechos.",
      },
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
    ],
    faqs: [
      {
        q: "¿Cómo calculo el precio para tener un 40 % de margen?",
        a: "Divide el coste entre 1 menos el margen: 60 € ÷ 0,60 = 100 €. La calculadora lo hace por ti.",
      },
      {
        q: "¿El precio incluye IVA?",
        a: "No, los cálculos son sin IVA. Puedes añadirlo después con la calculadora de IVA.",
      },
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
    metaTitle: "Calculadora de porcentajes: % de una cantidad, descuentos y subidas",
    description:
      "Calcula el porcentaje de una cantidad, qué porcentaje es un número de otro y cuánto ha subido o bajado un precio. Rápida, gratis y sin registro.",
    lead: "El % de una cantidad, qué % representa un número y cuánto ha subido o bajado algo.",
    steps: [
      "Para saber el X % de una cantidad, escribe el porcentaje y la cantidad.",
      "Para ver la variación, escribe el valor de antes y el de después.",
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
    ],
    faqs: [
      {
        q: "¿Cómo calculo un descuento?",
        a: "Calcula el porcentaje del precio y réstalo. Un 20 % de descuento sobre 50 € son 10 €, así que pagas 40 €.",
      },
      {
        q: "¿Por qué subir un 20 % y bajar un 20 % no deja el mismo precio?",
        a: "Porque cada porcentaje se calcula sobre una base distinta. 100 € + 20 % = 120 €, y 120 € − 20 % = 96 €.",
      },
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
    metaTitle: "Calculadora modelo 303 gratis: cuánto IVA pagar este trimestre",
    description:
      "Calcula el resultado de tu modelo 303 en segundos: IVA repercutido al 21, 10 y 4 %, menos el IVA soportado y lo que tengas a compensar. Gratis y sin registro.",
    lead: "Sabe cuánto IVA vas a pagar este trimestre antes de presentar el 303.",
    steps: [
      "Escribe las bases (sin IVA) de lo que has facturado en el trimestre, según el tipo de IVA.",
      "Añade el IVA de tus facturas de gastos del negocio.",
      "Si tenías importes a compensar de otros trimestres, súmalos y verás el resultado.",
    ],
    body: [
      {
        h: "Cómo se calcula el modelo 303",
        p: [
          "El 303 es la declaración trimestral del IVA. Se resta el IVA que has pagado en tus gastos del negocio (soportado) al IVA que has cobrado a tus clientes (repercutido). Si sale positivo, lo ingresas a Hacienda; si sale negativo, lo compensas en los siguientes trimestres o pides la devolución en el último.",
          "Se presenta del 1 al 20 de abril, julio y octubre, y del 1 al 30 de enero para el cuarto trimestre.",
        ],
      },
      {
        h: "Qué IVA puedes deducirte",
        p: [
          "Solo el de gastos relacionados con tu actividad y con factura completa a tu nombre: material, software, gestoría, suministros afectos, etc. Los tickets simplificados no sirven para deducir el IVA.",
        ],
      },
    ],
    faqs: [
      {
        q: "¿Cuándo se presenta el modelo 303?",
        a: "Del 1 al 20 de abril (1T), julio (2T) y octubre (3T), y del 1 al 30 de enero (4T). Si domicilias el pago, el plazo termina unos días antes.",
      },
      {
        q: "¿Qué pasa si me sale negativo?",
        a: "Puedes dejarlo a compensar en los siguientes trimestres. En el 4.º trimestre puedes elegir entre compensar o pedir la devolución.",
      },
      {
        q: "¿Esta calculadora presenta el modelo?",
        a: "No. Te da el resultado orientativo para que sepas cuánto apartar. La presentación se hace en la sede de la Agencia Tributaria o a través de tu gestoría.",
      },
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
];

export function freeTool(slug: string): FreeTool | undefined {
  return FREE_TOOLS.find((t) => t.slug === slug);
}

export const FREE_TOOLS_PATH = "/herramientas-gratis";
