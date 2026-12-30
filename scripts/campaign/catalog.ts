/** Compares monsters, techniques, items and other records the campaign uses. */
import { fishingTable } from "./fishing";
import { existsSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { MUSIC_FILES, SOUND_FILES } from "../../src/game/data/audio";
import { getEncounterTable } from "../../src/game/data/encounters";
import { ITEMS } from "../../src/game/data/items";
import { MONSTERS } from "../../src/game/data/monsters";
import { getNpc } from "../../src/game/data/npcs";
import { getShop, type ShopItem, type ShopMonster } from "../../src/game/data/shops";
import { STATUS_SLUGS } from "../../src/game/data/statuses";
import { TECHNIQUES } from "../../src/game/data/techniques";
import type { ItemCondition, ItemEffect } from "../../src/game/item/item";
import type { Status } from "./compare";
import { hasAsset, readMessages } from "./ours";
import { MOD, ROOT, argsOf, nameOf, readDb, type GameEvent } from "./upstream";

export interface Entry {
  slug: string;
  status: Status;
  /** Upstream file or folder, below mods/tuxemon. */
  source: string;
  /** First map in walkthrough order that uses it. */
  first: string;
  maps: string[];
  notes: string[];
}

interface Effect {
  type: string;
  parameters?: string[];
}
interface MonsterRecord {
  slug: string;
  types: string[];
  shape: string;
  catch_rate: number;
  txmn_id: number;
  height: number;
  weight: number;
  moveset?: { technique: string; level_learned: number; learning_method?: string }[];
  evolutions?: ({
    monster_slug: string;
    at_level?: number;
    item?: Record<string, number>;
  } & Record<string, unknown>)[];
}
interface TechniqueRecord {
  slug: string;
  types: string[];
  power: number;
  accuracy: number;
  range: string;
  effects?: Effect[];
}
interface ItemRecord {
  slug: string;
  sort: string;
  cost?: number;
  category: string;
  sprite: string;
  usable_in: string[];
  effects?: Effect[];
  conditions?: (Effect & { operator?: string })[];
  behaviors: Record<string, boolean | undefined>;
}
interface NpcRecord {
  slug: string;
  template?: { sprite_name?: string };
  speech?: { profile?: { default?: Record<string, string | null> } };
}
interface ShopRecord {
  slug: string;
  price: number;
  cost: number;
  inventory?: number;
  level?: number;
  variables?: { key: string; value: string }[];
}
interface EconomyRecord {
  slug: string;
  resale_multiplier: number;
  items: ShopRecord[];
  monsters: ShopRecord[];
}
interface EncounterRecord {
  slug: string;
  monsters: {
    monster: string;
    level_range: [number, number];
    encounter_rate: number;
    held_items?: { item_slug: string; probability: number }[];
    exp_req_mod: number;
    variables?: { key: string; value: string }[];
  }[];
}
interface FileRecord {
  slug: string;
  file: string;
}

/** Events with the map they are on, in walkthrough order. */
export type Placed = { map: string; event: GameEvent }[];

class Uses {
  private maps = new Map<string, string[]>();
  add(slug: string | undefined, map: string): void {
    if (!slug) return;
    const list = this.maps.get(slug) ?? [];
    if (!list.includes(map)) list.push(map);
    this.maps.set(slug, list);
  }
  entries(source: (slug: string) => string, judge: (slug: string) => [Status, string[]]): Entry[] {
    return [...this.maps].map(([slug, maps]) => {
      const [status, notes] = judge(slug);
      return { slug, status, source: source(slug), first: maps[0], maps, notes };
    });
  }
  slugs(): [string, string[]][] {
    return [...this.maps];
  }
}

const snake = (s: string) => s.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);
const ourTechniques = new Map(Object.values(TECHNIQUES).map((t) => [snake(t.slug), t]));

function verdict(notes: string[]): [Status, string[]] {
  return [notes.length ? "differs" : "matches", notes];
}

function differ(notes: string[], name: string, up: unknown, ours: unknown): void {
  if (String(up) !== String(ours)) notes.push(`${name}: upstream ${up}, ours ${ours ?? "none"}`);
}

/** An evolution's species, level, items and the names of its causes, to compare both sides. */
function causesText(
  species: string,
  causes: { level?: number },
  items: Record<string, number> = {},
): string {
  const names = Object.entries(causes).flatMap(([k, v]) => (v === undefined ? [] : [k]));
  const uses = Object.entries(items).map(([slug, weight]) => `${slug}:${weight}`);
  return [species, causes.level ?? "", ...names.sort(), ...uses].join("/");
}

function judgeMonster(up: MonsterRecord | undefined, slug: string): [Status, string[]] {
  const ours = MONSTERS[slug];
  if (!up) return ["unverified", ["not in upstream's monster folder"]];
  if (!ours) return ["missing", []];
  const notes: string[] = [];
  differ(notes, "types", up.types, ours.types);
  differ(notes, "shape", up.shape, ours.shape);
  differ(notes, "number", up.txmn_id, ours.txmnId);
  differ(notes, "height and weight", [up.height, up.weight], [ours.heightCm, ours.weightKg]);
  differ(
    notes,
    "catch rate and resistance",
    [up.catch_rate, up.lower_catch_resistance, up.upper_catch_resistance],
    [ours.catchRate, ...ours.catchResistance],
  );
  const moves = (up.moveset ?? [])
    .filter((m) => m.learning_method !== "fallback")
    .map((m) => `${m.technique}@${m.level_learned}`);
  const ourMoves = ours.moveset.map((m) => `${snake(m.slug)}@${m.learnedAt}`);
  const lacks = moves.filter((m) => !ourMoves.includes(m));
  const adds = ourMoves.filter((m) => !moves.includes(m));
  if (lacks.length) notes.push(`moves missing: ${lacks.join(" ")}`);
  if (adds.length) notes.push(`moves not upstream: ${adds.join(" ")}`);
  const evolve = (up.evolutions ?? []).map((e) => {
    const { monster_slug, at_level, item, tech, party_conditions, ...others } = e;
    const renamed = { level: at_level, items: item, technique: tech, party: party_conditions };
    return causesText(monster_slug, { ...others, ...renamed }, item);
  });
  const ourEvolve = ours.evolutions.map(({ species, ...causes }) =>
    causesText(species, causes, causes.items),
  );
  differ(
    notes,
    "evolutions",
    evolve.sort().join(" ") || "none",
    ourEvolve.sort().join(" ") || "none",
  );
  const sheet = `sprites/battle/${slug}-sheet.png`;
  if (!hasAsset(sheet)) notes.push("no battle sprite");
  else if (
    !readFileSync(join(ROOT, "public/assets", sheet)).equals(readFileSync(join(MOD, "gfx", sheet)))
  )
    notes.push("battle sprite is not upstream's");
  return verdict(notes);
}

function effectText(e: Effect): string {
  return [e.type, ...(e.parameters ?? [])].join(" ");
}

function judgeTechnique(up: TechniqueRecord | undefined, slug: string): [Status, string[]] {
  const ours = ourTechniques.get(slug);
  if (!up) return ["unverified", ["not in upstream's technique folder"]];
  if (!ours) return ["missing", []];
  const notes: string[] = [];
  differ(notes, "element", up.types.join(","), ours.element);
  differ(notes, "accuracy", up.accuracy, ours.accuracy);
  differ(notes, "range", up.range, ours.range);
  const damage = ours.effects.find((e) => e.kind === "damage");
  if (up.power || damage) differ(notes, "power", up.power, damage?.power ?? 0);
  const statuses = ours.effects.flatMap((e) =>
    e.kind === "applyStatus" ? [e.status === "poisoned" ? "poison" : e.status] : [],
  );
  for (const e of up.effects ?? []) {
    if (e.type === "damage" && damage) continue;
    if (e.type === "give" && statuses.includes((e.parameters?.[0] ?? "") as "burn")) continue;
    notes.push(`effect not ported: ${effectText(e)}`);
  }
  return verdict(notes);
}

function ourEffectText(e: ItemEffect): string {
  switch (e.type) {
    case "heal":
      return `heal ${e.amount} ${e.unit}`;
    case "unbuilt":
      return e.upstream;
    default:
      return e.type;
  }
}

function ourConditionText(c: ItemCondition): string {
  switch (c.type) {
    case "hp":
      return `current_hp ${c.operator} ${c.ratio}`;
    case "fainted":
      return "status faint";
    case "wild":
      return "wild_monster";
    case "not_threat":
      return "base species !threat";
    case "facing_sprite":
      return `facing_sprite ${c.sprite}`;
    case "facing_water":
      return "facing_tile surfable";
    case "unbuilt":
      return c.upstream;
    default:
      return c.type;
  }
}

function conditionText(c: Effect & { operator?: string }): string {
  const words = effectText(c).replace(/(\d+\.\d+)/, (n) => String(Number(n)));
  return c.operator === "not" ? `not ${words}` : words;
}

const STATES = { combat: "MainCombatMenuState", overworld: "WorldState" };

function judgeItem(
  up: ItemRecord | undefined,
  slug: string,
  texts: Map<string, string>,
): [Status, string[]] {
  const ours = ITEMS[slug];
  if (!up) return ["unverified", ["not in upstream's item folder"]];
  if (!ours) return ["missing", []];
  const notes: string[] = [];
  const { consumable = true, visible = true, throwable = false, resellable = false } = up.behaviors;
  const rows: [string, unknown, unknown][] = [
    ["name", texts.get(slug), ours.name],
    ["description", texts.get(`${slug}_description`) ?? "", ours.description],
    ["sort", up.sort, ours.sort],
    ["category", up.category, ours.category],
    ["picture", basename(up.sprite), basename(ours.sprite)],
    ["cost", up.cost ?? 0, ours.buyPrice],
    ["used in", up.usable_in.filter(Boolean), ours.usableIn.map((u) => STATES[u])],
    ["effect", (up.effects ?? []).map(conditionText), ours.effects.map(ourEffectText)],
    ["condition", (up.conditions ?? []).map(conditionText), ours.conditions.map(ourConditionText)],
    ["consumable", consumable, ours.consumable],
    ["visible", visible, ours.visible],
    ["throwable", throwable, ours.throwable],
    ["resellable", resellable, ours.resellable],
  ];
  for (const [name, theirs, mine] of rows) differ(notes, name, theirs, mine);
  if (!hasAsset(ours.sprite)) notes.push("its picture is missing");
  for (const e of ours.effects) {
    if (e.type === "unbuilt") notes.push(`effect not ported: ${e.upstream}`);
  }
  return verdict(notes);
}

function judgeNpc(up: NpcRecord | undefined, slug: string): [Status, string[]] {
  if (!up) return ["unverified", ["not in upstream's npc folder"]];
  const ours = getNpc(slug);
  if (!ours) return ["missing", ["not in our registry"]];
  const notes: string[] = [];
  const sprite = up.template?.sprite_name ?? "none";
  differ(notes, "sprite", sprite, ours.spritesheet);
  if (!hasAsset(`sprites/${ours.spritesheet}.png`)) notes.push("sprite file absent");
  const lines = Object.entries(up.speech?.profile?.default ?? {}).filter(([, v]) => v);
  for (const [field, line] of lines) {
    const own = ours.speech?.[field as keyof typeof ours.speech];
    if (own !== line) notes.push(`speech ${field} should be ${line}`);
  }
  return verdict(notes);
}

function judgeShop(up: EconomyRecord | undefined, slug: string): [Status, string[]] {
  const ours = getShop(slug);
  if (!up) return ["unverified", ["not in upstream's economy folder"]];
  if (!ours) return ["missing", []];
  const listed = (wares: string[]) => wares.sort().join(" ");
  const notes: string[] = [];
  const upItem = (i: ShopRecord) =>
    `${i.slug}@${i.price}/${i.cost} x${i.inventory ?? -1} ${i.variables?.[0].value ?? "any"}`;
  const ourItem = (i: ShopItem) =>
    `${i.slug}@${i.price}/${i.cost} x${i.stock ?? -1} ${i.daytime ?? "any"}`;
  differ(notes, "items", listed(up.items.map(upItem)), listed(ours.items.map(ourItem)));
  const upMonster = (m: ShopRecord) => `${m.slug}@${m.price} lv${m.level} x${m.inventory ?? 1}`;
  const ourMonster = (m: ShopMonster) => `${m.slug}@${m.price} lv${m.level} x${m.stock}`;
  const [upMonsters, ourMonsters] = [up.monsters.map(upMonster), ours.monsters.map(ourMonster)];
  differ(notes, "monsters", listed(upMonsters), listed(ourMonsters));
  differ(notes, "resale share", String(up.resale_multiplier), String(ours.sellMultiplier));
  return verdict(notes);
}

function judgeTable(up: EncounterRecord | undefined, slug: string): [Status, string[]] {
  const ours = getEncounterTable(slug);
  if (!up) return ["unverified", ["not in upstream's encounter folder"]];
  if (!ours) return ["missing", []];
  const wanted = up.monsters.map((m) => {
    const day = m.variables?.find((v) => v.key === "daytime")?.value;
    const held = m.held_items?.map((i) => i.item_slug).join("+");
    return `${m.monster} ${m.level_range.join("-")} x${m.encounter_rate} ${day ?? "any"} exp${m.exp_req_mod} ${held}`;
  });
  const own = ours.map(
    (m) =>
      `${m.slug} ${m.minLevel}-${m.maxLevel} x${m.weight} ${m.daytime ?? "any"} exp${m.expModifier} ${m.heldItems?.map((i) => i.slug).join("+") ?? ""}`,
  );
  const lacks = wanted.filter((w) => !own.includes(w)).length;
  const adds = own.filter((w) => !wanted.includes(w)).length;
  return verdict(lacks || adds ? [`${lacks} rows missing, ${adds} rows not upstream`] : []);
}

/** `billie_choice` and the like stand for a monster picked earlier. */
function monsterVariables(events: Placed): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const { event } of events) {
    for (const a of event.actions) {
      const [first, name] = argsOf(a);
      if (nameOf(a) === "choice_monster") out.set(name, first.split(":"));
      if (nameOf(a) === "set_variable" && first.startsWith("billie_choice:")) {
        const list = out.get("billie_choice") ?? [];
        out.set("billie_choice", [...new Set([...list, first.split(":")[1]])]);
      }
    }
  }
  return out;
}

export function buildCatalog(events: Placed) {
  const texts = readMessages(join(MOD, "l18n/en_US/LC_MESSAGES/base.po"));
  const db = {
    monster: readDb<MonsterRecord>("monster"),
    technique: readDb<TechniqueRecord>("technique"),
    item: readDb<ItemRecord>("item"),
    status: readDb<{ slug: string }>("status"),
    npc: readDb<NpcRecord>("npc"),
    economy: readDb<EconomyRecord>("economy"),
    encounter: readDb<EncounterRecord>("encounter"),
    music: readDb<FileRecord>("music"),
    sounds: readDb<FileRecord>("sounds"),
  };
  const uses = Object.fromEntries(Object.keys(db).map((k) => [k, new Uses()])) as Record<
    keyof typeof db,
    Uses
  >;
  const variables = monsterVariables(events);
  const addMonster = (slug: string, map: string) => {
    for (const s of variables.get(slug) ?? [slug]) uses.monster.add(s, map);
  };

  for (const { map, event } of events) {
    for (const a of event.actions) {
      const args = argsOf(a);
      switch (nameOf(a)) {
        case "add_monster":
        case "wild_encounter":
          addMonster(args[0], map);
          break;
        case "choice_monster":
          args[0].split(":").forEach((m) => addMonster(m, map));
          break;
        case "trading":
          args.slice(0, 2).forEach((m) => addMonster(m, map));
          break;
        case "add_item":
          if (args[0] !== "elianeoutput") uses.item.add(args[0], map);
          break;
        case "set_random_variable":
          args[1].split(":").forEach((i) => uses.item.add(i, map));
          break;
        case "add_tech":
          uses.technique.add(args[1], map);
          break;
        case "create_npc":
          uses.npc.add(args[0], map);
          break;
        case "set_economy":
          uses.economy.add(args[1], map);
          break;
        case "random_encounter":
          uses.encounter.add(args[0], map);
          break;
        case "play_music":
          uses.music.add(args[0], map);
          break;
        case "play_sound":
          uses.sounds.add(args[0], map);
          break;
      }
    }
    for (const c of event.conditions) {
      if (nameOf(c) === "has_item") uses.item.add(argsOf(c)[1], map);
    }
  }
  for (const [slug, maps] of uses.economy.slugs()) {
    db.economy.get(slug)?.items?.forEach((i) => uses.item.add(i.slug, maps[0]));
    db.economy.get(slug)?.monsters?.forEach((m) => addMonster(m.slug, maps[0]));
  }
  for (const [slug, maps] of uses.encounter.slugs()) {
    for (const m of db.encounter.get(slug)?.monsters ?? []) {
      addMonster(m.monster, maps[0]);
      m.held_items?.forEach((i) => uses.item.add(i.item_slug, maps[0]));
    }
  }
  for (const [slug, maps] of uses.item.slugs()) {
    for (const { slug: fish } of fishingTable(slug) ?? []) addMonster(fish, maps[0]);
  }
  // slugs() is a snapshot, so follow evolutions with a queue of our own.
  const queue = uses.monster.slugs().map(([slug, maps]) => ({ slug, map: maps[0] }));
  const met = new Set(queue.map((q) => q.slug));
  for (let q = queue.shift(); q; q = queue.shift()) {
    for (const e of db.monster.get(q.slug)?.evolutions ?? []) {
      Object.keys(e.item ?? {}).forEach((i) => uses.item.add(i, q!.map));
      if (!met.has(e.monster_slug)) {
        met.add(e.monster_slug);
        uses.monster.add(e.monster_slug, q.map);
        queue.push({ slug: e.monster_slug, map: q.map });
      }
    }
  }
  for (const [slug, maps] of uses.monster.slugs()) {
    for (const m of db.monster.get(slug)?.moveset ?? []) uses.technique.add(m.technique, maps[0]);
  }
  for (const [slug, maps] of uses.item.slugs()) {
    for (const e of db.item.get(slug)?.effects ?? []) {
      if (e.type === "learn_tm") uses.technique.add(e.parameters?.[0], maps[0]);
    }
  }
  for (const [slug, maps] of uses.technique.slugs()) {
    for (const e of db.technique.get(slug)?.effects ?? []) {
      if (e.type === "give") uses.status.add(e.parameters?.[0], maps[0]);
    }
  }

  const file = (folder: string) => (slug: string) => {
    const path = `db/${folder}/${slug}.yaml`;
    return existsSync(join(MOD, path)) ? path : `db/${folder}/`;
  };
  const sound = (folder: string, records: Map<string, FileRecord>) => (slug: string) =>
    `${folder}/${records.get(slug)?.file ?? "unknown"}`;
  const shipped =
    (records: Map<string, FileRecord>, files: Record<string, string | null>) =>
    (slug: string): [Status, string[]] => {
      if (!records.has(slug)) return ["unverified", ["upstream has no such record"]];
      return files[slug] ? ["matches", []] : ["missing", ["no file with a clear licence"]];
    };
  const haveStatus = (s: string) =>
    STATUS_SLUGS.some((o) => o === s || (o === "poisoned" && s === "poison"));
  return {
    monsters: uses.monster.entries(file("monster"), (s) => judgeMonster(db.monster.get(s), s)),
    techniques: uses.technique.entries(file("technique"), (s) =>
      judgeTechnique(db.technique.get(s), s),
    ),
    statuses: uses.status.entries(file("status"), (s) =>
      haveStatus(s) ? ["unverified", ["ours is written by hand"]] : ["missing", []],
    ),
    items: uses.item.entries(file("item"), (s) => judgeItem(db.item.get(s), s, texts)),
    npcs: uses.npc.entries(file("npc"), (s) => judgeNpc(db.npc.get(s), s)),
    shops: uses.economy.entries(file("economy"), (s) => judgeShop(db.economy.get(s), s)),
    encounters: uses.encounter.entries(file("encounter"), (s) =>
      judgeTable(db.encounter.get(s), s),
    ),
    music: uses.music.entries(sound("music", db.music), shipped(db.music, MUSIC_FILES)),
    sounds: uses.sounds.entries(sound("sounds", db.sounds), shipped(db.sounds, SOUND_FILES)),
  };
}
