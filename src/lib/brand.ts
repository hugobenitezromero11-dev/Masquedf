/** Datos del negocio que se muestran en la web y en los textos legales. */
export const BRAND = {
  name: "Masquedf",
  tagline: "tu oficina de autónomo en un solo sitio",
  owner: "Hugo B.R",
  /** NIF/CIF del titular: obligatorio en el aviso legal (LSSI). PENDIENTE. */
  taxId: "",
  city: "Málaga",
  country: "España",
  email: "thatre961@gmail.com",
  /** Precio mostrado si Stripe aún no está conectado (en céntimos). */
  fallbackPriceCents: 750,
} as const;
