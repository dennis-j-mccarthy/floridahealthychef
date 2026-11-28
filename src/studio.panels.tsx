import type { StudioPanels } from "@/lib/creator/studio-types";
import CompetitorsPanel from "@/studio-site/CompetitorsPanel";

/*
  Beautiful Foods by Beth — site-written panels appended to the shared tools'
  accordions. Competitors (who wins her searches) sits in Search after the
  shared Keywords, Landing pages, Technical SEO and Google Ads panels.
*/
export const panels: StudioPanels = {
  search: [
    { id: "competitors", title: "Competitors", sub: "who wins your searches today, and what their sites have", body: <CompetitorsPanel /> },
  ],
};
