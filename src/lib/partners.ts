/**
 * Empresas colaboradoras. El enlace lleva `ref=masquedf` para que el
 * colaborador sepa qué clientes llegan desde aquí, y `utm_medium` dice desde
 * dónde (panel o portada). Los datos (la factura de luz o gas) los envía el
 * usuario directamente al colaborador en su web: Masquedf no los recibe.
 */
export const ENERGY_PARTNER = {
  name: "AISA Connect",
  /** Formulario «Envíanos tu factura» del colaborador. */
  formUrl: (medium: "panel" | "portada") =>
    `https://aisaconnect.es/envianos-tu-factura/?ref=masquedf&utm_source=masquedf&utm_medium=${medium}&utm_campaign=revisa-tu-factura`,
} as const;
