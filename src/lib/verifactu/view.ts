import "server-only";
import { qrUrl } from "./core";
import { entorno } from "./config";
import { qrSvg } from "./qr";
import { facturasRegistradas, registrosDeFactura, type StoredRecord } from "./store";

/** URL del QR de una factura registrada (la del registro de alta), o null. */
export function qrUrlDe(regs: StoredRecord[]): string | null {
  const alta = regs.find((r) => r.tipo === "alta");
  return alta ? qrUrl(alta, entorno()) : null;
}

export async function verifactuDeFactura(userId: string, invoiceId: string) {
  const regs = await registrosDeFactura(userId, invoiceId);
  const url = qrUrlDe(regs);
  return { regs, qr: url ? { url, svg: qrSvg(url) } : null };
}

/** URLs de QR de todas las facturas registradas de un usuario (para el paquete de la gestoría). */
export async function qrUrlsDeUsuario(userId: string, invoiceIds: string[]): Promise<Map<string, string>> {
  const registered = await facturasRegistradas(userId);
  const out = new Map<string, string>();
  for (const id of invoiceIds.filter((i) => registered.has(i))) {
    const url = qrUrlDe(await registrosDeFactura(userId, id));
    if (url) out.set(id, url);
  }
  return out;
}
