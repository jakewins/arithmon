import { describe, it, expect } from "vitest";
import {
  diffWalkability,
  withClosedTiles,
  type WalkabilityBaseline,
} from "../../qa/walkabilityDiff";
import type { NudgedMove } from "../game/moveProbe";

const DIRS = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] } as const;

/** Moves for a drawn map: "#" is solid, any other tile is open on each side. */
function movesOf(rows: string[]): Record<string, string> {
  const isOpen = (x: number, y: number) => (rows[y]?.[x] ?? "#") !== "#";
  const moves: Record<string, string> = {};
  rows.forEach((row, y) =>
    [...row].forEach((_, x) => {
      if (!isOpen(x, y)) return;
      const open = Object.entries(DIRS).filter(([, [dx, dy]]) => isOpen(x + dx, y + dy));
      if (open.length > 0) moves[`${x},${y}`] = open.map(([dir]) => dir).join("");
    }),
  );
  return moves;
}

// The door is at (2,0), an NPC is at (4,2), and (6,2) is a closed-off pocket.
const UPSTREAM = ["##.####", "#...###", "#....#.", "#...###"];

function baselineOf(rows: string[]): WalkabilityBaseline {
  return {
    map: "test",
    width: rows[0].length,
    height: rows.length,
    variables: {},
    moves: movesOf(rows),
    npcs: [{ slug: "npc", x: 4, y: 2 }],
    teleports: [{ x: 2, y: 0, to_map: "house", to_x: 1, to_y: 1 }],
  };
}

function diffOf(change: (moves: Record<string, string>) => void, leaks: NudgedMove[] = []) {
  const baseline = baselineOf(UPSTREAM);
  const moves = movesOf(UPSTREAM);
  change(moves);
  const probed = { width: 7, height: 4, moves, leaks, snags: [] };
  return diffWalkability(baseline, probed, baseline.npcs);
}

describe("diffWalkability", () => {
  it("finds nothing when both games match", () => {
    const diff = diffOf(() => {});
    expect(diff.tilesInPlay).toHaveLength(11);
    expect(diff).toMatchObject({
      extra: [],
      leaks: [],
      missing: [],
      traps: [],
      lost: [],
      npcs: [],
      outOfReach: 0,
    });
  });

  it("wants a tile closed that we close on purpose, and no other", () => {
    const closed = withClosedTiles(baselineOf(UPSTREAM), [{ x: 1, y: 2 }]);
    const diffWith = (rows: string[]) => {
      const probed = { width: 7, height: 4, moves: movesOf(rows), leaks: [], snags: [] };
      return diffWalkability(closed, probed, closed.npcs);
    };
    const ours = ["##.####", "#...###", "##...#.", "#...###"];
    expect(diffWith(ours)).toMatchObject({ extra: [], missing: [], traps: [] });
    expect(diffWith(UPSTREAM).extra).not.toEqual([]);
    expect(diffWith(["##.####", "##..###", "##...#.", "#...###"]).missing).not.toEqual([]);
  });

  it("reports a solid tile that we can enter but not leave as a trap", () => {
    const diff = diffOf((moves) => (moves["1,1"] += "l"));
    expect(diff.extra).toEqual([{ x: 1, y: 1, dir: "l" }]);
    expect(diff.traps).toEqual([{ x: 0, y: 1 }]);
  });

  it("reports a trap that is entered only from off the tile center", () => {
    const leak: NudgedMove = { x: 1, y: 1, dir: "left", nudge: "up", frames: 5 };
    const diff = diffOf(() => {}, [leak]);
    expect(diff.leaks).toEqual([leak]);
    expect(diff.traps).toEqual([{ x: 0, y: 1 }]);
  });

  it("reports a door that is blocked from the tile in front of it", () => {
    const diff = diffOf((moves) => (moves["2,1"] = "dlr"));
    expect(diff.missing).toEqual([{ x: 2, y: 1, dir: "u" }]);
    expect(diff.lost.map((target) => target.name)).toEqual(["door to house"]);
  });

  it("reports an NPC that the player cannot stand next to", () => {
    const diff = diffOf((moves) => Object.assign(moves, { "2,2": "udl", "3,1": "l", "3,3": "l" }));
    expect(diff.lost.map((target) => target.name)).toEqual(["npc npc"]);
  });

  it("does not report what lies behind a door in both games", () => {
    const rows = ["##.####", "##.####", "#...###", "#....#.", "#...###"];
    const baseline = baselineOf(rows);
    baseline.teleports[0].y = 1;
    const probed = { width: 7, height: 5, moves: movesOf(rows), leaks: [], snags: [] };
    expect(diffWalkability(baseline, probed, baseline.npcs).lost).toEqual([]);
  });

  it("allows a one-way ledge that upstream has too", () => {
    const baseline = baselineOf(UPSTREAM);
    baseline.moves["1,3"] = "r";
    baseline.moves["2,3"] = "l";
    const probed = { width: 7, height: 4, moves: { ...baseline.moves }, leaks: [], snags: [] };
    expect(diffWalkability(baseline, probed, baseline.npcs).traps).toEqual([]);
  });

  it("counts a difference in a closed-off pocket, but does not list it", () => {
    const diff = diffOf((moves) => (moves["6,2"] = "u"));
    expect(diff).toMatchObject({ extra: [], outOfReach: 1 });
  });

  it("reports NPCs that moved, are absent, or are new", () => {
    const baseline = baselineOf(UPSTREAM);
    const probed = { width: 7, height: 4, moves: baseline.moves, leaks: [], snags: [] };
    expect(diffWalkability(baseline, probed, [{ slug: "npc", x: 1, y: 1 }]).npcs).toEqual([
      { slug: "npc", upstream: { x: 4, y: 2 }, ours: { x: 1, y: 1 } },
    ]);
    expect(diffWalkability(baseline, probed, []).npcs).toHaveLength(1);
  });

  it("refuses maps of different size", () => {
    const baseline = baselineOf(UPSTREAM);
    const probed = { width: 8, height: 4, moves: {}, leaks: [], snags: [] };
    expect(() => diffWalkability(baseline, probed, [])).toThrow("8x4 here, but 7x4 upstream");
  });
});
