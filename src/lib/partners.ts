/**
 * Empresas colaboradoras que aparecen en el panel. El enlace lleva
 * `ref=masquedf` para que el colaborador sepa qué clientes llegan desde aquí.
 * Los datos (p. ej. la factura de luz) los envía el usuario directamente al
 * colaborador en su web: Masquedf no los recibe ni los guarda.
 */
export const ENERGY_PARTNER = {
  name: "AISA Connect",
  /** Formulario «Revisa tu factura» del colaborador. */
  formUrl: "https://aisaconnect.es/envianos-tu-factura/?ref=masquedf&utm_source=masquedf&utm_medium=panel&utm_campaign=revisa-tu-factura",
} as const;
