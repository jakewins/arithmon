import type { Game } from "phaser";
import { expect, it, vi } from "vitest";
import { countPlaytime, playtimeText } from "../game/playtime";
import { resetSession, session } from "../game/session";

it("counts the time of each picture, but no hidden tab and no night with the computer closed", () => {
  resetSession();
  const page = { hidden: false };
  vi.stubGlobal("document", page);
  let onStep = () => {};
  const loop = { rawDelta: 0 };
  const events = { on: (_name: string, handle: () => void) => (onStep = handle) };
  countPlaytime({ events, loop } as unknown as Game);
  for (const rawDelta of [16, 34, 200, 8 * 3600 * 1000, 250]) {
    loop.rawDelta = rawDelta;
    onStep();
  }
  page.hidden = true;
  onStep();
  vi.unstubAllGlobals();
  expect(session.playtime).toBeCloseTo(1.5);
});

it.each([
  [0, "0h 0m"],
  [59.9, "0h 0m"],
  [3599, "0h 59m"],
  [3600, "1h 0m"],
  [445_500, "123h 45m"],
])("%s seconds are %s", (seconds, text) => {
  expect(playtimeText(seconds)).toBe(text);
});
