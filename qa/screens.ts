/**
 * QA: opens a screen with the longest names and fullest lists that the game has, and fails if a text
 * overlaps another, goes over an edge, is partly hidden or leaves the screen.
 *
 *   npx tsx qa/screens.ts <screen> [...] | all        [--out dir]
 *
 * It takes a picture of each step, `<screen>-<step>.png`, and where upstream has one, `-upstream.png` with
 * both side by side. Look at them: the check reads only texts, not pictures over pictures.
 *
 * Exit code: 0 no faults, 1 faults, 2 the check did not run.
 */
import type { CombatScene } from "../src/game/scenes/CombatScene";
import * as fs from "node:fs";
import * as path from "node:path";
import { parseArgs } from "node:util";
import type { Page } from "@playwright/test";
import {
  assertOwnModules,
  getState,
  launchBrowser,
  openGame,
  reloadGame,
  setupGame,
  writeSideBySide,
} from "./harness";
import { checkLayout, recordCanvasText, VIEWPORT } from "./layout";

const NAME = "WWWWWWWWWWWWWWW";

class Tour {
  faults = 0;

  constructor(
    readonly page: Page,
    private readonly screen: string,
    private readonly out: string,
  ) {}

  /** Real key presses, each with the time that a menu needs. */
  async press(...keys: string[]): Promise<void> {
    for (const key of keys) {
      await this.page.keyboard.press(key, { delay: 40 });
      await this.page.waitForTimeout(220);
    }
  }

  /** As `look`, when a menu has opened in front of other texts. */
  async lookAtPopup(step: string, upstream?: string): Promise<void> {
    await this.look(step, upstream, true);
  }

  /** Check what is on the screen now. `upstream` is a picture in `baseline/ui`. */
  async look(step: string, upstream?: string, hasPopup = false): Promise<void> {
    await this.untilWritten();
    const { texts, faults } = await checkLayout(this.page, hasPopup);
    const file = path.join(this.out, `${this.screen}-${step}`);
    await this.page.screenshot({ path: `${file}.png` });
    if (upstream) await this.compare(file, upstream);
    this.faults += faults.length;
    const isEmpty = texts.length === 0;
    if (isEmpty) this.faults++;
    const result = faults.length > 0 || isEmpty ? "FAILS" : "ok   ";
    console.log(`${result} | ${this.screen} | ${step} | ${texts.length} texts | ${file}.png`);
    if (isEmpty) console.log("        nothing to read");
    for (const fault of faults) console.log(`        ${fault}`);
  }

  /** A text box writes letter by letter. */
  private async untilWritten(): Promise<void> {
    const count = () =>
      this.page.evaluate(() =>
        Array.from(document.querySelectorAll("canvas"))
          .map((canvas) => (canvas as { written?: unknown[] }).written?.length ?? 0)
          .join(),
      );
    let before = "";
    for (let now = await count(); now !== before; now = await count()) {
      before = now;
      await this.page.waitForTimeout(350);
    }
  }

  private async compare(file: string, upstream: string): Promise<void> {
    const theirs = path.join("baseline/ui", upstream);
    const [width] = [fs.readFileSync(theirs).readUInt32BE(16)];
    await this.page.setViewportSize({ width, height: (width * 9) / 16 });
    await this.page.waitForTimeout(300);
    await this.page.screenshot({ path: `${file}-small.png` });
    await this.page.setViewportSize(VIEWPORT);
    await this.page.waitForTimeout(300);
    await writeSideBySide(this.page, theirs, `${file}-small.png`, `${file}-upstream.png`);
    fs.rmSync(`${file}-small.png`);
  }

  /** Runs an upstream action on the map, as an event does. */
  async act(type: string, ...args: string[]): Promise<void> {
    await this.page.evaluate(
      ({ type, args }) => {
        const { game } = window.A!.getActiveScene()!;
        const scene = game.scene.getScene("OverworldScene") as unknown as {
          eventEngine: { runActions(name: string, actions: object[]): void };
        };
        scene.eventEngine.runActions("qa", [{ type, args }]);
      },
      { type, args },
    );
    await this.page.waitForTimeout(700);
  }

  async isOnMap(): Promise<boolean> {
    return this.page.evaluate(() => {
      const isActive = window.A!.getActiveScene()!.game.scene.isActive("OverworldScene");
      return isActive && window.A!.getState().blocking !== true;
    });
  }

  /** From the map: opens the menu and chooses the line. */
  async menu(label: string): Promise<void> {
    await this.press("Escape");
    await this.page.waitForTimeout(200);
    const lines = await this.page.evaluate(() => {
      const opened = window.A!.events.filter(({ type }) => type === "pause_menu_opened");
      return opened[opened.length - 1]?.data.options as string[];
    });
    const index = lines.indexOf(label);
    if (index < 0) throw new Error(`the menu has no ${label}, but ${lines.join(", ")}`);
    await this.press(...Array<string>(index).fill("ArrowDown"), "Enter");
    await this.page.waitForTimeout(500);
  }

  /** The longest that a player can have. Closes what was open. */
  async richGame(partySize = 6): Promise<void> {
    await reloadGame(this.page);
    await setupGame(this.page, { map: "spyder_paper_town", tileX: 20, tileY: 13, monsters: [] });
    await this.page.evaluate(
      async ({ partySize, name }) => {
        const get = (file: string) => import(`/src/game/${file}.ts` as string);
        const { session } = await get("session");
        const { MONSTERS } = await get("data/monsters");
        const { ITEMS } = await get("data/items");
        const { TECHNIQUES } = await get("data/techniques");
        const { Monster } = await get("model/Monster");
        const { TOWNS } = await get("data/towns");
        type Named = { slug: string; name: string; types: string[] };
        const longest = <T extends Named>(list: T[]) =>
          [...list].sort(
            (a, b) => b.name.length - a.name.length || b.types.length - a.types.length,
          );
        const { player } = session;
        player.name = name;
        player.money = 9_999_999;
        player.steps = 999_999;
        for (const slug of Object.keys(ITEMS)) player.inventory.set(slug, 99);
        const techniques = longest(Object.values(TECHNIQUES) as Named[]).slice(0, 4);
        for (const { slug } of longest(Object.values(MONSTERS) as Named[]).slice(0, partySize)) {
          const monster = Monster.spawn(slug, 100);
          monster.techniques = techniques;
          monster.steps = 999_999;
          player.monsters.push(monster);
        }
        session.battleResults = Array.from({ length: 1998 }, (_, i) => ({
          opponent: "spyder_billie",
          outcome: ["won", "lost", "draw"][i % 3],
          location: "spyder_paper_town",
          turns: 1,
          timestamp: 1,
        }));
        session.seenTowns = TOWNS.map(({ slug }: Named) => slug);
        session.bank = 9_999_999;
        session.bills = { bill_cathedral: 99_999 };
        session.missions = ["spyder_maniac_achievement1"];
        for (const { slug } of Object.values(MONSTERS) as Named[]) {
          session.monsterRegistry.seen.add(slug);
          session.monsterRegistry.caught.add(slug);
        }
      },
      { partySize, name: NAME },
    );
    await this.page.waitForTimeout(500);
  }
}

const times = (count: number, key: string) => Array<string>(count).fill(key);

const SCREENS: Record<string, (tour: Tour) => Promise<void>> = {
  title: async (t) => {
    await t.look("new", "title/title.png");
    await t.richGame();
    await save(t.page, 6);
    await reloadGame(t.page);
    await t.page.waitForTimeout(500);
    await t.look("with-saves", "save-and-load/title-autosave.png");
  },
  menu: async (t) => {
    await t.richGame();
    await t.press("Escape");
    await t.look("full", "pause-menu/full.png");
    await t.press("ArrowUp", "Enter");
    await t.lookAtPopup("exit");
  },
  party: async (t) => {
    await t.richGame();
    await t.menu("ARITHMON");
    await t.look("six", "party/six-full.png");
    await t.press("ArrowDown");
    await t.look("second");
    await t.press("Enter");
    await t.lookAtPopup("actions", "party/six-menu.png");
    await t.press(...times(3, "ArrowDown"), "Enter");
    await t.lookAtPopup("sort", "party/sort.png");
    await t.press("Escape", "ArrowUp", "Enter");
    await t.lookAtPopup("release", "party/release.png");
  },
  monster: async (t) => {
    await t.richGame();
    await t.menu("ARITHMON");
    await t.press("Enter", "Enter");
    for (let i = 0; i < 6; i++) {
      await t.look(`info-${i + 1}`, i === 0 ? "monster-info/party-long-full.png" : undefined);
      await t.press("ArrowRight");
    }
    await t.press("Escape", "Enter", "ArrowDown", "Enter");
    for (let i = 0; i < 4; i++) {
      await t.look(`technique-${i + 1}`, i === 0 ? "monster-moves/moves-4-full.png" : undefined);
      await t.press("ArrowDown");
    }
  },
  journal: async (t) => {
    await t.richGame();
    await t.menu("ARITHPEDIA");
    await t.look("ranges", "journal/most-full.png");
    await t.press("Enter");
    for (let page = 1; page <= 20; page++) {
      await t.look(`page-${page}`, page === 1 ? "journal/page-1-full.png" : undefined);
      await t.press("ArrowRight");
    }
  },
  /** The page of each kind of monster that has the most of something. */
  species: async (t) => {
    await setupGame(t.page);
    const slugs = await t.page.evaluate(async () => {
      const { MONSTERS } = await import("/src/game/data/monsters.ts" as string);
      const { t } = await import("/src/game/i18n.ts" as string);
      type Def = {
        slug: string;
        name: string;
        types: string[];
        evolutions: unknown[];
        descriptionKey: string;
        heightCm: number;
        weightKg: number;
      };
      const all = Object.values(MONSTERS) as Def[];
      const sizes: ((def: Def) => number)[] = [
        (d) => d.name.length,
        (d) => d.types.length * 100 + d.name.length,
        (d) => d.evolutions.length * 100 + d.name.length,
        (d) => t(d.descriptionKey).length,
        (d) => d.heightCm,
        (d) => d.weightKg,
      ];
      const most = sizes.flatMap((size) => [...all].sort((a, b) => size(b) - size(a)).slice(0, 3));
      return [...new Set(most.map(({ slug }) => slug))];
    });
    for (const slug of slugs) {
      await t.page.evaluate((slug) => window.A!.openMonsterInfo(slug), slug);
      await t.page.waitForTimeout(400);
      await t.look(slug);
      await t.press("Escape");
    }
  },
  bag: async (t) => {
    await t.richGame();
    await t.menu("BAG");
    await t.look("first", "bag/page1.png");
    let at = 0;
    for (const { page, line } of await longestItems(t.page)) {
      await t.press(...times(Math.abs(page - at), page > at ? "ArrowRight" : "ArrowLeft"));
      at = page;
      const { bagScreen } = (await getState(t.page)) as { bagScreen?: { selected: number } };
      const from = bagScreen?.selected ?? 0;
      await t.press(...times(Math.abs(line - from), line > from ? "ArrowDown" : "ArrowUp"));
      await t.look(`page-${page + 1}-line-${line + 1}`);
    }
    await t.press("Enter");
    await t.lookAtPopup("chosen", "bag/confirm.png");
  },
  card: async (t) => {
    await t.richGame();
    await t.menu("PLAYER");
    await t.look("player", "player-card/card-long-full.png");
    await t.press("ArrowRight");
    await t.look("party", "player-card/party-long-full.png");
  },
  missions: async (t) => {
    await t.richGame();
    await t.menu("MISSIONS");
    await t.look("list", "missions/list.png");
    await t.press("Enter");
    await t.look("one", "missions/one.png");
    await t.press("Enter");
    await t.lookAtPopup("delete", "missions/delete-no.png");
  },
  phone: async (t) => {
    await t.richGame();
    await t.menu("NU PHONE");
    await t.look("apps", "phone/apps.png");
    await t.press("Enter");
    await t.look("app-1");
    await t.press("ArrowDown", "Enter");
    await t.lookAtPopup("app-1-amount");
    await t.press("Escape", "Escape", "ArrowRight", "ArrowDown", "Enter");
    await t.look("app-2");
  },
  map: async (t) => {
    await t.richGame();
    await t.page.evaluate(async () => {
      const { session } = await import("/src/game/session.ts" as string);
      session.player.inventory.delete("app_banking");
    });
    await t.menu("NU PHONE");
    await t.press("Enter");
    await t.look("all-towns", "phone-map/all.png");
  },
  radio: async (t) => {
    await t.richGame();
    await t.act("tune_radio", "player", "94.7");
    await t.look("tuner", "radio/tuner.png");
    await t.press("Enter");
    await t.look("song");
  },
  storage: async (t) => {
    await t.richGame();
    await t.page.evaluate(async () => {
      const get = (file: string) => import(`/src/game/${file}.ts` as string);
      const { session, bagOf, LOCKER } = await get("session");
      const { MONSTERS } = await get("data/monsters");
      const { ITEMS } = await get("data/items");
      const { Monster } = await get("model/Monster");
      const slugs = (Object.values(MONSTERS) as { slug: string; name: string }[])
        .sort((a, b) => b.name.length - a.name.length)
        .slice(0, 29)
        .map(({ slug }) => slug);
      session.kennels.Kennel = { monsters: slugs.map((s) => Monster.spawn(s, 100)), visible: true };
      for (const slug of Object.keys(ITEMS)) bagOf(session, LOCKER).set(slug, 99);
      const { player } = session;
      for (const slug of [...player.inventory.keys()].slice(20)) player.inventory.delete(slug);
    });
    await t.act("access_pc");
    await t.look("menu", "pc/full.png");
    await t.press("Enter");
    await t.lookAtPopup("line-1");
    await t.press("Enter");
    await t.look("monsters", "monster-storage/many-full.png");
    await t.press("Enter");
    await t.lookAtPopup("monster-actions", "monster-storage/few-menu.png");
    for (const [line, name] of [
      [1, "drop-off"],
      [2, "items"],
      [3, "items-away"],
    ] as const) {
      await reopenPc(t);
      await t.press(...times(line, "ArrowDown"), "Enter");
      await t.look(name);
      await t.press("Enter");
      await t.lookAtPopup(`${name}-chosen`);
    }
  },
  daycare: async (t) => {
    await t.richGame();
    await t.page.evaluate(async () => {
      const { session } = await import("/src/game/session.ts" as string);
      const { Monster } = await import("/src/game/model/Monster.ts" as string);
      // The longest names that Granny takes, and a level at which they still grow.
      const slugs = ["propellercat", "gladiatorbug", "propellercat"];
      session.player.monsters = slugs.map((slug) => Monster.spawn(slug, 99));
      for (const monster of session.player.monsters) monster.gender = "male";
    });
    await t.act("daycare", "player");
    await t.look("empty", "daycare/empty.png");
    for (const step of ["one", "two"]) {
      await t.press("Enter");
      await t.look(`list-${step}`, "daycare/choose.png");
      await t.press("Enter");
      await t.look(step, `daycare/${step}.png`);
    }
    // A pair, and the longest texts about its newborn.
    await t.press("Escape");
    for (const [step, tiles] of [
      ["pair", 0],
      ["halfway", 2500],
      ["newborn", 5000],
    ] as const) {
      await t.page.evaluate(
        async ({ tiles, name }) => {
          const { session } = await import("/src/game/session.ts" as string);
          const { Daycare } = session.kennels;
          Daycare.pairTiles = tiles;
          Daycare.monsters[1].gender = "female";
          for (const monster of Daycare.monsters) monster.name = name;
          while (session.player.monsters.length < 6) {
            session.player.monsters.push(session.player.monsters[0]);
          }
        },
        // Not NAME: a newborn's name has no letter twice in a row.
        { tiles, name: "WMWMWMWMWMWMWMW" },
      );
      await t.act("daycare", "player");
      await t.look(step, step === "newborn" ? "daycare/ready.png" : undefined);
      if (step !== "newborn") await t.press("Escape");
    }
    await t.press("Enter");
    for (const text of ["who", "where", "parent-1", "parent-2"]) {
      await t.lookAtPopup(text);
      await t.press("Enter");
    }
  },
  shop: async (t) => {
    await t.richGame();
    await t.page.evaluate(async () => {
      const { session } = await import("/src/game/session.ts" as string);
      session.player.gameVariables.set("economy_spyder_shopassistant", "spyder_scoop1");
    });
    const shops = await t.page.evaluate(async () => {
      const { default: shops } = await import("/src/game/data/shops.json" as string);
      const { ITEMS } = await import("/src/game/data/items.ts" as string);
      type Shop = { slug: string; items: { slug: string }[]; monsters: unknown[] };
      const all = Object.values(shops) as Shop[];
      const long = (shop: Shop) => Math.max(0, ...shop.items.map((i) => ITEMS[i.slug].name.length));
      const most = [...all].sort((a, b) => b.items.length - a.items.length)[0];
      const longest = [...all].sort((a, b) => long(b) - long(a))[0];
      const pets = [...all].sort((a, b) => b.monsters.length - a.monsters.length)[0];
      return { most: most.slug, longest: longest.slug, pets: pets.slug };
    });
    const enter = async (shop: string, menu: string) => {
      await t.page.evaluate(async (shop) => {
        const { session } = await import("/src/game/session.ts" as string);
        session.player.gameVariables.set("economy_qa", shop);
      }, shop);
      await t.act("open_shop", "qa", menu);
    };
    await enter(shops.most, "both_item");
    await t.look("choice", "shop/choice.png");
    await t.press("Enter");
    await t.look("buy", "shop/buy-full.png");
    await t.press("Enter", ...times(4, "ArrowUp"));
    await t.lookAtPopup("amount", "shop/amount-full.png");
    await t.press("Escape", "Escape", "Escape");
    await enter(shops.longest, "buy_item");
    await t.look("buy-longest");
    await t.press("Escape");
    await enter(shops.most, "sell_item");
    await t.look("sell", "shop/sell-full.png");
    await t.press("Escape");
    await enter(shops.pets, "buy_monster");
    await t.look("monsters", "monster-shop/buy-full.png");
  },
  trade: async (t) => {
    await t.richGame();
    const slug = await t.page.evaluate(async () => {
      const { session } = await import("/src/game/session.ts" as string);
      return session.player.monsters.map((m: { slug: string }) => m.slug);
    });
    await t.page.evaluate(async () => {
      const { session } = await import("/src/game/session.ts" as string);
      const [monster] = session.player.monsters;
      session.player.gameVariables.set(monster.slug, monster.id);
    });
    await t.act("get_player_monster", "picked");
    await t.look("pick", "monster-picker/free.png");
    await t.press("Enter");
    await t.act("trading", slug[0], slug[1]);
    await t.lookAtPopup("question");
    await t.press("ArrowDown", "Enter");
    await t.page.waitForFunction(() => {
      const { trade } = window.A!.getState() as { trade?: { mode: string } };
      return trade?.mode === "message";
    });
    await t.lookAtPopup("done");
  },
  skills: async (t) => {
    await t.richGame();
    await t.menu("SKILLS");
    const seen = new Set<string>();
    // Left to right through the columns, down and up in each.
    for (let column = 0; column < 12; column++) {
      for (const key of [...times(8, "ArrowUp"), ...times(8, "ArrowDown")]) {
        const { skills } = (await getState(t.page)) as { skills: { selected: string } };
        if (!seen.has(skills.selected)) {
          seen.add(skills.selected);
          await t.look(skills.selected);
        }
        await t.page.keyboard.press(key, { delay: 20 });
        await t.page.waitForTimeout(40);
      }
      await t.press("ArrowRight");
    }
  },
  options: async (t) => {
    await t.look("title-screen");
    await t.press("ArrowUp", "Enter");
    await t.look("title", "options/title.png");
    await t.richGame();
    await t.menu("OPTIONS");
    await t.look("map", "options/world-full.png");
    await t.press("ArrowRight", "ArrowDown", "ArrowRight", "ArrowDown", "ArrowRight");
    await t.look("changed");
  },
  save: async (t) => {
    await t.richGame();
    await save(t.page, 5);
    await t.menu("SAVE");
    await t.look("list", "save-and-load/save-used.png");
    await t.press("Enter");
    await t.lookAtPopup("question", "save-and-load/question.png");
    await t.press("Enter");
    await t.lookAtPopup("saved", "save-and-load/saved.png");
  },
  load: async (t) => {
    await t.richGame();
    await save(t.page, 5);
    await t.menu("LOAD");
    await t.look("list", "save-and-load/load-one.png");
    await t.press("ArrowRight");
    await t.look("second-page", "save-and-load/load-page-2.png");
  },
  name: async (t) => {
    await t.richGame();
    await t.act("rename_player", "player", "random");
    await t.look("open", "name-entry/open.png");
    await t.page.keyboard.type("WWWWWWWWWWWWWWWWWWWWWW");
    await t.look("full", "name-entry/too-long.png");
  },
  choose: async (t) => {
    await t.richGame();
    await t.act("choice_monster", "budaye:dollfin:grintot:ignibus:memnomnom", "qa");
    await t.look("open", "choose-monster/open.png");
  },
  battle: async (t) => {
    await t.richGame();
    await startBattle(t);
    await lookAtText(t, "start");
    await untilMenu(t);
    await t.look("menu");
    await t.press("Enter");
    for (let i = 0; i < 4; i++) {
      await t.lookAtPopup(`technique-${i + 1}`);
      await t.press("ArrowDown");
    }
    await inBattle(t, (machine) => (machine.darkPower = 1));
    await t.press("Escape", "Enter", "ArrowUp");
    await t.lookAtPopup("recharge");

    await inBattle(t, ({ party }) => {
      for (const monster of party) monster.currentHp = 7;
    });
    await t.press("Escape", "ArrowDown", "Enter");
    await t.look("items");
    const row = await t.page.evaluate(() => {
      const bag = window.A!.getActiveScene() as unknown as {
        pages: { item: { slug: string } }[][];
      };
      return bag.pages[0].findIndex(({ item }) => item.slug === "potion");
    });
    await t.press(...times(row, "ArrowDown"), "Enter");
    await t.look("item-target");
    await t.press("Escape");
    await untilMenu(t);

    await inBattle(t, ({ player, party }) => {
      player.status = { slug: "grabbed" };
      party[1].currentHp = party[2].currentHp = 1;
      party[4].currentHp = 0;
    });
    await t.press("ArrowUp", "ArrowRight", "Enter");
    await t.page.waitForTimeout(500);
    const upstream = "../battle/battle-flow/swap_party.png";
    for (const row of [2, 3, 4, 6]) {
      await t.look(`party-${row}`, row === 2 ? upstream : undefined);
      await t.press("ArrowDown");
    }
    await t.press("Enter");
    await t.lookAtPopup("party-refusal");
    await t.press("Enter", "Escape");
    await untilMenu(t);

    await inBattle(t, ({ player, party }) => {
      player.status = null;
      party[3].currentHp = 1;
    });
    await t.press("Enter");
    await t.page.waitForTimeout(500);
    await t.press("ArrowDown", "ArrowDown", "Enter");
    // Each message of a turn stays for some seconds.
    for (let i = 0; i < 6; i++) {
      await lookAtText(t, `message-${i + 1}`);
      await t.page.waitForTimeout(900);
    }
    await untilFaint(t);
    await t.look("party-after-faint");
    await t.press("Escape");
    await t.look("party-after-faint-back");
  },
  levelup: async (t) => {
    await t.richGame();
    await t.page.evaluate(async () => {
      const { session } = await import("/src/game/session.ts" as string);
      const [{ name }] = session.player.monsters;
      const keys = ["armor", "dodge", "maxHp", "melee", "ranged", "speed"];
      const stats = (value: number) => Object.fromEntries(keys.map((key) => [key, value]));
      const { scene } = window.A!.getActiveScene()!;
      scene.pause();
      scene.launch("LevelUpPopupScene", {
        monsterName: name,
        startLevel: 88,
        endLevel: 100,
        oldStats: stats(888),
        newStats: stats(999),
      });
    });
    await t.page.waitForTimeout(500);
    await t.lookAtPopup("long");
  },
  /** The longest texts, page by page, and the questions with the longest and with the most answers. */
  dialog: async (t) => {
    await t.richGame();
    const keys = await t.page.evaluate(async () => {
      const text = await (await fetch("/assets/l10n/en_US.po")).text();
      const entries = [...text.matchAll(/msgid "(spyder_.+)"\nmsgstr "(.*)"/g)];
      const longest = (size: (text: string) => number) =>
        [...entries].sort((a, b) => size(b[2]) - size(a[2])).slice(0, 2);
      const word = (text: string) => Math.max(...text.split(/\\n|\s/).map((w) => w.length));
      const plain = (text: string) => (text.includes("{") ? 0 : 1);
      const most = [...longest((s) => s.length * plain(s)), ...longest((s) => word(s) * plain(s))];
      return most.map(([, key]) => key);
    });
    for (const key of keys) {
      await t.act("translated_dialog", key);
      for (let page = 1; page < 12 && (await hasTextBox(t.page)); page++) {
        await t.lookAtPopup(
          `${key}-${page}`,
          page === 1 ? "dialog-box/six-lines-1.png" : undefined,
        );
        await t.press("Enter");
      }
    }
    const answers = "paper_town:leather_town:flower_city:timber_town:candy_port";
    await t.act("translated_dialog_choice", answers, "qa");
    await t.lookAtPopup("answers", "choice-menu/five.png");
  },
  math: async (t) => {
    await t.richGame();
    const problems = await t.page.evaluate(async () => {
      const { SKILL_NODES } = await import("/src/game/skilltree.ts" as string);
      type Problem = { question: { content: string; widgets: Record<string, { type: string }> } };
      const longest = new Map<string, Problem>();
      for (const node of SKILL_NODES as { generate(): Problem }[]) {
        for (let i = 0; i < 300; i++) {
          const problem = node.generate();
          const { type } = Object.values(problem.question.widgets)[0];
          const best = longest.get(type);
          if (!best || problem.question.content.length > best.question.content.length) {
            longest.set(type, problem);
          }
        }
      }
      return [...longest];
    });
    for (const [type, problem] of problems) {
      await t.page.evaluate((p) => window.A!.showProblem(p as never), problem as object);
      await t.look(type);
      await t.press("h");
      await t.lookAtPopup(`${type}-hint`);
      await t.page.evaluate(() => {
        const { scene } = window.A!.getActiveScene()!;
        scene.stop("MathProblemScene");
        scene.resume("OverworldScene");
      });
      await t.page.waitForTimeout(300);
    }
  },
};

/** Pages and lines of the bag with the longest names, and with the longest texts. */
async function longestItems(page: Page): Promise<{ page: number; line: number }[]> {
  return page.evaluate(() => {
    const { pages } = window.A!.getActiveScene() as unknown as {
      pages: { item: { name: string; description: string } }[][];
    };
    const all = pages.flatMap((entries, page) =>
      entries.map(({ item }, line) => ({ page, line, item })),
    );
    const longest = (size: (item: (typeof all)[0]["item"]) => number) =>
      [...all].sort((a, b) => size(b.item) - size(a.item)).slice(0, 3);
    const most = [...longest((i) => i.name.length), ...longest((i) => i.description.length)];
    return [...new Set(most)].map(({ page, line }) => ({ page, line }));
  });
}

async function hasTextBox(page: Page): Promise<boolean> {
  return page.evaluate(() => {
    const boxes = Array.from(document.querySelectorAll("canvas")) as { written?: unknown[] }[];
    return boxes.some(({ written }) => written && written.length > 0);
  });
}

async function save(page: Page, slots: number): Promise<void> {
  await page.evaluate(async (slots) => {
    const { saveGame } = await import("/src/game/save.ts" as string);
    for (let slot = 0; slot <= slots; slot++) {
      saveGame(slot, { mapKey: "spyder_paper_town", tileX: 20, tileY: 13, facing: "down" });
    }
  }, slots);
}

async function reopenPc(t: Tour): Promise<void> {
  for (let i = 0; i < 8 && !(await t.isOnMap()); i++) await t.press("Escape");
  if (!(await t.isOnMap())) throw new Error("the PC does not close");
  await t.act("access_pc");
}

/** Against the monster with the longest name, with the whole party. */
async function startBattle(t: Tour): Promise<void> {
  await t.page.evaluate(async () => {
    const { session } = await import("/src/game/session.ts" as string);
    const { Monster } = await import("/src/game/model/Monster.ts" as string);
    const { player } = session;
    const [playerMonster] = player.monsters;
    player.darkPower = 100;
    const { scene } = window.A!.getActiveScene()!;
    scene.pause();
    scene.launch("CombatScene", {
      playerMonster,
      // The widest name.
      enemyMonster: Monster.spawn("criniotherme", 100),
      party: player.monsters,
      inventory: player.inventory,
      environment: "grass",
    });
  });
  await t.page.waitForFunction(() => window.A!.getState().scene === "CombatScene");
}

interface Fighter {
  currentHp: number;
  status: { slug: string } | null;
}
type Machine = { darkPower: number; player: Fighter; party: Fighter[] };

/** Changes the battle, before a menu opens. */
async function inBattle(t: Tour, change: (machine: Machine) => void): Promise<void> {
  await t.page.evaluate(`(${change})(window.A.getActiveScene().scene.get("CombatScene").machine)`);
}

/** Attacks with a monster that has almost no health, until the party opens. */
async function untilFaint(t: Tour): Promise<void> {
  for (let turn = 0; turn < 10; turn++) {
    const next = await t.page.waitForFunction(
      () => {
        const { scene, combat } = window.A!.getState() as {
          scene: string;
          combat?: { menuMode: string };
        };
        if (scene === "PickMonsterScene") return "faint";
        return combat?.menuMode === "main" && "menu";
      },
      null,
      { timeout: 40_000 },
    );
    if ((await next.jsonValue()) === "faint") return;
    await inBattle(t, (machine) => (machine.darkPower = 5));
    await t.page.waitForTimeout(300);
    await t.press("Enter", "Enter");
  }
  throw new Error("the monster does not faint");
}

/** Looks at a text of the battle once it is complete and nobody moves. It stays there for the look. */
async function lookAtText(t: Tour, name: string): Promise<void> {
  await t.page.waitForFunction(() => {
    const battle = window.A!.getActiveScene()!.scene.get("CombatScene") as CombatScene;
    if (battle.tweens.getTweens().length > 0) return false;
    battle.time.paused = true;
    battle["messageText"].finish();
    return true;
  });
  await t.look(name);
  await t.page.evaluate(() => {
    window.A!.getActiveScene()!.scene.get("CombatScene").time.paused = false;
  });
}

async function untilMenu(t: Tour): Promise<void> {
  await t.page.waitForFunction(
    () => {
      const { combat } = window.A!.getState() as { combat?: { menuMode: string } };
      return combat?.menuMode === "main";
    },
    null,
    { timeout: 20_000 },
  );
}

async function main(): Promise<void> {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { out: { type: "string", default: "qa/screenshots/screens" } },
  });
  const names = positionals.includes("all") ? Object.keys(SCREENS) : positionals;
  const unknown = names.filter((name) => !SCREENS[name]);
  if (names.length === 0 || unknown.length > 0) {
    throw new Error(`Give one or more screens: ${Object.keys(SCREENS).join(" ")}, or all`);
  }
  fs.mkdirSync(values.out, { recursive: true });
  const browser = await launchBrowser();
  let faults = 0;
  for (const name of names) {
    const { page, assertNoErrors } = await openGame(browser, VIEWPORT, recordCanvasText);
    await assertOwnModules(page);
    const tour = new Tour(page, name, values.out);
    await SCREENS[name](tour).catch((error: Error) => {
      tour.faults++;
      console.log(`FAILS | ${name} | did not go on: ${error.message.split("\n")[0]}`);
    });
    assertNoErrors();
    faults += tour.faults;
    await page.close();
  }
  await browser.close();
  console.log(`${names.length} screens, ${faults} faults`);
  process.exitCode = faults > 0 ? 1 : 0;
}

main().catch((error) => {
  console.error(error);
  process.exit(2);
});
