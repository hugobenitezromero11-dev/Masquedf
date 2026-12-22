/** «Foto a un papel»: lo que comparten el navegador y el servidor (sin validadores, para que pese poco). */

export const PAPER_FREE_USES = 3;
export const PAPER_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"] as const;
export type PaperType = (typeof PAPER_TYPES)[number];
export const PAPER_MAX_BYTES = 5 * 1024 * 1024;

export type PaperResult = {
  legible: boolean;
  tipo: string;
  titulo: string;
  que_es: string;
  importe_label: string;
  importe: string;
  fecha_label: string;
  fecha: string;
  pasos: string[];
  carta: string;
};

/* ---------- Ejemplos inventados: se ven sin gastar usos ni IA ---------- */

export type PaperExample = {
  id: string;
  button: string;
  org: string;
  color: string;
  title: string;
  rows: { k: string; v: string; mark?: boolean }[];
  total: string;
  result: PaperResult;
};

export const PAPER_EXAMPLES: PaperExample[] = [
  {
    id: "luz",
    button: "Factura de luz",
    org: "Luz Ejemplo",
    color: "#0b7a75",
    title: "Factura de electricidad",
    rows: [
      { k: "Potencia 5,75 kW", v: "18,40 €" },
      { k: "Energía 142 kWh", v: "24,14 €" },
      { k: "Servicio de mantenimiento", v: "7,95 €", mark: true },
      { k: "Alquiler del contador", v: "0,81 €" },
      { k: "Impuesto eléctrico", v: "2,17 €" },
      { k: "IVA 21 %", v: "11,23 €" },
    ],
    total: "64,70 €",
    result: {
      legible: true,
      tipo: "Factura de luz",
      titulo: "Pagas un mantenimiento que puedes quitar",
      que_es: "Es tu recibo mensual de la luz. Incluye un servicio de mantenimiento que no hace falta para tener electricidad.",
      importe_label: "Te puedes ahorrar",
      importe: "115 € al año",
      fecha_label: "Plazo",
      fecha: "Cuando quieras",
      pasos: ["Mira en tu contrato si el mantenimiento tiene permanencia.", "Envía la baja de ese servicio a la comercializadora.", "Comprueba que la próxima factura llega sin ese cargo."],
      carta:
        "Hola:\nSolicito la baja del servicio de mantenimiento asociado a mi contrato de electricidad, manteniendo el suministro en las mismas condiciones.\nConfirmadme por escrito la fecha de baja y que no se aplicarán más cargos por este concepto.\nGracias.",
    },
  },
  {
    id: "seguro",
    button: "Seguro",
    org: "Seguros Ejemplo",
    color: "#b3261e",
    title: "Renovación del seguro de coche",
    rows: [
      { k: "Prima del año pasado", v: "412,00 €" },
      { k: "Prima de este año", v: "486,00 €", mark: true },
      { k: "Cobertura", v: "Terceros ampliado" },
      { k: "Forma de pago", v: "Anual" },
      { k: "Renovación", v: "15/02/2027" },
    ],
    total: "486,00 €",
    result: {
      legible: true,
      tipo: "Renovación de seguro",
      titulo: "Te suben el seguro un 18 %",
      que_es: "Tu aseguradora avisa de que el seguro del coche se renueva solo y sube de 412 € a 486 €.",
      importe_label: "Pagarías de más",
      importe: "74 € este año",
      fecha_label: "Avisa antes del",
      fecha: "15 de enero de 2027",
      pasos: ["Pide precio a otras aseguradoras con la misma cobertura.", "Llama a la tuya con la mejor oferta y pide que la igualen.", "Si no la igualan, comunica por escrito que no renuevas, con un mes de antelación."],
      carta:
        "Hola:\nOs comunico que no deseo renovar mi póliza de automóvil a su vencimiento, el 15 de febrero de 2027.\nOs lo notifico con más de un mes de antelación, conforme al artículo 22 de la Ley de Contrato de Seguro.\nConfirmadme por escrito la recepción.\nGracias.",
    },
  },
  {
    id: "multa",
    button: "Multa",
    org: "Ayuntamiento de Ejemplo",
    color: "#1f3b73",
    title: "Notificación de denuncia",
    rows: [
      { k: "Hecho", v: "Zona de bajas emisiones" },
      { k: "Puntos", v: "0" },
      { k: "Importe", v: "200,00 €" },
      { k: "Notificada", v: "11/12/2026" },
      { k: "Pagando en 20 días", v: "100,00 €", mark: true },
    ],
    total: "200,00 €",
    result: {
      legible: true,
      tipo: "Multa de tráfico",
      titulo: "Son 200 €, o 100 € si pagas pronto",
      que_es: "Te denuncian por entrar en una zona de bajas emisiones. No quita puntos.",
      importe_label: "Te juegas",
      importe: "100 € de descuento",
      fecha_label: "Último día",
      fecha: "31 de diciembre de 2026",
      pasos: ["Comprueba la matrícula, la fecha y el lugar.", "Si es correcta, págala antes del último día y ahorras la mitad.", "Si no lo es, presenta alegaciones en ese mismo plazo. Si pagas con descuento, renuncias a alegar."],
      carta:
        "A la atención de la unidad de sanciones:\nPresento alegaciones a la denuncia notificada el 11 de diciembre de 2026, por no estar conforme con los hechos.\nSolicito las imágenes y pruebas del acceso, así como la acreditación de la señalización de la zona.\nPido que se tengan por presentadas y, en su caso, se archive el expediente.",
    },
  },
];
