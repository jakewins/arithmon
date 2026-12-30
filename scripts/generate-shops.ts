/**
 * Writes src/game/data/shops.json from upstream's db/economy.
 *
 *   npx tsx scripts/generate-shops.ts
 *
 * Takes each shop that board/campaign/inventory.json lists.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { ShopDef, ShopItem, ShopMonster } from "../src/game/data/shops";
import { ROOT, readDb } from "./campaign/upstream";

interface WareRecord {
  slug: string;
  price: number;
  cost: number;
  inventory?: number;
  variables?: { key: string; value: string }[];
}
interface EconomyRecord {
  slug: string;
  resale_multiplier: number;
  items: WareRecord[];
  monsters: (WareRecord & { level: number })[];
}

/** The hours in which the shop has it. No other variable is used. */
function hoursOf({ slug, variables = [] }: WareRecord): { daytime?: boolean } {
  if (variables.length === 0) return {};
  const [{ key, value }] = variables;
  if (variables.length > 1 || key !== "daytime") throw new Error(`${slug}: unknown variable`);
  return { daytime: value === "true" };
}

function toItem(record: WareRecord): ShopItem {
  const { slug, price, cost, inventory = -1 } = record;
  return { slug, price, cost, ...(inventory < 0 ? {} : { stock: inventory }), ...hoursOf(record) };
}

function toMonster(record: EconomyRecord["monsters"][number]): ShopMonster {
  const { slug, price, level, inventory = 1 } = record;
  return { slug, price, level, stock: inventory, ...hoursOf(record) };
}

const { catalog } = JSON.parse(
  readFileSync(join(ROOT, "board/campaign/inventory.json"), "utf8"),
) as { catalog: { shops: { slug: string }[] } };

const economies = readDb<EconomyRecord>("economy");
const shops: Record<string, ShopDef> = {};
for (const { slug } of catalog.shops) {
  const record = economies.get(slug);
  if (!record) throw new Error(`${slug}: not in upstream's db/economy`);
  shops[slug] = {
    slug,
    sellMultiplier: record.resale_multiplier,
    items: record.items.map(toItem),
    monsters: record.monsters.map(toMonster),
  };
}
writeFileSync(join(ROOT, "src/game/data/shops.json"), JSON.stringify(shops, null, 2) + "\n");
console.log(`${Object.keys(shops).length} shops`);
