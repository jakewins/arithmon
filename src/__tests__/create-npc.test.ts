import { EventEmitter } from "node:events";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { EventEngine } from "../game/event/engine";
import type { EventContext, EventDef } from "../game/event/types";

const RICHARD = "spyder_route6_richard"; // drawn with magician_grey

class FakeSprite {
  visible = true;
  frame?: number;
  width = 16;
  height = 32;
  constructor(public texture: string) {}
  setTexture(texture: string, frame?: number) {
    this.texture = texture;
    this.frame = frame;
    return this;
  }
  setVisible(visible: boolean) {
    this.visible = visible;
    return this;
  }
  setDepth = () => this;
  setOrigin = () => this;
  setFrame = () => this;
  destroy = () => undefined;
}

/** A scene that knows no picture until the test says that one arrived. */
function fakeScene() {
  const textures = new Set<string>();
  const anims = new Set<string>();
  const files = new EventEmitter();
  const requested: string[] = [];
  const request = (key: string) => requested.push(key);
  const settle = () => new Promise((resolve) => setTimeout(resolve));
  return {
    requested,
    anims: {
      exists: (k: string) => anims.has(k),
      create: (a: { key: string }) => anims.add(a.key),
    },
    textures: { exists: (k: string) => textures.has(k) },
    load: {
      once: (name: string, fn: () => void) => files.once(name, fn),
      start: () => undefined,
      spritesheet: request,
      image: request,
    },
    add: {
      sprite: (_x: number, _y: number, texture: string) => new FakeSprite(texture),
      rectangle: () => ({ setVisible: () => undefined, destroy: () => undefined }),
    },
    arrive: (key: string) => {
      textures.add(key);
      files.emit(`filecomplete-spritesheet-${key}`);
      return settle();
    },
    failLoads: () => {
      files.emit("complete");
      return settle();
    },
  };
}

function setUp(actions: EventDef["actions"]) {
  const scene = fakeScene();
  const blocked: unknown[] = [];
  const context = {
    scene,
    npcs: new Map(),
    variables: new Map(),
    player: { tileX: 0, tileY: 0, facing: "down" },
    collisionBodies: { add: (body: unknown) => blocked.push(body) },
  } as unknown as EventContext;
  const engine = new EventEngine([]);
  engine.mergeEvents([
    {
      id: 1,
      name: "From another file",
      conditions: [{ operator: "not", type: "char_exists", args: [RICHARD] }],
      actions,
    },
  ]);
  const sprite = () => context.npcs.get(RICHARD)!.sprite as unknown as FakeSprite;
  return { scene, blocked, context, engine, sprite };
}

const CREATE = { type: "create_npc", args: [RICHARD, "3", "4", "left"] };

describe("create_npc for a character whose picture is not loaded", () => {
  const consoleError = console.error;
  let errors: string[] = [];
  beforeEach(() => {
    errors = [];
    console.error = (text: string) => errors.push(text);
  });
  afterEach(() => {
    console.error = consoleError;
  });

  it("puts it on its tile at once, and shows it when the picture arrives", async () => {
    const { scene, blocked, context, engine, sprite } = setUp([
      CREATE,
      { type: "set_variable", args: ["after:yes"] },
    ]);
    engine.update(context, 0.016);
    engine.update(context, 0.016);
    expect(scene.requested).toEqual(["magician_grey"]);
    expect(blocked).toHaveLength(1);
    expect(sprite().visible).toBe(false);
    expect(context.variables.get("after")).toBeUndefined(); // the event waits, the player does not
    expect(engine.blocking).toBe(false);

    await scene.arrive("magician_grey");
    engine.update(context, 0.016);
    expect(context.variables.get("after")).toBe("yes");
    expect(sprite()).toMatchObject({ texture: "magician_grey", frame: 4, visible: true });
    expect(scene.anims.exists("npc-walk-magician_grey-up")).toBe(true);
    expect(errors).toEqual([]);
  });

  it("does not hold up the event for more than a second", async () => {
    const { scene, context, engine, sprite } = setUp([
      CREATE,
      { type: "char_face", args: [RICHARD, "up"] },
    ]);
    engine.update(context, 0.016);
    engine.update(context, 1);
    expect(engine.blocking).toBe(false);

    await scene.arrive("magician_grey");
    expect(sprite()).toMatchObject({ texture: "magician_grey", frame: 10, visible: true });
  });

  it("logs a picture that does not load, and goes on", async () => {
    const { scene, context, engine, sprite } = setUp([CREATE]);
    engine.update(context, 0.016);
    await scene.failLoads();
    engine.update(context, 0.016);
    expect(engine.blocking).toBe(false);
    expect(errors).toEqual([`create_npc: "${RICHARD}": its picture did not load`]);
    expect(sprite()).toMatchObject({ texture: "__MISSING", visible: true });
  });

  it("makes the walk animations also for a picture that an earlier scene loaded", async () => {
    const { scene, context, engine } = setUp([CREATE]);
    await scene.arrive("magician_grey");
    engine.update(context, 0.016);
    expect(engine.blocking).toBe(false);
    expect(scene.anims.exists("npc-walk-magician_grey-up")).toBe(true);
  });
});
