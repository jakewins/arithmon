import { expect, it, vi } from "vitest";
import { CombatScene } from "../game/scenes/CombatScene";
import { session } from "../game/session";

vi.mock("phaser", () => ({ Scene: class {} }));

it.each([
  { outcome: "win", paid: 80 },
  { outcome: "lose", paid: 0 },
  { outcome: "draw", paid: 0 },
])("pays the prize only for a won battle: $outcome", ({ outcome, paid }) => {
  const scene = {
    machine: { leaveBattle() {}, outcome, prize: 80, foundMoney: 0, turns: 3, endText: () => null },
    data: { set() {} },
    time: { delayedCall() {} },
  };
  const before = session.player.money;
  CombatScene.prototype["showEndMessage"].call(scene as unknown as CombatScene);
  expect(session.player.money - before).toBe(paid);
});
