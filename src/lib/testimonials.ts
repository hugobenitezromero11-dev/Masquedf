/**
 * Opiniones reales de la portada, copiadas de las reseñas públicas de Google Business.
 * Copia el texto tal cual (solo se puede recortar, marcándolo con «…») y el nombre como
 * aparece en Google (nombre e inicial del apellido). Nunca inventes ni retoques opiniones.
 * Mientras la lista esté vacía, la sección no se muestra.
 */
export type Testimonial = { quote: string; name: string; role: string; stars?: 1 | 2 | 3 | 4 | 5; emoji?: string };

/** Ficha de Masquedf en Google (ver reseñas) y enlace directo para escribir una. */
export const GOOGLE_REVIEWS = {
  profile: "https://g.page/r/CVxEpFmzHz0dEBI",
  write: "https://g.page/r/CVxEpFmzHz0dEBI/review",
};

export const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "Esta web es muy diferente a todas las! y te ofrece las mejores condiciones y todo en una misma web, siempre que tenga que resolver algo a cerca de mis cuentas e ingresos acudir…",
    name: "Kassandra P.",
    role: "Reseña en Google",
    stars: 5,
  },
  {
    quote:
      "Me resolvió todo, eso de que el trimestre envía directo a la gestoría, lo probaré en cuanto cumpla el trimestre, pero es una gran opción que pocas páginas ofrecen…",
    name: "Pepeloco",
    role: "Reseña en Google",
    stars: 5,
  },
  {
    quote: "La verdad una página muy útil facturas profesionales con el logo tuyo y demás está en general muy bien precio bajo…",
    name: "Maca G.",
    role: "Reseña en Google",
    stars: 4,
  },
];
