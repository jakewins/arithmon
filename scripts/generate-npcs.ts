/**
 * Writes src/game/data/npcs.json from upstream's db/npc and copies the pictures it names.
 *
 *   npx tsx scripts/generate-npcs.ts
 *
 * Takes each character that board/campaign/inventory.json lists.
 */
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { NpcDef, NpcSpeech } from "../src/game/data/npcs";
import { MOD, ROOT, readDb } from "./campaign/upstream";

interface NpcRecord {
  slug: string;
  speech: { profile: Record<string, Record<string, string | string[] | null> | null> };
  template: { sprite_name: string; combat_sheet: string; is_static_prop?: boolean };
}

const SPRITES = join(ROOT, "public/assets/sprites");
const TRAINERS = join(SPRITES, "trainers");
const TARGET = join(ROOT, "src/game/data/npcs.json");

function toSpeech(record: NpcRecord): NpcSpeech {
  const { default: lines, ...places } = record.speech.profile;
  if (Object.keys(places).length) throw new Error(`${record.slug}: lines per place not supported`);
  const speech: Record<string, string> = {};
  for (const [field, line] of Object.entries(lines ?? {})) {
    if (Array.isArray(line)) throw new Error(`${record.slug}: lists of lines not supported`);
    if (line) speech[field] = line;
  }
  return speech;
}

function toNpcDef(record: NpcRecord): NpcDef {
  const { sprite_name, combat_sheet, is_static_prop } = record.template;
  const speech = toSpeech(record);
  return {
    spritesheet: sprite_name,
    combatSheet: combat_sheet,
    ...(is_static_prop ? { staticProp: true } : {}),
    ...(Object.keys(speech).length ? { speech } : {}),
  };
}

const inventory = JSON.parse(
  readFileSync(join(ROOT, "board/campaign/inventory.json"), "utf8"),
) as { catalog: { npcs: { slug: string }[] } };
const records = readDb<NpcRecord>("npc");
mkdirSync(TRAINERS, { recursive: true });

const lines = inventory.catalog.npcs
  .map((n) => n.slug)
  .sort()
  .map((slug) => {
    const record = records.get(slug);
    if (!record) throw new Error(`${slug}: not in upstream's db/npc`);
    const def = toNpcDef(record);
    const folder = def.staticProp ? "sprites_obj" : "sprites";
    copyFileSync(
      join(MOD, folder, `${def.spritesheet}.png`),
      join(SPRITES, `${def.spritesheet}.png`),
    );
    const battle = `${def.combatSheet}.png`;
    copyFileSync(join(MOD, "gfx/sprites/player", battle), join(TRAINERS, battle));
    return `  ${JSON.stringify(slug)}: ${JSON.stringify(def)}`;
  });
writeFileSync(TARGET, `{\n${lines.join(",\n")}\n}\n`);
console.log(`${lines.length} characters`);
