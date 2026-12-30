/**
 * Converts maps of upstream's campaign to the files that the game loads.
 *
 *   npx tsx scripts/import-maps.ts spyder_route3 spyder_route4
 *   npx tsx scripts/import-maps.ts --again     all maps that it converted before
 *
 * Writes public/assets/maps/<map>.json and public/assets/events/<map>.yaml. Do not edit those: the
 * next run would undo it. An event that must wait for something the game lacks goes into
 * scripts/campaign/left-out-events.yaml, a hole in upstream's walls into closed-tiles.yaml. Then run scripts/list-maps.ts.
 */
import { copyFileSync, existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { format, resolveConfig } from "prettier";
import { parse, stringify } from "yaml";
import { closedBoxes } from "./campaign/closedTiles";
import { convertEvents, convertMap, type LeftOut } from "./campaign/convert";
import { MOD, ROOT } from "./campaign/upstream";

const MAPS = join(ROOT, "public/assets/maps");
const EVENTS = join(ROOT, "public/assets/events");
const LEFT_OUT = join(ROOT, "scripts/campaign/left-out-events.yaml");
const HEADER = "# Written by scripts/import-maps.ts. Do not edit.\n";

const leftOut = (parse(readFileSync(LEFT_OUT, "utf8")) ?? {}) as Record<string, LeftOut>;

const converted = () =>
  readdirSync(EVENTS)
    .filter((file) => readFileSync(join(EVENTS, file), "utf8").startsWith(HEADER))
    .map((file) => file.replace(/\.yaml$/, ""));

async function importMap(slug: string): Promise<void> {
  const tmx = join(MOD, "maps", `${slug}.tmx`);
  if (!existsSync(tmx)) throw new Error("upstream has no such map");
  const own = join(MOD, "maps", `${slug}.yaml`);
  const { map, images } = convertMap(tmx, own, closedBoxes(slug));
  const events = convertEvents(tmx, own, leftOut[slug] ?? {});

  for (const image of images) {
    const target = join(MAPS, basename(image));
    if (!existsSync(target)) console.log(`${slug}: new tileset image ${basename(image)}`);
    copyFileSync(image, target);
  }
  writeFileSync(join(MAPS, `${slug}.json`), `${JSON.stringify(map)}\n`);
  const path = join(EVENTS, `${slug}.yaml`);
  const text = HEADER + stringify({ events }, { lineWidth: 0, aliasDuplicateObjects: false });
  writeFileSync(path, await format(text, { ...(await resolveConfig(path)), filepath: path }));
}

async function main(args: string[]): Promise<void> {
  const slugs = args.includes("--again") ? converted() : args;
  if (slugs.length === 0) throw new Error("name the maps to convert, or use --again");
  for (const slug of slugs) {
    await importMap(slug).catch((error: Error) => {
      throw new Error(`${slug}: ${error.message}`, { cause: error });
    });
  }
  console.log(`${slugs.length} maps converted. Now run scripts/list-maps.ts.`);
}

void main(process.argv.slice(2));
