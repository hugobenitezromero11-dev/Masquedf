import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { authMode } from "@/lib/env";
import { parseRespuesta, soapEnvelope, type Respuesta } from "./core";
import { ENDPOINT, entorno, productorConfigurado, sistemaInformatico } from "./config";
import { marcar, pendientes, type StoredRecord } from "./store";

/**
 * Envío de los registros a la AEAT (servicio SOAP de VERI*FACTU) con el
 * certificado del binding mTLS «AEAT_CERT». Se intenta enviar al crear cada
 * factura y un cron reintenta cada pocos minutos lo que quede pendiente,
 * respetando el tiempo de espera que indica la AEAT entre envíos.
 */

type Fetcher = { fetch: (input: string, init?: RequestInit) => Promise<Response> };

function certFetcher(): Fetcher | null {
  try {
    const env = getCloudflareContext().env as unknown as { AEAT_CERT?: Fetcher };
    return env.AEAT_CERT ?? null;
  } catch {
    return null;
  }
}

/** ¿Se pueden enviar registros? En modo de prueba el envío se simula. */
export function envioDisponible(): boolean {
  if (authMode() === "mock") return true;
  return productorConfigurado() && certFetcher() !== null;
}

const ESPERA_MIN_MS = 60_000;
const lastSend = new Map<string, number>();

async function post(xml: string): Promise<Respuesta> {
  if (authMode() === "mock" && !certFetcher()) {
    // Solo el número de cada registro (no el del registro anterior del encadenamiento).
    const lineas = [...xml.matchAll(/<sf:IDFactura><sf:IDEmisorFactura(?:Anulada)?>[^<]*<\/sf:IDEmisorFactura(?:Anulada)?><sf:NumSerieFactura(?:Anulada)?>([^<]*)</g)].map((m) => ({
      num_serie: m[1].replace(/&amp;/g, "&"),
      estado: "Correcto" as const,
    }));
    return { estado_envio: "Correcto", csv: `SIMULADO-${Date.now()}`, espera_segundos: 60, lineas, fault: null };
  }
  const f = certFetcher();
  if (!f) throw new Error("Falta el certificado de la AEAT (binding AEAT_CERT)");
  const res = await f.fetch(ENDPOINT[entorno()], {
    method: "POST",
    headers: { "Content-Type": "text/xml; charset=utf-8", SOAPAction: "" },
    body: xml,
  });
  const text = await res.text();
  const r = parseRespuesta(text);
  if (!res.ok && !r.fault) r.fault = `HTTP ${res.status}`;
  return r;
}

/** Envía los registros pendientes de un usuario (máx. 1000 por envío). */
async function enviarLote(userId: string, regs: StoredRecord[]): Promise<void> {
  const first = regs[0]!;
  const xml = soapEnvelope({ nombre: first.nombre_emisor, nif: first.nif_emisor }, regs, sistemaInformatico(userId));
  const now = new Date().toISOString();
  let r: Respuesta;
  try {
    r = await post(xml);
  } catch (err) {
    for (const reg of regs) await marcar(reg.id, { intentos: reg.intentos + 1, error: String(err).slice(0, 500) });
    return;
  } finally {
    lastSend.set(userId, Date.now());
  }
  if (r.fault || r.estado_envio === "Desconocido") {
    // Error de comunicación o de esquema: se reintentará.
    for (const reg of regs) await marcar(reg.id, { intentos: reg.intentos + 1, error: (r.fault ?? "Respuesta no válida de la AEAT").slice(0, 500) });
    return;
  }
  // Las líneas de respuesta se emparejan por número de factura (y orden).
  const pool = [...r.lineas];
  for (const reg of regs) {
    const i = pool.findIndex((l) => l.num_serie === reg.num_serie);
    const linea = i >= 0 ? pool.splice(i, 1)[0] : null;
    const estado = linea?.estado ?? (r.estado_envio === "Correcto" ? "Correcto" : "Incorrecto");
    await marcar(reg.id, {
      estado: estado === "Correcto" ? "correcto" : estado === "AceptadoConErrores" ? "aceptado_errores" : "incorrecto",
      csv: r.csv,
      error: linea?.codigo ? `${linea.codigo}: ${linea.descripcion ?? ""}`.slice(0, 500) : null,
      intentos: reg.intentos + 1,
      enviado_at: now,
    });
  }
}

/** Envía todo lo pendiente (o solo lo de un usuario). Devuelve cuántos registros se intentaron. */
export async function enviarPendientes(soloUsuario?: string): Promise<number> {
  if (!envioDisponible()) return 0;
  const all = (await pendientes()).filter((r) => !soloUsuario || r.user_id === soloUsuario);
  const byUser = new Map<string, StoredRecord[]>();
  for (const r of all) byUser.set(r.user_id, [...(byUser.get(r.user_id) ?? []), r]);
  let n = 0;
  for (const [userId, regs] of byUser) {
    // Control de flujo: como mucho un envío por minuto y obligado (salvo modo de prueba).
    if (authMode() !== "mock" && Date.now() - (lastSend.get(userId) ?? 0) < ESPERA_MIN_MS) continue;
    for (let i = 0; i < regs.length; i += 1000) {
      await enviarLote(userId, regs.slice(i, i + 1000));
      n += Math.min(1000, regs.length - i);
    }
  }
  return n;
}
