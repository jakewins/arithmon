import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { loadEventsFromYaml } from "../game/event/loader";
import { DIRECTIONS, buildCollision, canStep, neighbor } from "../game/world/collision";
import type { TiledMap } from "../game/world/collision";

// A save from before the boulder can be behind it, where the player must not get stuck.
it("Route 3 takes the boulder away for all who are behind it, and for no one else", () => {
  const read = (path: string) => readFileSync(`public/assets/${path}`, "utf8");
  const collision = buildCollision(JSON.parse(read("maps/spyder_route3.json")) as TiledMap);
  const boulder = "32,7";
  const reachable = (x: number, y: number) => {
    const found = new Set([`${x},${y}`]);
    const next = [{ x, y }];
    for (const tile of next) {
      for (const dir of DIRECTIONS) {
        const to = neighbor(tile, dir);
        const key = `${to.x},${to.y}`;
        if (found.has(key) || key === boulder || !canStep(collision, tile, dir)) continue;
        found.add(key);
        next.push(to);
      }
    }
    return found;
  };
  const cleared = new Set<string>();
  for (const event of loadEventsFromYaml(read("events/spyder_route3.yaml"))) {
    if (!event.name.startsWith("Behind Boulder")) continue;
    const { x = 0, y = 0, width = 1, height = 1 } = event;
    for (let i = 0; i < width * height; i++) {
      cleared.add(`${x + (i % width)},${y + Math.floor(i / width)}`);
    }
  }
  const fromLeatherTown = reachable(7, 38);
  const [fromInn, fromRoute4] = [reachable(4, 5), reachable(1, 3)];
  expect(fromLeatherTown.size).toBeGreaterThan(500);
  expect([...fromLeatherTown].filter((key) => cleared.has(key))).toEqual([]);
  const behind = [...fromInn, ...fromRoute4, boulder];
  expect(behind.filter((key) => !cleared.has(key))).toEqual([]);
});
