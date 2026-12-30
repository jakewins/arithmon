import { describe, expect, it } from "vitest";
import { SKILL_NODES } from "../game/skilltree";
import { BOX_H, BOX_W, layOutSkills } from "../game/ui/skillMap";
import { fontWidths } from "./_fontCharacters";
import { ALL_SKILLS } from "./_plannedSkills";

describe.each([
  ["of the game", SKILL_NODES],
  ["of the game and all planned ones", ALL_SKILLS],
])("layOutSkills with the skills %s", (_, skills) => {
  const map = layOutSkills<string>(skills);
  const boxOf = (id: string) => map.boxes.find((box) => box.id === id)!;

  it("shows each skill once, inside the map, to the right of all that it needs", () => {
    expect(map.boxes.map(({ id }) => id).sort()).toEqual(skills.map(({ id }) => id).sort());
    for (const { id, prerequisites } of skills) {
      const { x, y } = boxOf(id);
      expect(x).toBeGreaterThanOrEqual(0);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(x + BOX_W).toBeLessThanOrEqual(map.width);
      expect(y + BOX_H).toBeLessThanOrEqual(map.height);
      for (const other of prerequisites) expect(boxOf(other).x + BOX_W).toBeLessThan(x);
    }
  });

  it("leaves room for the cursor between boxes", () => {
    for (const [i, a] of map.boxes.entries()) {
      for (const b of map.boxes.slice(i + 1)) {
        const gap = Math.max(Math.abs(a.x - b.x) - BOX_W, Math.abs(a.y - b.y) - BOX_H);
        expect(gap, `${a.id} and ${b.id}`).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it("joins each skill to all that it needs, and takes no line through another box", () => {
    const needs = (id: string): string[] =>
      skills.find((skill) => skill.id === id)!.prerequisites.flatMap((x) => [x, ...needs(x)]);
    const joined = (id: string): string[] =>
      map.links.filter(({ to }) => to === id).flatMap(({ from }) => [from, ...joined(from)]);
    for (const { id } of skills) expect(new Set(joined(id))).toEqual(new Set(needs(id)));

    for (const { from, to, points } of map.links) {
      const others = map.boxes.filter(({ id }) => id !== from && id !== to);
      for (const [i, end] of points.slice(1).entries()) {
        const start = points[i];
        for (let step = 0; step <= 30; step++) {
          const x = start.x + ((end.x - start.x) * step) / 30;
          const y = start.y + ((end.y - start.y) * step) / 30;
          const isHit = others.some(
            (box) => x >= box.x && x <= box.x + BOX_W && y >= box.y && y <= box.y + BOX_H,
          );
          expect(isHit, `${from} to ${to}`).toBe(false);
        }
      }
    }
  });
});

describe("texts of the skill screen", () => {
  const LINE_W = 214;
  const widths = fontWidths("public/assets/font/Pizel.ttf", 8);
  const widthOf = (text: string) =>
    [...text].reduce((sum, character) => sum + (widths.get(character) ?? NaN), 0);
  const countLines = (text: string) => {
    let [lines, line] = [1, ""];
    for (const word of text.split(" ")) {
      if (line && widthOf(`${line} ${word}`) > LINE_W) [lines, line] = [lines + 1, word];
      else line = line ? `${line} ${word}` : word;
    }
    return lines;
  };

  // The window has four lines: the name and state, the example, and two for what the skill waits for.
  it.each(SKILL_NODES)("$name fits", ({ name, example, prerequisites }) => {
    expect(widthOf(`${name}  Complete, refreshing`)).toBeLessThanOrEqual(LINE_W);
    expect(widthOf(`Example: ${example}`)).toBeLessThanOrEqual(LINE_W);
    const names = prerequisites.map((id) => SKILL_NODES.find((node) => node.id === id)!.name);
    expect(countLines(`Waits for: ${names.join(", ")}`)).toBeLessThanOrEqual(2);
    expect(`${name} ${example}`).not.toMatch(/[A-Z0-9]+\.[A-Z]+\./);
    // An 8 looks like a 9 in this font.
    expect(example).not.toContain("8");
  });

  it("has a name of its own for each skill", () => {
    expect(new Set(SKILL_NODES.map(({ name }) => name)).size).toBe(SKILL_NODES.length);
  });
});
