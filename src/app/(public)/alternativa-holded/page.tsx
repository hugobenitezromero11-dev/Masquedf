import type { Metadata } from "next";
import { ComparisonView } from "@/components/comparison/comparison-view";
import { COMPARISON_PAGES } from "@/lib/comparison";

const config = COMPARISON_PAGES.holded;

export const metadata: Metadata = {
  title: { absolute: config.title },
  description: config.description,
  alternates: { canonical: config.path },
  openGraph: { title: config.title, description: config.description, url: config.path, type: "article" },
  twitter: { card: "summary_large_image", title: config.title, description: config.description },
};

export default function Page() {
  return <ComparisonView config={config} />;
}
