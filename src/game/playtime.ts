import type { Game } from "phaser";
import { session } from "./session";

/** In seconds. If the next picture took longer, the computer slept. */
const LONGEST_FRAME = 1;

/** Upstream counts the clock, also while the computer sleeps. A game in a browser stays open for days. */
export function countPlaytime(game: Game): void {
  // The rule is about scenes. The game starts once.
  // eslint-disable-next-line no-restricted-syntax
  game.events.on("step", () => {
    // Some browsers still draw a hidden tab once a second.
    if (document.hidden) return;
    session.playtime += Math.min(game.loop.rawDelta / 1000, LONGEST_FRAME);
  });
}

export function playtimeText(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}
