import type { Metadata } from "next";
import ParallaxHero from "@/components/ParallaxHero";
import HomeSections from "@/components/HomeSections";
import { DEFAULT_DESCRIPTION, businessSchema, jsonLd, pageMetadata, personSchema } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  // Kept word for word from the Webflow site's homepage title, so the move to
  // this site does not change what Google sees for her strongest page.
  title: "Healthy Personal Chef, Southwest Florida (SWFL) | Beth McCarthy | Healthy Foods, Organic Ingredients | Naples, Bonita, Estero, Fort Myers, Punta Gorda",
  absoluteTitle: true,
  description: DEFAULT_DESCRIPTION,
  path: "/",
});

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(businessSchema())} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(personSchema())} />
      <ParallaxHero />
      <HomeSections />
    </>
  );
}
