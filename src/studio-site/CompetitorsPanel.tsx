import { getSetting } from "@/lib/studioSettings";
import { COMPETE_TODO, type Competitor } from "@/lib/competitors";
import { CompetitorsEditor } from "@/components/growth/CompetitorsEditor";
import { TickList } from "@/components/growth/TickList";

/*
  Creator → Search → Competitors (site-owned panel, registered in
  studio.panels.tsx). Same data as the older /admin/search Competitors tab:
  StudioSetting "competitors" and "competitor_todo".
*/
export default async function CompetitorsPanel() {
  const [list, ticks] = await Promise.all([
    getSetting<Competitor[]>("competitors", []),
    getSetting<Record<string, boolean>>("competitor_todo", {}),
  ]);
  return (
    <div className="cr-stack">
      <p className="ui-hint" style={{ marginTop: 0 }}>
        The personal chefs and small caterers someone in Naples, Bonita Springs, Estero, Fort Myers or Punta Gorda might find instead of
        you. Each stays marked “Check” until someone has looked at their site.
      </p>
      <h3 className="cr-h3">Personal chefs and caterers nearby</h3>
      <CompetitorsEditor initial={list} />
      <h3 className="cr-h3" style={{ marginTop: 28 }}>To-do: competing on Google</h3>
      <TickList settingKey="competitor_todo" groups={COMPETE_TODO} initial={ticks} />
    </div>
  );
}
