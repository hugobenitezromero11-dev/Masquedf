import { GOOGLE_REVIEWS } from "@/lib/testimonials";

/** Enlace corto para compartir (masquedf.es/opinar): lleva a escribir una reseña en Google. */
export function GET() {
  return new Response(null, { status: 302, headers: { Location: GOOGLE_REVIEWS.write, "X-Robots-Tag": "noindex" } });
}
