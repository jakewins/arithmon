import type { ConditionDef, EventDef } from "./types";

/** The file of upstream's `spyder.yaml`. Its events belong to every map whose `scenario` is this name. */
export const CAMPAIGN = "spyder";

/** Files that maps add with `load_yaml`. The five clinics share this one. */
export const LOADED_BY_EVENTS = ["spyder_cathedral"];

/** Upstream's night replaces every other colour, also that of a flashback. Ours waits until there is none. */
const EXTRA_CONDITIONS: Record<string, ConditionDef> = {
  "Night Day Cycle Outside": { operator: "is", type: "check_world", args: ["layer"] },
};

/** The events of the campaign's file, as we run them. */
export function readyCampaignEvents(events: EventDef[]): EventDef[] {
  return events.map((event) => {
    const extra = EXTRA_CONDITIONS[event.name];
    return extra ? { ...event, conditions: [...event.conditions, extra] } : event;
  });
}
