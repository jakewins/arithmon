import type { ConditionDef, EventDef } from "./types";

/** The file of upstream's `spyder.yaml`. Its events belong to every map whose `scenario` is this name. */
export const CAMPAIGN = "spyder";

/** Files that maps add with `load_yaml`. The five clinics share this one. */
export const LOADED_BY_EVENTS = ["spyder_cathedral"];

const EXTRA_CONDITIONS: Record<string, ConditionDef> = {
  // Upstream asks at the battle's next menu. Our map cannot show a text below a battle, so we ask after it.
  "Check Max Moves": { operator: "is", type: "current_state", args: ["WorldState"] },
  // Upstream's night replaces every other colour, also that of a flashback. Ours waits until there is none.
  "Night Day Cycle Outside": { operator: "is", type: "check_world", args: ["layer"] },
};

/** Upstream's cure reaches only the party of that moment. Ours also reaches a monster that comes into it ill later. */
const CURE_FOR_LATE_COMERS: Omit<EventDef, "id"> = {
  name: "Cure For Late Comers",
  conditions: [
    { operator: "is", type: "variable_set", args: ["hospitalcure:yes"] },
    { operator: "not", type: "party_infected", args: ["player", "spyderbite", "none"] },
    { operator: "is", type: "current_state", args: ["WorldState"] },
  ],
  actions: [{ type: "char_plague", args: ["spyderbite", "inoculated"] }],
};

/** The events of the campaign's file, as we run them, and our own. */
export function readyCampaignEvents(events: EventDef[]): EventDef[] {
  const ready = events.map((event) => {
    const extra = EXTRA_CONDITIONS[event.name];
    return extra ? { ...event, conditions: [...event.conditions, extra] } : event;
  });
  return [...ready, { ...CURE_FOR_LATE_COMERS, id: events.length }];
}
