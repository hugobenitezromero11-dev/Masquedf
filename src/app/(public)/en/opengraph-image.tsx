import { ogCard, OG_SIZE } from "@/lib/og/card";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Masquedf: the all-in-one toolkit for freelancers in Spain";

export default async function Image() {
  return ogCard({ kicker: "For freelancers in Spain", title: "Your freelance office in Spain, all in one place", chips: ["3-day free trial", "Invoices", "AI assistant"] });
}
