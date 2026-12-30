import type { ConditionDef, EventDef } from "./types";

/** The file of upstream's `spyder.yaml`. Its events belong to every map whose `scenario` is this name. */
export const CAMPAIGN = "spyder";

/** Files that maps add with `load_yaml`. The five clinics share this one. */
export const LOADED_BY_EVENTS = ["spyder_cathedral"];

/**
 * Events of the file that would do harm today, because a story still has to build what they need. The story
 * takes its line out.
 */
export const WAITING_EVENTS: Record<string, string> = {
  // Without a step tracker, `start_bonding` would stay in the save and stop the bond for good.
  "Set Bonding Variable": "STORY-0246",
  "Bond Up 1000 Steps": "STORY-0246",
  // A monster would change its species without a word.
  "Evolution all": "STORY-0258",
  // Needs the action get_pending_moves.
  "Check Max Moves": "STORY-0259",
};

/** Upstream's night replaces every other colour, also that of a flashback. Ours waits until there is none. */
const EXTRA_CONDITIONS: Record<string, ConditionDef> = {
  "Night Day Cycle Outside": { operator: "is", type: "check_world", args: ["layer"] },
};

/** The events of the campaign's file that can run now. */
export function readyCampaignEvents(events: EventDef[]): EventDef[] {
  return events
    .filter(({ name }) => !(name in WAITING_EVENTS))
    .map((event) => {
      const extra = EXTRA_CONDITIONS[event.name];
      return extra ? { ...event, conditions: [...event.conditions, extra] } : event;
    });
}
