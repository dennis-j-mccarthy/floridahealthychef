import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

// /recipes is a client page, so its metadata lives here.
export const metadata: Metadata = pageMetadata({
  // Old Webflow title, kept for search rankings (spacing tidied).
  title: "Recipes | Beautiful Healthy Foods from Personal Chef, Beth McCarthy | Southwest Florida | SWFL | Bonita, Estero, Naples, Fort Myers",
  absoluteTitle: true,
  description: "Organic, food-as-medicine recipes from Certified Natural Chef Beth McCarthy: breakfast, lunch, dinner, salads and more.",
  path: "/recipes",
});

export default function RecipesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
