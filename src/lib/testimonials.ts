/**
 * Opiniones de usuarios reales para la portada. Añade solo opiniones auténticas,
 * con permiso de la persona (nombre y profesión tal como quiera aparecer).
 * Mientras la lista esté vacía, la sección no se muestra.
 */
export type Testimonial = { quote: string; name: string; role: string; emoji?: string };

export const TESTIMONIALS: Testimonial[] = [];
