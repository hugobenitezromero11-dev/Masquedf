import type { Entorno, SistemaInformatico } from "./core";

/**
 * Configuración de VERI*FACTU (variables del Worker):
 *  · VERIFACTU_ENTORNO: «pruebas» (AEAT de preproducción) o «produccion».
 *  · VERIFACTU_PRODUCTOR_NOMBRE / VERIFACTU_PRODUCTOR_NIF: quien firma la
 *    declaración responsable del sistema (el productor del software).
 *  · Binding mTLS «AEAT_CERT» (wrangler.jsonc): el certificado electrónico con
 *    el que se presentan los registros a la AEAT.
 */
export const SISTEMA_NOMBRE = "Masquedf";
export const SISTEMA_ID = "MQ";
export const SISTEMA_VERSION = "1.0";

export function entorno(): Entorno {
  return process.env.VERIFACTU_ENTORNO === "produccion" ? "produccion" : "pruebas";
}

export function productor(): { nombre: string; nif: string } {
  return {
    nombre: process.env.VERIFACTU_PRODUCTOR_NOMBRE?.trim() ?? "",
    nif: process.env.VERIFACTU_PRODUCTOR_NIF?.trim().toUpperCase() ?? "",
  };
}

/** Dirección, lugar y fecha de la declaración responsable (VERIFACTU_PRODUCTOR_DIRECCION, VERIFACTU_DECLARACION_LUGAR, VERIFACTU_DECLARACION_FECHA). */
export function declaracion() {
  return {
    direccion: process.env.VERIFACTU_PRODUCTOR_DIRECCION?.trim() ?? "",
    lugar: process.env.VERIFACTU_DECLARACION_LUGAR?.trim() ?? "",
    fecha: process.env.VERIFACTU_DECLARACION_FECHA?.trim() ?? "",
  };
}

export const productorConfigurado = () => Boolean(productor().nombre && productor().nif);

export function sistemaInformatico(numeroInstalacion: string): SistemaInformatico {
  const p = productor();
  return {
    nombre_productor: p.nombre,
    nif_productor: p.nif,
    nombre_sistema: SISTEMA_NOMBRE,
    id_sistema: SISTEMA_ID,
    version: SISTEMA_VERSION,
    numero_instalacion: numeroInstalacion.slice(0, 100),
  };
}

/** Servicio de envío de registros (certificado de persona o entidad). */
export const ENDPOINT: Record<Entorno, string> = {
  produccion: "https://www1.agenciatributaria.gob.es/wlpl/TIKE-CONT/ws/SistemaFacturacion/VerifactuSOAP",
  pruebas: "https://prewww1.aeat.es/wlpl/TIKE-CONT/ws/SistemaFacturacion/VerifactuSOAP",
};
