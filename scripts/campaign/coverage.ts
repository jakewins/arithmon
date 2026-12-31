/**
 * Checks that everything which does not match upstream belongs to a story, and
 * writes SEQUENCE.md and WALKTHROUGH.md in board/campaign from the stories.
 *
 *   npx tsx scripts/campaign/coverage.ts
 *
 * A campaign story has these lines in its STORY.md:
 *   Covers: map:spyder_route1, action:play_music, monsters:*
 *   Depends on: STORY-0235, STORY-0236      (or "none")
 *   Touches: src/game/data/maps.ts          (shared code files, or "none")
 *
 * Every map with signs also needs a story that says to run qa/interactables.ts, as only a player who presses
 * the button knows if a sign works. That is the story of the map, or one that covers "signs:<map>".
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { takeStock, type Inventory } from "./inventory";
import { ROOT } from "./upstream";

const LANES = ["planning", "next", "implementing", "reviewing", "done"];
const FIRST_CAMPAIGN_STORY = 235;
const FIRST_OTHER_TEAM_STORY = 400;
/** Engine fixes the coordinator hands out as 0400-0499, with what they have to cover. */
const ENGINE_FIXES: Story[] = [
  {
    id: "STORY-0400",
    slug: "tile-locked-movement",
    covers: ["mechanic:walkability", "mechanic:collision-lines", "mechanic:tile-steps"],
    dependsOn: [],
    touches: [
      "src/game/scenes/OverworldScene.ts",
      "src/game/data/blockedTiles.ts",
      "src/game/world/collision.ts",
      "src/game/debug.ts",
      "src/game/moveProbe.ts",
    ],
    isDone: true,
  },
];

interface Story {
  id: string;
  slug: string;
  covers: string[];
  dependsOn: string[];
  touches: string[];
  isDone: boolean;
}

/** Reads the stories with a "Covers" line, up to but without number `end`. */
function readStories(start: number, end: number): Story[] {
  const out: Story[] = [];
  for (const lane of LANES) {
    const dir = join(ROOT, "board", lane);
    if (!existsSync(dir)) continue;
    for (const name of readdirSync(dir)) {
      const [, id, number, slug] = name.match(/^(STORY-(\d+))-(.+)$/) ?? [];
      if (!id || +number < start || +number >= end) continue;
      const text = readFileSync(join(dir, name, "STORY.md"), "utf8");
      const field = (label: string) =>
        (text.match(new RegExp(`^${label}: (.*)$`, "m"))?.[1] ?? "")
          .split(",")
          .map((v) => v.trim())
          .filter((v) => v && v !== "none");
      if (!/^Covers: /m.test(text)) continue;
      const covers = field("Covers").map((c) => c.replace(/ \(.*$/, ""));
      const maps = covers.filter((c) => c.startsWith("map:"));
      if (text.includes("qa/interactables.ts")) {
        covers.push(...maps.map((c) => c.replace("map:", "signs:")));
      }
      out.push({
        id,
        slug,
        covers,
        dependsOn: field("Depends on"),
        touches: field("Touches"),
        isDone: lane === "done",
      });
    }
  }
  return out.sort((a, b) => a.id.localeCompare(b.id));
}

/** Things a story has to name, as "kind:name". Characters and trainers go with their map. */
function needs(inv: Inventory): string[] {
  const open = (kind: string, items: { status: string; name: string }[]) =>
    items.filter((i) => i.status !== "matches").map((i) => `${kind}:${i.name}`);
  return [
    // A map is not done until someone has played it, even when its data matches.
    ...inv.maps.map((m) => `map:${m.slug}`),
    ...new Set(inv.signs.map((s) => `signs:${s.map}`)),
    ...inv.shared.map((s) => `shared:${s.file}`),
    ...open("action", inv.actions),
    ...open("condition", inv.conditions),
    ...open("mechanic", inv.mechanics),
    // Texts can overlap on a screen that has everything upstream's has.
    ...inv.screens.map((s) => `screen:${s.name}`),
    ...Object.entries(inv.catalog).flatMap(([kind, entries]) =>
      open(
        kind,
        entries.map((e) => ({ status: e.status, name: e.slug })),
      ),
    ),
  ];
}

const SHARED_PLACES: Record<string, string> = {
  "new game": "shared:maps/start_tuxemon.yaml",
  "every map": "shared:maps/spyder.yaml",
  clinics: "shared:maps/spyder_cathedral.yaml",
};

/** A chain of events runs through every map that sets or reads its variable. */
function brokenChains(inv: Inventory, covered: Set<string>): string[] {
  return inv.variables.flatMap((v) =>
    [...new Set([...v.setOn, ...v.readOn])]
      .map((place) => SHARED_PLACES[place] ?? `map:${place}`)
      .filter((place) => !covered.has(place))
      .map((place) => `variable ${v.name} needs ${place}`),
  );
}

/** Puts each story in the first group that comes after its dependencies and shares no file with it. */
export function parallelGroups(stories: Story[]): Map<string, number> {
  const group = new Map<string, number>();
  for (const s of stories) {
    let g = Math.max(0, ...s.dependsOn.map((d) => (group.get(d) ?? 0) + 1));
    const clash = () =>
      stories.some((o) => group.get(o.id) === g && o.touches.some((f) => s.touches.includes(f)));
    while (clash()) g++;
    group.set(s.id, g);
  }
  return group;
}

function renderSequence(stories: Story[]): string {
  const group = parallelGroups(stories);
  const shortFile = (f: string) => `\`${f.replace("src/game/", "")}\``;
  const ids = (list: string[]) => list.map((i) => i.replace("STORY-", "")).join(", ");
  const rows = stories.map((s) =>
    [
      s.id.replace("STORY-", ""),
      s.slug,
      ids(s.dependsOn) || "none",
      `${group.get(s.id)! + 1}`,
      s.touches.map(shortFile).join(", ") || "only its own data files",
    ].join(" | "),
  );
  const needsMovement = new Set(["STORY-0400"]);
  for (const s of stories)
    if (s.dependsOn.some((d) => needsMovement.has(d))) needsMovement.add(s.id);
  const free = stories.filter((s) => !needsMovement.has(s.id));
  const startNow = free.filter((s) => !s.dependsOn.length);
  const last = Math.max(...group.values());
  const groups = Array.from({ length: last + 1 }, (_, g) => {
    const members = stories.filter((s) => group.get(s.id) === g).map((s) => s.id);
    return `${g + 1}. ${ids(members)}`;
  });
  return `# Sequence

Generated by \`npx tsx scripts/campaign/coverage.ts\` from the STORY.md files. Do not edit.
Story numbers follow the order a player meets things, with engine work pulled ahead of the first map that needs it.
WALKTHROUGH.md has the order of the maps and what opens each one.

## Stories that do not wait for STORY-0400

STORY-0400 (tile-locked-movement) fixes walking for the whole game, and every map story depends on it.
These stories do not, directly or through another story: ${ids(free.map((s) => s.id))}.

Of these, ${ids(startNow.map((s) => s.id))} depend on nothing at all. See the file column for those that would clash.

## Stories

File paths are below \`src/game/\` unless they start with another folder. Every map story also edits its own files
in \`public/assets/events\` and \`public/assets/maps\`.

| Story | Slug | Depends on | Group | Shared code files |
| --- | --- | --- | --- | --- |
${rows.map((r) => `| ${r} |`).join("\n")}

## Groups that can run side by side

Stories in one group do not depend on each other and name no shared file in common. Start a story as soon as what it
depends on has landed. The groups only show what is safe, so nobody has to wait for a whole group.

${groups.join("\n")}
`;
}

function renderWalkthrough(inv: Inventory, stories: Story[]): string {
  const stages = inv.stages.map((s, i) => {
    const mapStories = stories.filter((story) =>
      s.maps.some((m) => story.covers.includes(`map:${m}`)),
    );
    const bullets = (lines: string[]) => lines.map((l) => `- ${l}`).join("\n");
    return [
      `## ${i + 1}. ${s.stage}`,
      s.maps.length ? `Maps: ${s.maps.map((m) => m.replace("spyder_", "")).join(", ")}` : "",
      mapStories.length ? `Stories: ${mapStories.map((story) => story.id).join(", ")}` : "",
      bullets(s.story),
      s.gates.length ? `What opens the way:\n\n${bullets(s.gates)}` : "",
    ]
      .filter(Boolean)
      .join("\n\n");
  });
  return `# Walkthrough

Generated by \`npx tsx scripts/campaign/coverage.ts\` from walkthrough.yaml and the stories. Do not edit.
The spyder campaign in the order a player meets it. A gate names the variable, item or battle that opens the next step.

${stages.join("\n\n")}
`;
}

function main(): void {
  const inv = takeStock();
  const stories = [...ENGINE_FIXES, ...readStories(FIRST_CAMPAIGN_STORY, FIRST_OTHER_TEAM_STORY)];
  const others = readStories(FIRST_OTHER_TEAM_STORY, Infinity);
  const covered = new Set([...stories, ...others].flatMap((s) => s.covers));
  const wanted = needs(inv);
  const has = (need: string) => covered.has(need) || covered.has(`${need.split(":")[0]}:*`);
  const all = new Set(wanted);
  const seen = new Set<string>();
  const problems = [
    ...wanted.filter((n) => !has(n)).map((n) => `no story covers ${n}`),
    ...brokenChains(inv, covered),
    // What a finished story covers matches upstream, as it should.
    ...stories
      .filter((s) => !s.isDone)
      .flatMap((s) =>
        s.covers
          .filter((c) => !c.endsWith(":*") && !c.startsWith("signs:") && !all.has(c))
          .map((c) => `${s.id} covers ${c}, which matches upstream or does not exist`),
      ),
    ...stories.flatMap((s) => {
      seen.add(s.id);
      return s.dependsOn
        .filter((d) => !seen.has(d))
        .map((d) => `${s.id} depends on ${d}, which is not before it`);
    }),
  ];
  writeFileSync(join(ROOT, "board/campaign/SEQUENCE.md"), renderSequence(stories));
  writeFileSync(join(ROOT, "board/campaign/WALKTHROUGH.md"), renderWalkthrough(inv, stories));
  for (const p of problems) console.log(p);
  console.log(
    `${stories.length} stories, ${wanted.length} things to cover, ${problems.length} problems`,
  );
  process.exitCode = problems.length ? 1 : 0;
}

main();
