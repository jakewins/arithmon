import type { EventDef } from "./types";

/** The file of upstream's `spyder.yaml`. Its events belong to every map whose `scenario` is this name. */
export const CAMPAIGN = "spyder";

/**
 * Events of the file that would do harm today, because a story still has to build what they need. The story
 * takes its line out.
 */
export const WAITING_EVENTS: Record<string, string> = {
  // Our hours are not upstream's, and check_world does not compare the colour, so flashbacks lose theirs.
  "Update Time Variables": "STORY-0240",
  "Day Cycle Outside": "STORY-0240",
  "Night Day Cycle Outside": "STORY-0240",
  "Night Day Cycle Inside": "STORY-0240",
  // Without a step tracker, `start_bonding` would stay in the save and stop the bond for good.
  "Set Bonding Variable": "STORY-0246",
  "Bond Up 1000 Steps": "STORY-0246",
  // A monster would change its species without a word.
  "Evolution all": "STORY-0258",
  // Needs the action get_pending_moves.
  "Check Max Moves": "STORY-0259",
};

/** The events of the campaign's file that can run now. */
export function readyCampaignEvents(events: EventDef[]): EventDef[] {
  return events.filter(({ name }) => !(name in WAITING_EVENTS));
}
