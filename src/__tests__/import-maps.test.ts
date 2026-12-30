import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { deflateSync } from "node:zlib";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { parse } from "yaml";
import { convertEvents, convertMap, type LeftOut } from "../../scripts/campaign/convert";
import "../game/event/engine";
import { LOADED_BY_EVENTS } from "../game/event/campaignEvents";
import { loadEventsFromYaml } from "../game/event/loader";
import { isKnownAction, isKnownCondition } from "../game/event/registry";
import { buildCollision, canStep, type TiledMap } from "../game/world/collision";

const FLIPPED = 0x80000002;

const layer = Buffer.alloc(16);
[1, FLIPPED, 0, 1].forEach((id, i) => layer.writeUInt32LE(id, 4 * i));

const TMX = `<?xml version="1.0"?>
<map width="2" height="2">
 <properties><property name="slug" value="tiny"/></properties>
 <tileset firstgid="1" name="set" tilewidth="16" tileheight="16" tilecount="3" columns="3">
  <image source="../gfx/set.png" width="48" height="16"/>
  <tile id="0"><animation><frame tileid="0" duration="90"/><frame tileid="2" duration="90"/></animation></tile>
  <tile id="2"><animation><frame tileid="2" duration="90"/></animation></tile>
 </tileset>
 <layer name="Ground" width="2" height="2" visible="0">
  <data encoding="base64" compression="zlib">${deflateSync(layer).toString("base64")}</data>
 </layer>
 <objectgroup name="Collisions">
  <object type="collision-line" x="16" y="0"><polyline points="0,0 0,16"/></object>
 </objectgroup>
 <objectgroup name="Events">
  <object name="Door" type="event" x="16" y="0" width="16" height="32"><properties>
   <property name="act10" value="wait 3"/><property name="act2" value="wait 2"/>
   <property name="act1" value="wait 1"/><property name="cond1" value="is char_at player"/>
  </properties></object>
  <object name="Door" type="init" x="0" y="0" width="16" height="16"/>
 </objectgroup>
</map>`;

const YAML = `
collisions: [{ x: 0, y: 1 }]
events:
  Talk: { behav: [talk bob], actions: [wait 1] }
`;

let dir: string;
let files: [string, string];
beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), "import-maps-"));
  files = [join(dir, "tiny.tmx"), join(dir, "tiny.yaml")];
  writeFileSync(files[0], TMX);
  writeFileSync(files[1], YAML);
});
afterAll(() => rmSync(dir, { recursive: true }));

describe("converting a map", () => {
  it("keeps flipped tiles, hidden layers and the animations that the map uses", () => {
    const { map, images } = convertMap(...files);
    expect(map.layers[0]).toMatchObject({ data: [1, FLIPPED, 0, 1], visible: false });
    expect(map.tilesets[0]).toMatchObject({ image: "set.png", tiles: [{ id: 0 }] });
    expect(map.tilesets[0].tiles).toHaveLength(1);
    expect(images[0]).toMatch(/set\.png$/);
  });

  it("closes the walls of both files", () => {
    const collision = buildCollision(convertMap(...files).map as TiledMap);
    expect(canStep(collision, { x: 0, y: 0 }, "right")).toBe(false);
    expect(canStep(collision, { x: 0, y: 0 }, "down")).toBe(false);
    expect(canStep(collision, { x: 1, y: 0 }, "down")).toBe(true);
  });

  it("closes the tiles that only we close", () => {
    const { map } = convertMap(...files, [{ x: 1, y: 1 }]);
    expect(canStep(buildCollision(map as TiledMap), { x: 1, y: 0 }, "down")).toBe(false);
  });

  it("joins the events of both files, and numbers a name that repeats", () => {
    const events = convertEvents(...files, {});
    expect(Object.keys(events)).toEqual(["Door", "Door (2)", "Talk"]);
    expect(events.Door).toMatchObject({ x: 1, y: 0, height: 2 });
    expect(events.Door.actions).toEqual(["wait 1", "wait 2", "wait 3"]);
    expect(events["Door (2)"].type).toBe("init");
    expect(events.Talk.behav).toEqual(["talk bob"]);
  });

  it("leaves out what the list names, and refuses a name that is not there", () => {
    const why = { because: "a test", story: "STORY-0238" };
    const instead = { Sign: { actions: ["wait 9"] } };
    const events = convertEvents(...files, { Door: { ...why, instead } });
    expect(Object.keys(events).sort()).toEqual(["Door (2)", "Sign", "Talk"]);
    expect(() => convertEvents(...files, { Gate: why })).toThrow("Gate");
  });
});

describe("the converted maps", () => {
  const read = (path: string) => readFileSync(path, "utf8");
  const converted = readdirSync("public/assets/events")
    .map((file) => ({ file, text: read(`public/assets/events/${file}`) }))
    .filter(({ text }) => text.startsWith("# Written by scripts/import-maps.ts"));

  it("load only files that are there before the events run", () => {
    const named = converted.flatMap(({ text }) =>
      loadEventsFromYaml(text)
        .flatMap(({ actions }) => actions)
        .filter(({ type }) => type === "load_yaml")
        .map(({ args }) => args[0]),
    );
    expect(LOADED_BY_EVENTS).toEqual([...new Set(named)]);
  });

  // An unknown action ends its event there, maybe with the controls locked.
  it("have only events that the game can run. Others go into left-out-events.yaml", () => {
    expect(converted.length).toBeGreaterThan(70);
    const unknown = converted.flatMap(({ file, text }) =>
      loadEventsFromYaml(text).flatMap(({ name, actions, conditions }) =>
        [
          ...actions.filter(({ type }) => !isKnownAction(type)),
          ...conditions.filter(({ type }) => !isKnownCondition(type)),
        ].map(({ type }) => `${file}, ${name}: ${type}`),
      ),
    );
    expect(unknown).toEqual([]);
  });

  it("have no left-out event whose story is done", () => {
    const list = parse(read("scripts/campaign/left-out-events.yaml")) as Record<string, LeftOut>;
    const files = converted.map(({ file }) => file.replace(".yaml", ""));
    expect(Object.keys(list).filter((map) => !files.includes(map))).toEqual([]);
    const stories = new Set(Object.values(list).flatMap((map) => Object.values(map)));
    const done = [...stories].filter(
      ({ story }) => story && readdirSync("board/done").some((name) => name.startsWith(story)),
    );
    expect(existsSync("board/done")).toBe(true);
    expect(done).toEqual([]);
  });
});
