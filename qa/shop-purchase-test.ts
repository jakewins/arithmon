/**
 * The shops with real keys: buy, cancel, too little money, a stock that runs out, sell, and a
 * monster for a full party. The facts are from baseline/ui/shop and baseline/ui/monster-shop.
 */
import type { Page } from "@playwright/test";
import {
  getState,
  launchGame,
  screenshot,
  setupGame,
  walkTo,
  type Direction,
  type SetupGameOptions,
} from "./harness";

interface ShopState {
  scene: string;
  session: { money: number; inventory: { slug: string; count: number }[] };
  shop?: { screen: string; offers: { slug: string }[]; selected?: unknown; number?: number };
}

const state = async (page: Page) => (await getState(page)) as unknown as ShopState;

function assertEqual(actual: unknown, expected: unknown, what: string): void {
  const [a, e] = [JSON.stringify(actual), JSON.stringify(expected)];
  if (a !== e) throw new Error(`${what}: expected ${e}, got ${a}`);
  console.log(`ok ${what}`);
}

/** Long enough apart that each screen had time to open. */
async function press(page: Page, ...keys: string[]): Promise<void> {
  for (const key of keys) {
    await page.keyboard.press(key, { delay: 30 });
    await page.waitForTimeout(350);
  }
}

interface Counter extends SetupGameOptions {
  map: string;
  tileX: number;
  tileY: number;
}

async function enterShop(page: Page, facing: Direction, options: Counter): Promise<void> {
  await setupGame(page, { variables: { visitcottonmart: "yes" }, items: [], ...options });
  await page.waitForTimeout(700);
  await walkTo(page, options.tileX, options.tileY, facing);
  for (let i = 0; i < 20 && (await state(page)).scene !== "ShopScene"; i++) {
    await press(page, "Space");
  }
  assertEqual((await state(page)).scene, "ShopScene", `shop on ${options.map}`);
  await page.waitForTimeout(400);
}

async function leaveShop(page: Page): Promise<void> {
  for (let i = 0; i < 4 && (await state(page)).scene === "ShopScene"; i++) {
    await press(page, "Escape");
  }
  assertEqual((await state(page)).scene, "OverworldScene", "out of the shop");
}

async function owned(page: Page): Promise<string> {
  const { money, inventory } = (await state(page)).session;
  return [`$${money}`, ...inventory.map(({ slug, count }) => `${slug} x${count}`)].join(", ");
}

async function buyPotions(page: Page): Promise<void> {
  const counter = { map: "spyder_cotton_scoop", tileX: 3, tileY: 6 };
  await enterShop(page, "left", { ...counter, money: 70 });
  assertEqual((await state(page)).shop?.screen, "choice", "it asks: buy or sell");
  // The Arithball is above the Potion.
  await press(page, "Space", "ArrowDown", "Space", "ArrowRight", "ArrowRight", "ArrowRight");
  await screenshot(page, "shop-number");
  assertEqual((await state(page)).shop?.number, 3, "no more than the money is enough for");
  await press(page, "Escape");
  assertEqual(await owned(page), "$70", "cancel buys nothing");
  await press(page, "Space", "ArrowRight", "Space");
  assertEqual(await owned(page), "$30, potion x2", "two potions");
  await press(page, "ArrowDown", "Space");
  await screenshot(page, "shop-too-expensive");
  await press(page, "Space");
  assertEqual(await owned(page), "$30, potion x2", "too little money for a Revive");
  await leaveShop(page);
}

async function buyLastTm(page: Page): Promise<void> {
  const counter = { map: "spyder_cotton_scoop", tileX: 3, tileY: 4 };
  await enterShop(page, "left", { ...counter, money: 5000 });
  await press(page, "Space", "ArrowDown", "ArrowDown", "ArrowDown", "Space", "ArrowRight");
  assertEqual((await state(page)).shop?.number, 1, "the shop has one Avalanche");
  await press(page, "Space");
  assertEqual((await state(page)).shop?.offers.length, 4, "sold out");
  // The potions from before are above it in the list.
  await press(page, "Escape", "ArrowDown", "Space", "ArrowDown", "Space", "Space");
  assertEqual(await owned(page), "$3400, potion x2", "sold it for less");
  await press(page, "Escape", "ArrowUp", "Space");
  assertEqual((await state(page)).shop?.offers.length, 5, "the shop has it again");
  await leaveShop(page);
}

async function buyMonster(page: Page): Promise<void> {
  const party = Array.from({ length: 6 }, () => ({ slug: "rockitten", level: 5 }));
  const counter = { map: "spyder_flower_petshop", tileX: 7, tileY: 6 };
  await enterShop(page, "up", { ...counter, money: 600, monsters: party });
  await screenshot(page, "shop-monsters");
  await press(page, "Space", "Space");
  assertEqual(await owned(page), "$100, potion x2", "one monster for 500");
  await leaveShop(page);
}

async function main(): Promise<void> {
  const { page, close } = await launchGame();
  try {
    await buyPotions(page);
    await buyLastTm(page);
    await buyMonster(page);
    console.log("PASS: shops");
  } finally {
    await close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
