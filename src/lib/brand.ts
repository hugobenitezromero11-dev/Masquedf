/** Datos del negocio que se muestran en la web y en los textos legales. */
export const BRAND = {
  name: "Masquedf",
  tagline: "tu oficina de autónomo en un solo sitio",
  owner: "Masquedf",
  /** NIF/CIF del titular: obligatorio en el aviso legal (LSSI). PENDIENTE. */
  taxId: "20606513P",
  city: "Málaga",
  country: "España",
  email: "theatre961@gmail.com",
  /** WhatsApp Business: número en formato internacional sin «+» y cómo se muestra. */
  whatsapp: "34617197240",
  phone: "+34 617 19 72 40",
  /** Precio mostrado si Stripe aún no está conectado (en céntimos). */
  fallbackPriceCents: 499,
} as const;

/** Perfiles oficiales en redes (sin parámetros de seguimiento). Van en el pie y en los datos de marca (sameAs). */
export const SOCIAL: { name: string; url: string }[] = [
  { name: "Instagram", url: "https://www.instagram.com/masquedf" },
  { name: "Facebook", url: "https://www.facebook.com/masquedf" },
  { name: "TikTok", url: "https://www.tiktok.com/@masquedf" },
];

/** Enlace para abrir un chat de WhatsApp, con un mensaje ya escrito. */
export const whatsappUrl = (text = "Hola, tengo una consulta sobre Masquedf") => `https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(text)}`;
