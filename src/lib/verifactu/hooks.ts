import "server-only";
import { after } from "next/server";
import type { InvoiceRow } from "@/lib/tools/invoice";
import { problemaVerifactu } from "./core";
import { enviarPendientes } from "./sender";
import { facturasRegistradas, registrar, verifactuDesde } from "./store";

/**
 * Enganches de VERI*FACTU en el ciclo de vida de las facturas. Solo actúan si
 * el usuario ha activado VERI*FACTU en «Mi cuenta».
 */

export const MSG_INALTERABLE =
  "Esta factura ya está registrada en VERI*FACTU y no se puede modificar ni borrar. Si hay que corregirla, crea una factura rectificativa.";

export const verifactuActivo = async (userId: string) => (await verifactuDesde(userId)) !== null;

/** Error a mostrar antes de crear una factura (o null si se puede). */
export async function comprobarAntesDeEmitir(userId: string, d: Parameters<typeof problemaVerifactu>[0]): Promise<string | null> {
  if (d.kind !== "factura" || !(await verifactuActivo(userId))) return null;
  return problemaVerifactu(d);
}

/** Tras crear una factura: registro de alta y envío a la AEAT en segundo plano. */
export async function trasEmitir(userId: string, invoice: InvoiceRow): Promise<void> {
  if (invoice.kind !== "factura" || !(await verifactuActivo(userId))) return;
  await registrar(userId, "alta", invoice);
  enviarLuego(userId);
}

/** Tras anular una factura registrada: registro de anulación. */
export async function trasAnular(userId: string, invoice: InvoiceRow): Promise<void> {
  if (!(await estaRegistrada(userId, invoice.id))) return;
  await registrar(userId, "anulacion", invoice);
  enviarLuego(userId);
}

export async function estaRegistrada(userId: string, invoiceId: string): Promise<boolean> {
  return (await facturasRegistradas(userId)).has(invoiceId);
}

function enviarLuego(userId: string) {
  try {
    after(() => enviarPendientes(userId).catch((e) => console.error("[verifactu] envío:", e)));
  } catch {
    // Fuera de una petición (tests): lo enviará el cron.
  }
}
