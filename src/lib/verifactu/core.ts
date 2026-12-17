/**
 * VERI*FACTU (RD 1007/2023 y Orden HAC/1177/2024): registros de facturación
 * encadenados con huella SHA-256, código QR tributario y mensaje SOAP para la
 * AEAT. Funciones puras, sin acceso a la base de datos ni a la red.
 *
 * La huella sigue las «Especificaciones técnicas para la generación de la
 * huella» de la AEAT; los tests comprueban los ejemplos oficiales.
 */
import type { InvoiceRow } from "@/lib/tools/invoice";
import { taxOf } from "@/lib/tools/invoice";

export type RecordKind = "alta" | "anulacion";
/** F1 completa, F2 simplificada (sin NIF del destinatario), R1 rectificativa. */
export type TipoFactura = "F1" | "F2" | "R1";

/** Datos de un registro tal como se guardan y se envían. */
export type VfRecord = {
  tipo: RecordKind;
  nif_emisor: string;
  nombre_emisor: string;
  num_serie: string;
  /** YYYY-MM-DD */
  fecha_expedicion: string;
  tipo_factura: TipoFactura | null;
  cuota_total_cents: number;
  importe_total_cents: number;
  /** Huella del registro anterior de la cadena ("" si es el primero). */
  huella_anterior: string;
  /** Registro anterior (para el bloque Encadenamiento). */
  anterior: { num_serie: string; fecha_expedicion: string } | null;
  /** ISO 8601 con huso: 2026-12-17T23:10:05+01:00 */
  fecha_hora_gen: string;
  huella: string;
  /** Datos de la factura necesarios para el XML del alta. */
  factura: VfInvoiceData | null;
};

export type VfInvoiceData = {
  descripcion: string;
  destinatario: { nombre: string; nif: string } | null;
  impuesto: "01" | "03";
  tipo_impositivo: number;
  base_cents: number;
  cuota_cents: number;
  rectificada: { num_serie: string; fecha_expedicion: string } | null;
};

/* ── Formatos ─────────────────────────────────────────────────────────── */

/** 2026-12-17 → 17-12-2026 (formato de fechas de la AEAT). */
export const fechaAeat = (iso: string) => `${iso.slice(8, 10)}-${iso.slice(5, 7)}-${iso.slice(0, 4)}`;

/** Céntimos → «123.45» (punto decimal, sin separador de miles). */
export function importe(cents: number): string {
  const neg = cents < 0;
  const abs = Math.abs(cents);
  return `${neg ? "-" : ""}${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, "0")}`;
}

/** Fecha y hora con el huso de Madrid: 2026-12-17T23:10:05+01:00 */
export function fechaHoraHuso(d: Date, tz = "Europe/Madrid"): string {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" })
      .formatToParts(d)
      .map((p) => [p.type, p.value]),
  );
  const local = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute, +parts.second);
  const offMin = Math.round((local - Math.floor(d.getTime() / 1000) * 1000) / 60000);
  const sign = offMin >= 0 ? "+" : "-";
  const off = Math.abs(offMin);
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}${sign}${String(Math.floor(off / 60)).padStart(2, "0")}:${String(off % 60).padStart(2, "0")}`;
}

/** NIF/CIF/NIE en mayúsculas y sin espacios ni guiones. */
export const cleanNif = (s: string) => s.replace(/[\s.-]/g, "").toUpperCase();

/** Comprueba la forma y la letra de control de un NIF, NIE o CIF español. */
export function nifValido(raw: string): boolean {
  const s = cleanNif(raw);
  const letters = "TRWAGMYFPDXBNJZSQVHLCKE";
  if (/^\d{8}[A-Z]$/.test(s)) return letters[Number(s.slice(0, 8)) % 23] === s[8];
  if (/^[XYZ]\d{7}[A-Z]$/.test(s)) return letters[Number("XYZ".indexOf(s[0]) + s.slice(1, 8)) % 23] === s[8];
  if (/^[KLM]\d{7}[A-Z]$/.test(s)) return letters[Number(s.slice(1, 8)) % 23] === s[8];
  const m = /^([ABCDEFGHJNPQRSUVW])(\d{7})([0-9A-J])$/.exec(s);
  if (!m) return false;
  const d = m[2].split("").map(Number);
  let sum = 0;
  d.forEach((n, i) => {
    if (i % 2 === 0) {
      const x = n * 2;
      sum += Math.floor(x / 10) + (x % 10);
    } else sum += n;
  });
  const c = (10 - (sum % 10)) % 10;
  const ctrl = m[3];
  if (/[PQRSNW]/.test(m[1])) return ctrl === "JABCDEFGHI"[c];
  if (/[ABEH]/.test(m[1])) return ctrl === String(c);
  return ctrl === String(c) || ctrl === "JABCDEFGHI"[c];
}

/* ── Huella ───────────────────────────────────────────────────────────── */

async function sha256Hex(s: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
}

/** Cadena sobre la que se calcula la huella (campo=valor unidos por «&», sin espacios sobrantes). */
export function cadenaHuella(r: Pick<VfRecord, "tipo" | "nif_emisor" | "num_serie" | "fecha_expedicion" | "tipo_factura" | "cuota_total_cents" | "importe_total_cents" | "huella_anterior" | "fecha_hora_gen">): string {
  const t = (s: string) => s.trim();
  if (r.tipo === "alta") {
    return [
      `IDEmisorFactura=${t(r.nif_emisor)}`,
      `NumSerieFactura=${t(r.num_serie)}`,
      `FechaExpedicionFactura=${fechaAeat(r.fecha_expedicion)}`,
      `TipoFactura=${r.tipo_factura ?? ""}`,
      `CuotaTotal=${importe(r.cuota_total_cents)}`,
      `ImporteTotal=${importe(r.importe_total_cents)}`,
      `Huella=${t(r.huella_anterior)}`,
      `FechaHoraHusoGenRegistro=${r.fecha_hora_gen}`,
    ].join("&");
  }
  return [
    `IDEmisorFacturaAnulada=${t(r.nif_emisor)}`,
    `NumSerieFacturaAnulada=${t(r.num_serie)}`,
    `FechaExpedicionFacturaAnulada=${fechaAeat(r.fecha_expedicion)}`,
    `Huella=${t(r.huella_anterior)}`,
    `FechaHoraHusoGenRegistro=${r.fecha_hora_gen}`,
  ].join("&");
}

export const huella = (r: Parameters<typeof cadenaHuella>[0]) => sha256Hex(cadenaHuella(r));

/* ── De factura de Masquedf a registro ───────────────────────────────── */

/** Límite general de la factura simplificada (art. 4 RD 1619/2012). */
export const LIMITE_SIMPLIFICADA_CENTS = 40_000;

/** Por qué una factura no se puede registrar (o null si está bien). */
export function problemaVerifactu(d: Pick<InvoiceRow, "kind" | "issuer" | "client" | "subtotal_cents" | "vat_cents" | "vat_rate" | "rectifica">): string | null {
  if (d.kind !== "factura") return null;
  if (!d.issuer.tax_id || !nifValido(d.issuer.tax_id)) return "Para VERI*FACTU, tu NIF de emisor tiene que ser un NIF español válido.";
  const total = d.subtotal_cents + d.vat_cents;
  const clientNif = d.client.tax_id ? cleanNif(d.client.tax_id) : "";
  if (clientNif && !nifValido(clientNif)) return "El NIF del cliente no es válido. Revísalo o déjalo vacío si es un particular (factura simplificada).";
  if (!clientNif && !d.rectifica && total > LIMITE_SIMPLIFICADA_CENTS) {
    return "Sin NIF del cliente solo se puede hacer factura simplificada hasta 400 €. Añade el NIF del cliente.";
  }
  if (d.rectifica && !clientNif) return "La factura rectificativa necesita el NIF del cliente.";
  return null;
}

export function tipoFacturaDe(d: Pick<InvoiceRow, "client" | "rectifica">): TipoFactura {
  if (d.rectifica) return "R1";
  return d.client.tax_id ? "F1" : "F2";
}

export function invoiceData(d: InvoiceRow): VfInvoiceData {
  const nif = d.client.tax_id ? cleanNif(d.client.tax_id) : "";
  const desc = d.lines.map((l) => l.description).join("; ").slice(0, 500) || "Prestación de servicios";
  return {
    descripcion: desc,
    destinatario: nif ? { nombre: d.client.name.slice(0, 120), nif } : null,
    impuesto: taxOf(d) === "igic" ? "03" : "01",
    tipo_impositivo: d.vat_rate,
    base_cents: d.subtotal_cents,
    cuota_cents: d.vat_cents,
    rectificada: d.rectifica ? { num_serie: d.rectifica.number, fecha_expedicion: d.rectifica.issue_date } : null,
  };
}

/** Prepara un registro (sin huella) a partir de la factura y del último de la cadena. */
export async function buildRecord(
  tipo: RecordKind,
  d: InvoiceRow,
  prev: Pick<VfRecord, "huella" | "num_serie" | "fecha_expedicion"> | null,
  now: Date,
): Promise<VfRecord> {
  const base: Omit<VfRecord, "huella"> = {
    tipo,
    nif_emisor: cleanNif(d.issuer.tax_id),
    nombre_emisor: (d.issuer.name || d.issuer.trade_name || "").slice(0, 120),
    num_serie: d.number.trim(),
    fecha_expedicion: d.issue_date,
    tipo_factura: tipo === "alta" ? tipoFacturaDe(d) : null,
    // ImporteTotal = base + cuotas (la retención de IRPF no se resta).
    cuota_total_cents: tipo === "alta" ? d.vat_cents : 0,
    importe_total_cents: tipo === "alta" ? d.subtotal_cents + d.vat_cents : 0,
    huella_anterior: prev?.huella ?? "",
    anterior: prev ? { num_serie: prev.num_serie, fecha_expedicion: prev.fecha_expedicion } : null,
    fecha_hora_gen: fechaHoraHuso(now),
    factura: tipo === "alta" ? invoiceData(d) : null,
  };
  return { ...base, huella: await huella(base) };
}

/* ── QR tributario ────────────────────────────────────────────────────── */

export const QR_BASE = {
  produccion: "https://www2.agenciatributaria.gob.es/wlpl/TIKE-CONT/ValidarQR",
  pruebas: "https://prewww2.aeat.es/wlpl/TIKE-CONT/ValidarQR",
} as const;
export type Entorno = keyof typeof QR_BASE;

/** URL del QR: nif, numserie, fecha (dd-mm-aaaa) e importe total. */
export function qrUrl(r: Pick<VfRecord, "nif_emisor" | "num_serie" | "fecha_expedicion" | "importe_total_cents">, entorno: Entorno): string {
  const q = new URLSearchParams({
    nif: r.nif_emisor,
    numserie: r.num_serie,
    fecha: fechaAeat(r.fecha_expedicion),
    importe: importe(r.importe_total_cents),
  });
  return `${QR_BASE[entorno]}?${q.toString().replace(/\+/g, "%20")}`;
}

/* ── Mensaje SOAP (RegFactuSistemaFacturacion) ───────────────────────── */

const NS_LR = "https://www2.agenciatributaria.gob.es/static_files/common/internet/dep/aplicaciones/es/aeat/tike/cont/ws/SuministroLR.xsd";
const NS_SI = "https://www2.agenciatributaria.gob.es/static_files/common/internet/dep/aplicaciones/es/aeat/tike/cont/ws/SuministroInformacion.xsd";

const x = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
const el = (name: string, value: string | number) => `<sf:${name}>${x(String(value))}</sf:${name}>`;
const box = (name: string, inner: string) => `<sf:${name}>${inner}</sf:${name}>`;

/** Datos del sistema informático (los da el productor en su declaración responsable). */
export type SistemaInformatico = {
  nombre_productor: string;
  nif_productor: string;
  nombre_sistema: string;
  id_sistema: string;
  version: string;
  numero_instalacion: string;
};

function idFactura(prefix: "" | "Anulada", r: Pick<VfRecord, "nif_emisor" | "num_serie" | "fecha_expedicion">) {
  return (
    el(`IDEmisorFactura${prefix}`, r.nif_emisor) +
    el(`NumSerieFactura${prefix}`, r.num_serie) +
    el(`FechaExpedicionFactura${prefix}`, fechaAeat(r.fecha_expedicion))
  );
}

function encadenamiento(r: VfRecord) {
  if (!r.anterior || !r.huella_anterior) return box("Encadenamiento", el("PrimerRegistro", "S"));
  return box(
    "Encadenamiento",
    box(
      "RegistroAnterior",
      el("IDEmisorFactura", r.nif_emisor) + el("NumSerieFactura", r.anterior.num_serie) + el("FechaExpedicionFactura", fechaAeat(r.anterior.fecha_expedicion)) + el("Huella", r.huella_anterior),
    ),
  );
}

function sistema(s: SistemaInformatico) {
  return box(
    "SistemaInformatico",
    el("NombreRazon", s.nombre_productor) +
      el("NIF", s.nif_productor) +
      el("NombreSistemaInformatico", s.nombre_sistema) +
      el("IdSistemaInformatico", s.id_sistema) +
      el("Version", s.version) +
      el("NumeroInstalacion", s.numero_instalacion) +
      el("TipoUsoPosibleSoloVerifactu", "S") +
      el("TipoUsoPosibleMultiOT", "S") +
      el("IndicadorMultiplesOT", "S"),
  );
}

function registroXml(r: VfRecord, s: SistemaInformatico): string {
  if (r.tipo === "anulacion") {
    return box(
      "RegistroAnulacion",
      el("IDVersion", "1.0") + box("IDFactura", idFactura("Anulada", r)) + encadenamiento(r) + sistema(s) + el("FechaHoraHusoGenRegistro", r.fecha_hora_gen) + el("TipoHuella", "01") + el("Huella", r.huella),
    );
  }
  const f = r.factura!;
  const detalle =
    el("Impuesto", f.impuesto) +
    el("ClaveRegimen", "01") +
    (f.tipo_impositivo > 0
      ? el("CalificacionOperacion", "S1") + el("TipoImpositivo", f.tipo_impositivo.toFixed(2)) + el("BaseImponibleOimporteNoSujeto", importe(f.base_cents)) + el("CuotaRepercutida", importe(f.cuota_cents))
      : // Tipo 0: operación exenta (art. 20 LIVA). La causa concreta va en las notas de la factura.
        el("OperacionExenta", "E1") + el("BaseImponibleOimporteNoSujeto", importe(f.base_cents)));
  return box(
    "RegistroAlta",
    el("IDVersion", "1.0") +
      box("IDFactura", idFactura("", r)) +
      el("NombreRazonEmisor", r.nombre_emisor) +
      el("TipoFactura", r.tipo_factura!) +
      (f.rectificada
        ? el("TipoRectificativa", "I") +
          box("FacturasRectificadas", box("IDFacturaRectificada", el("IDEmisorFactura", r.nif_emisor) + el("NumSerieFactura", f.rectificada.num_serie) + el("FechaExpedicionFactura", fechaAeat(f.rectificada.fecha_expedicion))))
        : "") +
      el("DescripcionOperacion", f.descripcion) +
      (f.destinatario ? box("Destinatarios", box("IDDestinatario", el("NombreRazon", f.destinatario.nombre) + el("NIF", f.destinatario.nif))) : "") +
      box("Desglose", box("DetalleDesglose", detalle)) +
      el("CuotaTotal", importe(r.cuota_total_cents)) +
      el("ImporteTotal", importe(r.importe_total_cents)) +
      encadenamiento(r) +
      sistema(s) +
      el("FechaHoraHusoGenRegistro", r.fecha_hora_gen) +
      el("TipoHuella", "01") +
      el("Huella", r.huella),
  );
}

/** Sobre SOAP con hasta 1000 registros del mismo obligado, en orden de la cadena. */
export function soapEnvelope(obligado: { nombre: string; nif: string }, records: VfRecord[], s: SistemaInformatico): string {
  const cabecera = `<sum:Cabecera><sf:ObligadoEmision>${el("NombreRazon", obligado.nombre)}${el("NIF", obligado.nif)}</sf:ObligadoEmision></sum:Cabecera>`;
  const regs = records.map((r) => `<sum:RegistroFactura>${registroXml(r, s)}</sum:RegistroFactura>`).join("");
  return `<?xml version="1.0" encoding="UTF-8"?><soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:sum="${NS_LR}" xmlns:sf="${NS_SI}"><soapenv:Header/><soapenv:Body><sum:RegFactuSistemaFacturacion>${cabecera}${regs}</sum:RegFactuSistemaFacturacion></soapenv:Body></soapenv:Envelope>`;
}

/* ── Respuesta de la AEAT ─────────────────────────────────────────────── */

export type EstadoRegistro = "Correcto" | "AceptadoConErrores" | "Incorrecto";
export type RespuestaLinea = { num_serie: string; estado: EstadoRegistro; codigo?: string; descripcion?: string };
export type Respuesta = {
  estado_envio: "Correcto" | "ParcialmenteCorrecto" | "Incorrecto" | "Desconocido";
  csv: string | null;
  espera_segundos: number;
  lineas: RespuestaLinea[];
  fault: string | null;
};

const tag = (xml: string, name: string) => new RegExp(`<(?:[\\w-]+:)?${name}>([\\s\\S]*?)</(?:[\\w-]+:)?${name}>`).exec(xml)?.[1]?.trim() ?? null;
const unx = (s: string) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");

export function parseRespuesta(xml: string): Respuesta {
  const fault = tag(xml, "faultstring");
  const lineas: RespuestaLinea[] = [];
  for (const m of xml.matchAll(/<(?:[\w-]+:)?RespuestaLinea>([\s\S]*?)<\/(?:[\w-]+:)?RespuestaLinea>/g)) {
    const b = m[1];
    lineas.push({
      num_serie: unx(tag(b, "NumSerieFactura") ?? ""),
      estado: (tag(b, "EstadoRegistro") as EstadoRegistro) ?? "Incorrecto",
      codigo: tag(b, "CodigoErrorRegistro") ?? undefined,
      descripcion: tag(b, "DescripcionErrorRegistro") ? unx(tag(b, "DescripcionErrorRegistro")!) : undefined,
    });
  }
  const estado = tag(xml, "EstadoEnvio");
  return {
    estado_envio: estado === "Correcto" || estado === "ParcialmenteCorrecto" || estado === "Incorrecto" ? estado : "Desconocido",
    csv: tag(xml, "CSV"),
    espera_segundos: Number(tag(xml, "TiempoEsperaEnvio") ?? 60) || 60,
    lineas,
    fault: fault ? unx(fault) : null,
  };
}
