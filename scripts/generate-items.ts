/**
 * Writes src/game/data/items.json and catching.json from upstream, and copies the item pictures.
 *
 *   npx tsx scripts/generate-items.ts
 *
 * Takes each item that board/campaign/inventory.json lists.
 */
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { parse } from "yaml";
import type { CatchData, TuxeballDef } from "../src/game/combat/capture";
import { isElementSlug } from "../src/game/data/elements";
import type { ItemCondition, ItemDef, ItemEffect, ItemUse } from "../src/game/item/item";
import { readMessages } from "./campaign/ours";
import { MOD, ROOT, readDb } from "./campaign/upstream";

interface Rule {
  type: string;
  parameters?: string[];
  operator?: "is" | "not";
}
interface ItemRecord {
  slug: string;
  sort: ItemDef["sort"];
  category: ItemDef["category"];
  sprite: string;
  cost?: number;
  usable_in: string[];
  effects: Rule[];
  conditions?: Rule[];
  use_success: string;
  behaviors: Partial<Record<"consumable" | "visible" | "throwable" | "resellable", boolean>>;
}
interface BallRecord {
  specific_capdev_modifier?: number;
  specific_variables_modifiers?: { key: string; value: string }[];
  fallback_variables_bonus?: number;
  fallback_variables_malus?: number;
  capdev_effects?: { target_attribute: string; operation: string; value: number }[];
}

const TEXTS = readMessages(join(MOD, "l18n/en_US/LC_MESSAGES/base.po"));
const DATA = join(ROOT, "src/game/data");
const PICTURES = join(ROOT, "public/assets/items");

function ruleText(rule: Rule): string {
  return [...(rule.operator === "not" ? ["not"] : []), rule.type, ...(rule.parameters ?? [])].join(
    " ",
  );
}

function toItemEffect(rule: Rule, doneText: string): ItemEffect {
  const text = ruleText(rule);
  const [amount, unit] = rule.parameters ?? [];
  if (rule.type === "heal" && (unit === "fixed" || unit === "percentage")) {
    return { type: "heal", amount: Number(amount), unit };
  }
  if (text === "restore" || text === "capture" || text === "fishing" || text === "evolve")
    return { type: text };
  if (text === "remove_entity") return { type: text, doneText };
  if (rule.type === "learn_tm") return { type: "teach", technique: amount };
  if (rule.type === "gain_xp") return { type: "gain_xp", amount: Number(amount) };
  if (rule.type === "switch_type" && isElementSlug(amount)) {
    return { type: "switch_type", element: amount };
  }
  // Other stats have other names in our data.
  if (amount === "melee" || amount === "ranged") {
    if (rule.type === "change_stat") return { type: "raise", stat: amount, ratio: Number(unit) };
    if (rule.type === "buff") return { type: "boost", stat: amount, ratio: Number(unit) };
  }
  throw new Error(`effect not supported: ${text}`);
}

function toItemCondition(rule: Rule): ItemCondition {
  const text = ruleText(rule);
  const [operator, ratio] = rule.parameters ?? [];
  if (rule.type === "current_hp" && (operator === "<" || operator === ">" || operator === "==")) {
    return { type: "hp", operator, ratio: Number(ratio) };
  }
  if (text === "status faint") return { type: "fainted" };
  if (text === "has_status") return { type: "has_status" };
  if (text === "wild_monster") return { type: "wild" };
  if (text === "base species !threat") return { type: "not_threat" };
  if (rule.type === "facing_sprite") return { type: "facing_sprite", sprite: operator };
  if (text.startsWith("base tags ")) return { type: "tags", any: ratio.split(":") };
  if (text.startsWith("base types ")) return { type: "element", element: ratio };
  if (text.startsWith("not base types ")) return { type: "not_element", element: ratio };
  if (text.startsWith("not has_tech ")) return { type: "not_known", technique: operator };
  if (text === "can_evolve") return { type: "can_evolve" };
  if (rule.type === "has_path") return { type: "has_path", item: operator };
  if (text === "facing_tile surfable") return { type: "facing_water" };
  throw new Error(`condition not supported: ${text}`);
}

function toItemUse(state: string): ItemUse {
  if (state === "MainCombatMenuState") return "combat";
  if (state === "WorldState") return "overworld";
  throw new Error(`unknown state: ${state}`);
}

function textOf(key: string): string {
  const text = TEXTS.get(key);
  // tm_acid has no description. Upstream then shows the key itself.
  if (text === undefined) console.warn(`no text for ${key}`);
  return (text ?? "").replace(/\\n/g, "\n").replace(/\\"/g, '"');
}

function toItemDef(record: ItemRecord): ItemDef {
  const effects = record.effects.map((rule) => toItemEffect(rule, record.use_success));
  const conditions = (record.conditions ?? []).map(toItemCondition);
  // The defaults are those of ItemBehaviors in tuxemon/db.py.
  const {
    consumable = true,
    visible = true,
    throwable = false,
    resellable = false,
  } = record.behaviors;
  return {
    slug: record.slug,
    name: textOf(record.slug),
    description: textOf(`${record.slug}_description`),
    sort: record.sort,
    category: record.category,
    sprite: `items/${basename(record.sprite)}`,
    // Items for no place have one empty entry.
    usableIn: record.usable_in.filter((state) => state !== "").map(toItemUse),
    effects,
    conditions,
    buyPrice: record.cost ?? 0,
    consumable,
    visible,
    throwable,
    resellable,
  };
}

function toTuxeballDef(slug: string, record: BallRecord | undefined): TuxeballDef {
  if (!record) throw new Error(`${slug}: not in capture_devices.yaml`);
  const {
    specific_capdev_modifier: modifier = 1,
    specific_variables_modifiers: variables = [],
    fallback_variables_bonus: bonus,
    fallback_variables_malus: malus,
    capdev_effects: effects = [],
    ...rest
  } = record;
  const [variable] = variables;
  const [effect] = effects;
  const isKnown =
    Object.keys(rest).length === 0 &&
    variables.length <= 1 &&
    effects.length <= 1 &&
    (!variable || (variable.key === "daytime" && bonus !== undefined && malus !== undefined)) &&
    (!effect || (effect.target_attribute === "level" && effect.operation === "increment"));
  if (!isKnown) throw new Error(`${slug}: rules not supported: ${JSON.stringify(record)}`);
  return {
    modifier,
    ...(variable
      ? { daytime: { is: variable.value === "true", bonus: bonus!, malus: malus! } }
      : {}),
    ...(effect ? { levelsGained: effect.value } : {}),
  };
}

function writeJson(file: string, data: unknown): void {
  writeFileSync(join(DATA, file), JSON.stringify(data, null, 2) + "\n");
}

const { catalog } = JSON.parse(
  readFileSync(join(ROOT, "board/campaign/inventory.json"), "utf8"),
) as { catalog: { items: { slug: string }[] } };

const itemRecords = readDb<ItemRecord>("item");
const slugs = catalog.items.map((e) => e.slug).sort();
const items = slugs.map((slug) => {
  const record = itemRecords.get(slug);
  if (!record) throw new Error(`${slug}: not in upstream's db/item`);
  return record;
});
rmSync(PICTURES, { recursive: true, force: true });
mkdirSync(PICTURES, { recursive: true });
for (const item of items) {
  copyFileSync(join(MOD, item.sprite), join(PICTURES, basename(item.sprite)));
}
writeJson("items.json", Object.fromEntries(items.map((i) => [i.slug, toItemDef(i)])));

const readConfig = (file: string) => parse(readFileSync(join(MOD, "..", file), "utf8"));
const shakes = readConfig("config_capture.yaml") as Record<string, number>;
const balls = (readConfig("capture_devices.yaml") as { items: Record<string, BallRecord> }).items;
const catching: CatchData = {
  totalShakes: shakes.total_shakes,
  shakeConstant: shakes.shake_constant,
  shakeDenominator: shakes.shake_denominator,
  shakeDivisor: shakes.shake_divisor,
  maxCatchRate: (readConfig("config_monster.yaml") as { catch_rate_range: number[] })
    .catch_rate_range[1],
  balls: Object.fromEntries(
    items
      .filter((i) => i.category === "capture")
      .map((i) => [i.slug, toTuxeballDef(i.slug, balls[i.slug])]),
  ),
};
writeJson("catching.json", catching);
console.log(`${items.length} items`);
