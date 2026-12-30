import { readFileSync, readdirSync } from "node:fs";
import { beforeEach, expect, it } from "vitest";
import { compareNumbers } from "../game/event/compare";
import { EventEngine } from "../game/event/engine";
import { loadEventsFromYaml } from "../game/event/loader";
import type { EventContext } from "../game/event/types";
import { resetSession, session } from "../game/session";

/** What upstream's own code did with one line. baseline/mechanic/event-arithmetic/capture.py writes them. */
interface Case {
  line: string;
  money: number;
  before: Record<string, number | string>;
  /** Of a condition. */
  holds?: boolean;
  /** Of an action. */
  left?: number;
  after?: Record<string, number | string>;
  /** Upstream's game ended here. */
  error?: string;
}

/** Only the cathedral counts with these, in the money events that we leave out (STORY-0262). */
const LEFT_OUT = /party_lost_hp|_full|scoop_price/;
const cases = (
  JSON.parse(readFileSync("baseline/mechanic/event-arithmetic/cases.json", "utf8")) as Case[]
).filter(({ line }) => !LEFT_OUT.test(line));
const lines = [...new Set(cases.map(({ line }) => line))];
const byLine = new Map(lines.map((line) => [line, cases.filter((c) => c.line === line)]));

beforeEach(resetSession);

const isCondition = (line: string) => /^(is|not) /.test(line);

/** Runs the line in our engine, as the only one of an event. Returns if the event started. */
function run({ line, money, before }: Case): boolean {
  resetSession();
  const variables = session.player.gameVariables;
  for (const [name, value] of Object.entries(before)) variables.set(name, String(value));
  session.player.money = money;
  const [condition, action] = isCondition(line)
    ? [line, "set_variable started:yes"]
    : ["not variable_set started:yes", line];
  const text = JSON.stringify({ events: { Run: { conditions: [condition], actions: [action] } } });
  const ctx = { session, variables, npcs: new Map(), controls: { locked: false } };
  new EventEngine(loadEventsFromYaml(text)).update(ctx as unknown as EventContext, 0.016);
  return variables.get("started") === "yes";
}

/** Upstream mixes texts and numbers. Ours are all texts, so "4" is 4.0. */
const asNumbers = (names: string[], of: (name: string) => number | string | undefined) =>
  Object.fromEntries(
    names.flatMap((name) => {
      const value = of(name);
      return value === undefined ? [] : [[name, Number(value)]];
    }),
  );
const names = [...new Set(cases.flatMap(({ before }) => Object.keys(before)))];

const conditions = [...byLine].filter(([line]) => isCondition(line));
it.each(conditions)("asks as upstream: %s", (line, starts) => {
  const [, negation, comparison, amount] = /^(is|not) money_is player,(\w+),(\w+)$/.exec(line)!;
  const compare = (money: number, to: number) =>
    compareNumbers(money, comparison, to) === (negation === "is");
  for (const start of starts) {
    const started = run(start);
    // Upstream takes a written number for the name of a variable, and compares with 0. Ours does what is meant.
    expect(start.holds).toBe(compare(start.money, 0));
    expect(started).toBe(compare(start.money, Number(amount)));
  }
});

const actions = [...byLine].filter(([line]) => !isCondition(line));
it.each(actions)("counts as upstream: %s", (line, starts) => {
  for (const start of starts) {
    run(start);
    const variables = session.player.gameVariables;
    if (start.error?.includes("Cannot remove")) {
      expect(session.player.money).toBe(0);
    } else if (start.error) {
      // A variable that is not set counts as 0.
      expect(line).toMatch(/,\+,1$/);
      expect(variables.get(line.split(/[ ,]/)[1])).toBe("1");
    } else {
      expect(session.player.money).toBe(start.left);
      const upstream = asNumbers(names, (name) => start.after![name]);
      expect(asNumbers(names, (name) => variables.get(name))).toEqual(upstream);
    }
  }
});

it("has each line of our events among those that ran upstream", () => {
  const ours = readdirSync("public/assets/events").flatMap((file) => {
    const text = readFileSync(`public/assets/events/${file}`, "utf8");
    const pattern =
      /(?:is |not )?(?:variable_math|copy_variable|format_variable|modify_money|money_is) [^"\n]+/g;
    return [...text.matchAll(pattern)].map(([line]) => line.trim());
  });
  expect(ours.length).toBeGreaterThan(30);
  // The art shop of ours asks with "not" where upstream asks with "is" (STORY-0266).
  const known = new Set(lines.map((line) => line.replace(/^not /, "is ")));
  expect(ours.filter((line) => !known.has(line.replace(/^not /, "is ")))).toEqual([]);
});
