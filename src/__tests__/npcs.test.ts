import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import npcs from "../game/data/npcs.json";
import { getNpc, npcsInEvents, type NpcDef } from "../game/data/npcs";
import { loadEventsFromTiled, loadEventsFromYaml, type TiledObject } from "../game/event/loader";
import type { TiledMap } from "../game/world/collision";
import { MAP_REGISTRY } from "../game/data/maps";
import { loadPO, t } from "../game/i18n";

const ASSETS = "public/assets";
const campaign = Object.entries(npcs as Record<string, NpcDef>);
const po = readFileSync(`${ASSETS}/l10n/en_US.po`, "utf8");

describe("campaign characters", () => {
  it("have their pictures", () => {
    const paths = campaign.flatMap(([, npc]) => [
      `${ASSETS}/sprites/${npc.spritesheet}.png`,
      ...(npc.combatSheet ? [`${ASSETS}/sprites/trainers/${npc.combatSheet}.png`] : []),
    ]);
    expect(paths.filter((p) => !existsSync(p))).toEqual([]);
  });

  it("have text for all their lines", () => {
    const keys = campaign.flatMap(([, npc]) => Object.values(npc.speech ?? {}));
    expect(keys.filter((k) => !po.includes(`msgid "${k}"\n`))).toEqual([]);
  });

  it("have upstream's words", () => {
    loadPO(po);
    const roddick = getNpc("spyder_route2_roddick")!.speech!;
    expect(t(roddick.pre_battle!)).toContain("ambushed on the dunny by SPIGHTER");
    expect(t(roddick.post_battle_lose!)).toBe("Hey, you didn't seem creeped out at all!");
  });

  it("include each character that our maps create", () => {
    const read = (path: string) => readFileSync(`${ASSETS}/${path}`, "utf8");
    const missing = Object.entries(MAP_REGISTRY).flatMap(([map, { hasEventsFile }]) => {
      // Without a file of their own, the events are in the map file.
      const { layers, tilewidth } = JSON.parse(read(`maps/${map}.json`)) as TiledMap;
      const objects = layers.flatMap((layer) => layer.objects ?? []) as TiledObject[];
      const events = hasEventsFile
        ? loadEventsFromYaml(read(`events/${map}.yaml`))
        : loadEventsFromTiled(objects, tilewidth);
      return npcsInEvents(events)
        .filter((slug) => !getNpc(slug))
        .map((slug) => `${map}: ${slug}`);
    });
    expect(missing).toEqual([]);
  });
});
