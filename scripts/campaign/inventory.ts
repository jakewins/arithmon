/**
 * Takes stock of the spyder campaign: what upstream has and what we have.
 *
 *   npx tsx scripts/campaign/inventory.ts                 write board/campaign/{inventory.json,INVENTORY.md}
 *   npx tsx scripts/campaign/inventory.ts spyder_route1   print every difference on one map
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import { buildCatalog, type Entry, type Placed } from "./catalog";
import {
  compareEvents,
  compareMap,
  teleportsOf,
  type EventResult,
  type MapResult,
  type Status,
} from "./compare";
import { readMessages, readOurMap, registered, stubActions } from "./ours";
import { renderInventory } from "./report";
import {
  MOD,
  ROOT,
  SCENARIO,
  START_MAP,
  argsOf,
  nameOf,
  reachableMaps,
  scenarioEvents,
  yamlEvents,
  type CampaignMap,
  type GameEvent,
} from "./upstream";

const BOARD = join(ROOT, "board/campaign");
/** A door in Cotton Town leads to this developer map. It holds no story. */
export const DEVELOPER_MAPS = ["spyder_test_map"];
/** Event files that belong to no single map. */
const SHARED_FILES = ["start_tuxemon", SCENARIO, "spyder_cathedral"];

export interface Stage {
  stage: string;
  maps: string[];
  story: string[];
  gates: string[];
}

export interface EngineEntry {
  name: string;
  status: Status;
  note: string;
  uses: number;
  maps: string[];
}

export interface Trainer {
  slug: string;
  map: string;
  party: string;
  status: Status;
}

export interface Variable {
  name: string;
  setOn: string[];
  readOn: string[];
  note?: string;
}

export interface SharedFile {
  file: string;
  status: Status;
  events: EventResult[];
}

export interface Inventory {
  upstreamCommit: string;
  outOfScope: string[];
  stages: Stage[];
  maps: MapResult[];
  shared: SharedFile[];
  actions: EngineEntry[];
  conditions: EngineEntry[];
  mechanics: EngineEntry[];
  screens: EngineEntry[];
  trainers: Trainer[];
  variables: Variable[];
  /** `data` compares the event only. If the sign works is for `qa/interactables.ts`. */
  signs: { map: string; name: string; at: number[]; data: Status }[];
  cutscenes: { map: string; name: string; status: Status }[];
  dialog: { used: number; missing: string[]; differs: string[] };
  catalog: Record<string, Entry[]>;
}

interface AuditNote {
  status: Status;
  note: string;
}
type Audit = Record<"actions" | "conditions" | "mechanics" | "screens", Record<string, AuditNote>>;

function readYaml<T>(name: string): T {
  return parse(readFileSync(join(BOARD, name), "utf8")) as T;
}

function readStages(reachable: CampaignMap[]): Stage[] {
  const stages = readYaml<Stage[]>("walkthrough.yaml");
  const listed = stages.flatMap((s) => s.maps);
  const wanted = reachable.map((m) => m.slug).filter((s) => !DEVELOPER_MAPS.includes(s));
  const problems = [
    ...wanted.filter((s) => !listed.includes(s)).map((s) => `not in walkthrough.yaml: ${s}`),
    ...listed.filter((s) => !wanted.includes(s)).map((s) => `not reachable upstream: ${s}`),
    ...listed.filter((s, i) => listed.indexOf(s) !== i).map((s) => `listed twice: ${s}`),
  ];
  if (problems.length) throw new Error(problems.join("\n"));
  return stages;
}

function landingTiles(maps: CampaignMap[]): Map<string, string[]> {
  const out = new Map([[START_MAP, ["4,4"]]]);
  for (const t of maps.flatMap((m) => teleportsOf(m.events))) {
    out.set(t.map, [...new Set([...(out.get(t.map) ?? []), t.tile])]);
  }
  return out;
}

function engineEntries(
  kind: "actions" | "conditions",
  events: Placed,
  audit: Audit,
): EngineEntry[] {
  const known = registered(kind === "actions" ? "Action" : "Condition");
  const stubs = kind === "actions" ? stubActions() : new Set<string>();
  const uses = new Map<string, { count: number; maps: Set<string> }>();
  for (const { map, event } of events) {
    for (const line of event[kind]) {
      const use = uses.get(nameOf(line)) ?? { count: 0, maps: new Set() };
      use.count++;
      use.maps.add(map);
      uses.set(nameOf(line), use);
    }
  }
  return [...uses].sort().map(([name, use]) => {
    const maps = [...use.maps];
    const base = { name, uses: use.count, maps };
    const noted = audit[kind][name];
    if (!known.has(name)) {
      const note =
        name === "remove_noc"
          ? "Upstream's own typo for remove_npc. Upstream has no such action either."
          : "Not registered. An event that names it breaks.";
      return { ...base, status: "missing", note };
    }
    if (stubs.has(name)) {
      return { ...base, status: "missing", note: "Registered, but only logs a warning." };
    }
    return { ...base, status: noted?.status ?? "unverified", note: noted?.note ?? "" };
  });
}

function parties(events: GameEvent[]): Map<string, string> {
  const out = new Map<string, string>();
  // By number, because upstream often gives the talk event and the sight event the same name.
  for (const [i, e] of events.entries()) {
    for (const a of e.actions.filter((l) => nameOf(l) === "add_monster")) {
      const [monster, level, npc] = argsOf(a);
      if (!npc || npc === "player") continue;
      const line = `${i}|${npc}`;
      out.set(line, `${out.get(line) ? `${out.get(line)} ` : ""}${monster}:${level}`);
    }
  }
  // The talk event and the sight event repeat the same party.
  return new Map([...out].map(([key, party]) => [`${key.split("|")[1]}|${party}`, party]));
}

function listTrainers(maps: CampaignMap[]): Trainer[] {
  return maps.flatMap((m) => {
    const ours = parties(readOurMap(m.slug)?.events ?? []);
    return [...parties(m.events)].map(([key, party]): Trainer => {
      const slug = key.split("|")[0];
      const fights = [...ours.keys()].some((k) => k.startsWith(`${slug}|`));
      const status = ours.has(key) ? "matches" : fights ? "differs" : "missing";
      return { slug, map: m.slug, party, status };
    });
  });
}

const SETTERS: Record<string, number> = {
  clear_variable: 0,
  copy_variable: 0,
  variable_math: 0,
  random_integer: 0,
  set_random_variable: 0,
  get_player_monster: 0,
  get_pending_moves: 0,
  translated_dialog_choice: 1,
  choice_monster: 1,
};

function listVariables(events: Placed): Variable[] {
  const all = new Map<string, { set: Set<string>; read: Set<string> }>();
  const of = (name: string) => {
    const v = all.get(name) ?? { set: new Set(), read: new Set() };
    all.set(name, v);
    return v;
  };
  for (const { map, event } of events) {
    for (const a of event.actions) {
      const args = argsOf(a);
      if (nameOf(a) === "set_variable") of(args[0].split(":")[0]).set.add(map);
      const at = SETTERS[nameOf(a)];
      if (at !== undefined && args[at]) of(args[at]).set.add(map);
    }
    for (const c of event.conditions) {
      if (nameOf(c) === "variable_set") of(argsOf(c)[0].split(":")[0]).read.add(map);
    }
  }
  return [...all].sort().map(([name, v]) => ({
    name,
    setOn: [...v.set],
    readOn: [...v.read],
    ...(v.set.size ? {} : { note: "No event sets it. Upstream's code may." }),
  }));
}

function isCutscene(e: GameEvent): boolean {
  return e.actions.some(
    (a) =>
      ["camera_position", "change_bg", "change_bg_char", "change_bg_monster"].includes(nameOf(a)) ||
      a === "set_template player,invisible" ||
      a.startsWith("set_layer 102:51:0"),
  );
}

function compareDialog(events: Placed) {
  const up = readMessages(join(MOD, "l18n/en_US/LC_MESSAGES/base.po"));
  const ours = readMessages(join(ROOT, "public/assets/l10n/en_US.po"));
  const keys = new Set<string>();
  for (const { event } of events) {
    for (const a of event.actions) {
      if (nameOf(a) === "translated_dialog") keys.add(argsOf(a)[0]);
      if (nameOf(a) === "translated_dialog_choice")
        argsOf(a)[0]
          .split(":")
          .forEach((k) => keys.add(k));
    }
  }
  const known = [...keys].filter((k) => up.get(k));
  return {
    used: keys.size,
    missing: known.filter((k) => !ours.get(k)),
    differs: known.filter((k) => ours.get(k) && ours.get(k) !== up.get(k)),
  };
}

export function takeStock(): Inventory {
  const reachable = reachableMaps();
  const stages = readStages(reachable);
  const bySlug = new Map(reachable.map((m) => [m.slug, m]));
  const maps = stages.flatMap((s) => s.maps).map((slug) => bySlug.get(slug)!);
  const landings = landingTiles(reachable);
  const results = maps.map((m) => compareMap(m, readOurMap(m.slug), landings.get(m.slug) ?? []));

  const upShared = (f: string) => yamlEvents(join(MOD, "maps", `${f}.yaml`)).events;
  const shared = SHARED_FILES.map((file): SharedFile => {
    const own = join(ROOT, "public/assets/events", `${file}.yaml`);
    const { events } = compareEvents(upShared(file), existsSync(own) ? yamlEvents(own).events : []);
    const statuses = new Set(events.map((e) => e.status));
    const status = statuses.size === 1 ? [...statuses][0] : "differs";
    return { file: `maps/${file}.yaml`, status, events };
  });
  const place = (name: string, events: GameEvent[]) =>
    events.map((event) => ({ map: name, event }));
  const placed: Placed = [
    ...place("new game", upShared("start_tuxemon")),
    ...maps.flatMap((m) => place(m.slug, m.events)),
    ...place("every map", scenarioEvents()),
    ...place("clinics", upShared("spyder_cathedral")),
  ];

  const audit = readYaml<Audit>("engine-audit.yaml");
  const actions = engineEntries("actions", placed, audit);
  const conditions = engineEntries("conditions", placed, audit);
  for (const [kind, entries] of Object.entries({ actions, conditions })) {
    const stale = Object.keys(audit[kind as keyof Audit]).filter(
      (n) =>
        !entries.some((e) => e.name === n && e.status === audit[kind as keyof Audit][n].status),
    );
    if (stale.length) throw new Error(`engine-audit.yaml ${kind} out of date: ${stale.join(", ")}`);
  }
  const fromAudit = (kind: "mechanics" | "screens"): EngineEntry[] =>
    Object.entries(audit[kind]).map(([name, a]) => ({ name, ...a, uses: 0, maps: [] }));

  const eventsOf = (test: (e: GameEvent) => boolean) =>
    maps.flatMap((m, i) =>
      m.events.flatMap((e, j) =>
        test(e)
          ? [{ map: m.slug, name: e.name, at: e.box, status: results[i].events[j].status }]
          : [],
      ),
    );
  return {
    upstreamCommit: readFileSync(join(ROOT, "scripts/upstream.commit"), "utf8").trim(),
    outOfScope: DEVELOPER_MAPS,
    stages,
    maps: results,
    shared,
    actions,
    conditions,
    mechanics: fromAudit("mechanics"),
    screens: fromAudit("screens"),
    trainers: listTrainers(maps),
    variables: listVariables(placed),
    signs: eventsOf((e) => e.conditions.some((c) => nameOf(c) === "char_facing_tile")).map(
      ({ status, ...sign }) => ({ ...sign, data: status }),
    ),
    cutscenes: eventsOf(isCutscene),
    dialog: compareDialog(placed),
    catalog: { ...buildCatalog(placed) },
  };
}

function printMap(slug: string): void {
  const maps = reachableMaps();
  const map = maps.find((m) => m.slug === slug);
  if (!map) throw new Error(`${slug} is not a campaign map`);
  const r = compareMap(map, readOurMap(slug), landingTiles(maps).get(slug) ?? []);
  console.log(`${slug} ${r.size}: ${r.status}, ${r.tileDiffs} tiles differ`);
  for (const note of r.notes) console.log(`note: ${note}`);
  for (const d of r.doors.filter((d) => d.status !== "matches")) {
    console.log(`door ${d.at.join(",")} to ${d.to} ${d.tile}: ${d.status} ${d.note ?? ""}`);
  }
  for (const e of r.events.filter((e) => e.status !== "matches")) {
    console.log(`event "${e.name}" at ${e.box.join(",")}: ${e.status}`);
    for (const line of e.diff) console.log(`    ${line}`);
  }
  for (const name of r.extraEvents) console.log(`event "${name}": only ours`);
  for (const name of r.walk.unreachable) console.log(`cannot reach: ${name}`);
  console.log("walkable here only: X, upstream only: -, trap: T");
  const mark = new Map([
    ...r.walk.lost.map((t): [string, string] => [t, "-"]),
    ...r.walk.extra.map((t): [string, string] => [t, "X"]),
    ...r.walk.traps.map((t): [string, string] => [t, "T"]),
  ]);
  for (let y = 0; y < map.tiled.height; y++) {
    const row = Array.from({ length: map.tiled.width }, (_, x) => mark.get(`${x},${y}`) ?? ".");
    console.log(`${String(y).padStart(3)} ${row.join("")}`);
  }
}

/** JSON that stays small and still gives readable diffs. */
function oneRecordPerLine(data: object): string {
  const block = (value: unknown): string =>
    Array.isArray(value) && value.length
      ? `[\n${value.map((v) => JSON.stringify(v)).join(",\n")}\n]`
      : JSON.stringify(value);
  const fields = Object.entries(data).map(([key, value]) => {
    if (key !== "catalog") return `${JSON.stringify(key)}: ${block(value)}`;
    const parts = Object.entries(value as object).map(
      ([k, v]) => `${JSON.stringify(k)}: ${block(v)}`,
    );
    return `"catalog": {\n${parts.join(",\n")}\n}`;
  });
  return `{\n${fields.join(",\n")}\n}\n`;
}

function main(): void {
  const slug = process.argv[2];
  if (slug) return printMap(slug);
  const inventory = takeStock();
  // The walk lists are long and printMap shows them, so the file keeps counts.
  const maps = inventory.maps.map(({ walk, events, ...m }) => ({
    ...m,
    walk: {
      status: walk.status,
      extra: walk.extra.length,
      lost: walk.lost.length,
      traps: walk.traps.length,
      unreachable: walk.unreachable,
    },
    events: events.map((e) => ({ name: e.name, box: e.box, status: e.status })),
  }));
  const shared = inventory.shared.map((s) => ({
    ...s,
    events: s.events.map((e) => ({ name: e.name, status: e.status })),
  }));
  writeFileSync(join(BOARD, "inventory.json"), oneRecordPerLine({ ...inventory, maps, shared }));
  writeFileSync(join(BOARD, "INVENTORY.md"), renderInventory(inventory));
}

if (process.argv[1]?.endsWith("inventory.ts")) main();
