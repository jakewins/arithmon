import type { GameSession } from "../session";
import { trainInDaycare } from "./daycare";

/** Counts down the player's steps for events. */
export interface StepTracker {
  /** Steps until 0, where it stays. */
  left: number;
  /** Numbers of steps left that events ask about. */
  milestones: number[];
}

/**
 * One step of the player to another tile, in any direction. Upstream counts left and up backwards, and adds the
 * steps of other people: baseline/mechanic/bond. We count what a player would.
 */
export function countStep(session: GameSession): void {
  const { player } = session;
  player.steps++;
  for (const monster of player.monsters) monster.steps++;
  for (const tracker of Object.values(player.stepTrackers)) {
    tracker.left = Math.max(0, tracker.left - 1);
  }
  trainInDaycare(session);
}
