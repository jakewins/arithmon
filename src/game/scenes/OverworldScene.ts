import { Scene } from "phaser";
import { Monster, getLeadMonster } from "../model/Monster";
import { EventEngine } from "../event/engine";
import { session } from "../session";
import { loadEventsFromYaml } from "../event/loader";
import type {
  Direction,
  EventAction,
  EventContext,
  EventDef,
  NpcState,
  PendingTeleport,
} from "../event/types";
import { createAction } from "../event/registry";
import { loadCharacterArt, preloadMapCharacters } from "../event/characterArt";
import { PLAYER_SPRITE_TEMPLATES, getNpc, npcHasFacings, setNpcSprite } from "../data/npcs";
import { MAP_REGISTRY, allTilesetAssets, getMapDef } from "../data/maps";
import { MONSTERS } from "../data/monsters";
import { getEncounterTable, isDaytime, rollEncounter } from "../data/encounters";
import { FACING_FRAMES } from "../event/actions/charFace";
import { createGradientBlue, shownPicture } from "../event/actions/changeBgShared";
import { preloadBubbles, restorePlayerBubble } from "../event/actions/setBubble";
import { drawLook, restoreLook } from "../event/playerLook";
import { loadPO } from "../i18n";
import { followPlayer } from "../event/actions/cameraPosition";
import { DIRECTIONS, buildCollision, type Collision, type TiledMap } from "../world/collision";
import {
  RUN_SPEED,
  WALK_SPEED,
  advanceStep,
  placeWalker,
  startStep,
  walkTowards,
  walkerPosition,
  type Step,
  type Surroundings,
  type Walker,
} from "../world/walker";
import { debugBridge, type DebugCommandHandler, type DebugStateProvider } from "../debug";
import { probeMoves, type ProbedMoves, type ProbeTarget } from "../moveProbe";
import { updateSaveLocation, saveGame } from "../save";
import { consumeSavedLocation } from "../save";
import { onSceneEvent } from "../sceneEvents";
import { rescueTile } from "../world/rescue";

const TILE_SIZE = 16;

const DEFAULT_MAP = "starter";
const DEFAULT_SPAWN = { tileX: 10, tileY: 7, facing: "down" as Direction };

/**
 * Rocks and pines shut off Brideswood, and the parts of three maps that lead to it, until the
 * player has tools (STORY-0279). Old saves can be in there: bring them back to Paper Town.
 */
const CUT_OFF_MAP = "spyder_brideswood";
const CUT_OFF_MAP_DOOR = { mapKey: "spyder_paper_town", tileX: 39, tileY: 6, facing: "left" };

export interface OverworldInitData {
  mapKey?: string;
  spawnTileX?: number;
  spawnTileY?: number;
  spawnFacing?: Direction;
  /** Move the player if there is no way out from the spawn tile. */
  isArrival?: boolean;
}

/**
 * Read the active TMX's `<properties>` (slug + cardinal neighbours) into the
 * shape we cache on `session.mapMeta` for the text formatter. Phaser's
 * `tilemap.properties` is either a plain object (`{slug: "route2", ...}`) or
 * the Tiled-1.2+ array form (`[{name: "slug", value: "route2"}, ...]`); we
 * accept both. Missing entries default to empty strings so substitution can
 * still produce a readable (if dashy) result.
 */
function readMapMeta(properties: object | object[] | undefined): {
  slug: string;
  north: string;
  south: string;
  east: string;
  west: string;
} {
  const raw: Record<string, string> = {};
  if (Array.isArray(properties)) {
    for (const entry of properties as { name?: string; value?: unknown }[]) {
      if (typeof entry.name === "string") raw[entry.name] = String(entry.value ?? "");
    }
  } else if (properties && typeof properties === "object") {
    for (const [k, v] of Object.entries(properties as Record<string, unknown>)) {
      raw[k] = String(v ?? "");
    }
  }
  return {
    slug: raw.slug ?? "",
    north: raw.north ?? "",
    south: raw.south ?? "",
    east: raw.east ?? "",
    west: raw.west ?? "",
  };
}

/** A walk that a debug command asked for. It takes the place of the arrow keys. */
type DebugWalk =
  | {
      type: "walk_to";
      goal: { x: number; y: number };
      facing?: Direction;
      resolve: () => void;
      reject: (error: Error) => void;
    }
  | {
      type: "walk_step";
      dir: Direction;
      isStarted: boolean;
      resolve: (tile: { tileX: number; tileY: number }) => void;
    };

/** `animation` is the start of its walk animation's name. Things without one keep their frame. */
function drawWalker(
  sprite: Phaser.GameObjects.Sprite,
  walker: Walker,
  animation: string | undefined,
): void {
  const { x, y } = walkerPosition(walker);
  sprite.setPosition(Math.round(x * TILE_SIZE) + TILE_SIZE / 2, Math.round(y * TILE_SIZE));
  if (!animation) return;
  if (walker.step) {
    sprite.anims.play(`${animation}-${walker.facing}`, true);
    sprite.anims.timeScale = walker.step.speed / WALK_SPEED;
  } else {
    sprite.anims.stop();
    sprite.setFrame(FACING_FRAMES[walker.facing]);
  }
}

export class OverworldScene extends Scene implements DebugStateProvider, DebugCommandHandler {
  // Exposed so char_face action can update player sprite frame
  player!: Phaser.GameObjects.Sprite;
  private playerWalker: Walker = { tileX: 0, tileY: 0, facing: "down" };
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private collision!: Collision;
  /** The step that a key press started. */
  private keyStep?: Step;
  /** The direction in which the player pushes against something solid. */
  private pushDir?: Direction;
  /** The player comes from a save or a door, not from a debug command. */
  private isArrival = false;
  private isLoaded = false;
  private lastTileX = -1;
  private lastTileY = -1;
  private inCombat = false;
  private interactPressed = false;
  private eventEngine!: EventEngine;
  private npcs = new Map<string, NpcState>();
  private controlsState: { locked: boolean; pendingTeleport?: PendingTeleport } = {
    locked: false,
  };
  private mapKey = DEFAULT_MAP;
  private spawnTileX = DEFAULT_SPAWN.tileX;
  private spawnTileY = DEFAULT_SPAWN.tileY;
  private spawnFacing: Direction = DEFAULT_SPAWN.facing;
  private teleporting = false;
  private pendingChoiceOverride?: number;
  /** Debug-only actions ticked by the scene update loop. Each resolves on done. */
  private debugActions: { action: EventAction; resolve: () => void }[] = [];
  private debugWalk?: DebugWalk;

  constructor() {
    super("OverworldScene");
  }

  init(data: OverworldInitData = {}) {
    // On first boot, check for a saved location to resume from
    this.isLoaded = data.mapKey === undefined;
    this.isArrival = data.isArrival ?? this.isLoaded;
    const location = consumeSavedLocation();
    const saved = location?.mapKey === CUT_OFF_MAP ? CUT_OFF_MAP_DOOR : location;
    this.mapKey = data.mapKey ?? saved?.mapKey ?? DEFAULT_MAP;
    this.spawnTileX = data.spawnTileX ?? saved?.tileX ?? DEFAULT_SPAWN.tileX;
    this.spawnTileY = data.spawnTileY ?? saved?.tileY ?? DEFAULT_SPAWN.tileY;
    this.spawnFacing = data.spawnFacing ?? (saved?.facing as Direction) ?? DEFAULT_SPAWN.facing;
    restoreLook(session.player);
    updateSaveLocation(this.mapKey, this.spawnTileX, this.spawnTileY, this.spawnFacing);
    saveGame();
    this.teleporting = false;
    this.inCombat = false;
    this.interactPressed = false;
    this.npcs = new Map<string, NpcState>();
    this.controlsState = { locked: false };
    this.lastTileX = -1;
    this.lastTileY = -1;
    this.playerWalker = {
      tileX: this.spawnTileX,
      tileY: this.spawnTileY,
      facing: this.spawnFacing,
    };
    this.debugWalk = undefined;
    this.pushDir = undefined;
  }

  preload() {
    // Preload every registered map + its tilesets so teleports don't need
    // a separate loading step.
    for (const def of Object.values(MAP_REGISTRY)) {
      this.load.tilemapTiledJSON(def.jsonKey, def.jsonPath);
    }
    for (const tileset of allTilesetAssets()) {
      this.load.image(tileset.imageKey, tileset.imagePath);
    }

    // Player sprite templates — all share the same 16×32 frame layout
    for (const template of PLAYER_SPRITE_TEMPLATES) {
      this.load.spritesheet(template, `assets/sprites/${template}.png`, {
        frameWidth: 16,
        frameHeight: 32,
      });
    }
    // Per-map event files — keyed by map name
    this.load.text("events-spyder_bedroom", "assets/events/spyder_bedroom.yaml");
    this.load.text("events-spyder_downstairs", "assets/events/spyder_downstairs.yaml");
    this.load.text("events-spyder_healing_center", "assets/events/spyder_healing_center.yaml");
    this.load.text("events-spyder_paper_scoop", "assets/events/spyder_paper_scoop.yaml");
    this.load.text("events-spyder_route1", "assets/events/spyder_route1.yaml");
    this.load.text("events-spyder_brideswood", "assets/events/spyder_brideswood.yaml");
    this.load.text("events-spyder_paper_town", "assets/events/spyder_paper_town.yaml");
    this.load.text("events-spyder_cotton_scoop", "assets/events/spyder_cotton_scoop.yaml");
    this.load.text("events-spyder_paper_manor", "assets/events/spyder_paper_manor.yaml");
    this.load.text("events-spyder_paper_daycare", "assets/events/spyder_paper_daycare.yaml");
    this.load.text(
      "events-spyder_paper_rival_downstairs",
      "assets/events/spyder_paper_rival_downstairs.yaml",
    );
    this.load.text(
      "events-spyder_paper_rival_bedroom",
      "assets/events/spyder_paper_rival_bedroom.yaml",
    );
    this.load.text(
      "events-spyder_paper_rival_office",
      "assets/events/spyder_paper_rival_office.yaml",
    );
    this.load.text("events-spyder_route2", "assets/events/spyder_route2.yaml");
    this.load.text("events-spyder_citypark", "assets/events/spyder_citypark.yaml");
    this.load.text("events-spyder_route3", "assets/events/spyder_route3.yaml");
    this.load.text("events-spyder_mansion", "assets/events/spyder_mansion.yaml");
    this.load.text("events-spyder_mansion_basement", "assets/events/spyder_mansion_basement.yaml");
    this.load.text("events-spyder_mansion_top", "assets/events/spyder_mansion_top.yaml");
    this.load.text("events-spyder_route4", "assets/events/spyder_route4.yaml");
    this.load.text("events-spyder_routeA", "assets/events/spyder_routeA.yaml");
    this.load.text("events-spyder_timber_town", "assets/events/spyder_timber_town.yaml");
    this.load.text("events-spyder_timber_center", "assets/events/spyder_timber_center.yaml");
    this.load.text("events-spyder_timber_cafe", "assets/events/spyder_timber_cafe.yaml");
    this.load.text("events-spyder_timber_scoop", "assets/events/spyder_timber_scoop.yaml");
    this.load.text("events-spyder_route5", "assets/events/spyder_route5.yaml");
    this.load.text("events-spyder_route6", "assets/events/spyder_route6.yaml");
    this.load.text("events-spyder_leather_town", "assets/events/spyder_leather_town.yaml");
    this.load.text("events-spyder_leather_center", "assets/events/spyder_leather_center.yaml");
    this.load.text("events-spyder_leather_gym", "assets/events/spyder_leather_gym.yaml");
    this.load.text("events-spyder_leather_museum", "assets/events/spyder_leather_museum.yaml");
    this.load.text("events-spyder_leather_shaft1", "assets/events/spyder_leather_shaft1.yaml");
    this.load.text("events-spyder_leather_shaft2", "assets/events/spyder_leather_shaft2.yaml");
    this.load.text("events-spyder_flower_city", "assets/events/spyder_flower_city.yaml");
    this.load.text("events-spyder_flower_center", "assets/events/spyder_flower_center.yaml");
    this.load.text("events-spyder_flower_petshop", "assets/events/spyder_flower_petshop.yaml");
    this.load.text("events-spyder_flower_house1", "assets/events/spyder_flower_house1.yaml");
    this.load.text("events-spyder_flower_house2", "assets/events/spyder_flower_house2.yaml");
    this.load.text("events-spyder_flower_scoop", "assets/events/spyder_flower_scoop.yaml");
    this.load.text("events-spyder_dojo1", "assets/events/spyder_dojo1.yaml");
    this.load.text("events-spyder_dojo2", "assets/events/spyder_dojo2.yaml");
    this.load.text("events-spyder_dojo3", "assets/events/spyder_dojo3.yaml");
    this.load.text("events-spyder_dojo4", "assets/events/spyder_dojo4.yaml");
    this.load.text("events-spyder_candy_town", "assets/events/spyder_candy_town.yaml");
    this.load.text("events-spyder_candy_port", "assets/events/spyder_candy_port.yaml");
    this.load.text("events-spyder_candy_inn1", "assets/events/spyder_candy_inn1.yaml");
    this.load.text("events-spyder_candy_inn2", "assets/events/spyder_candy_inn2.yaml");
    this.load.text("events-spyder_candy_cafe", "assets/events/spyder_candy_cafe.yaml");
    this.load.text("events-spyder_candy_center", "assets/events/spyder_candy_center.yaml");
    this.load.text("events-spyder_candy_hospital1", "assets/events/spyder_candy_hospital1.yaml");
    this.load.text("events-spyder_candy_hospital2", "assets/events/spyder_candy_hospital2.yaml");
    this.load.text("events-spyder_candy_hospital3", "assets/events/spyder_candy_hospital3.yaml");
    this.load.text("events-spyder_greenwash", "assets/events/spyder_greenwash.yaml");
    this.load.text("events-spyder_greenwash_level2", "assets/events/spyder_greenwash_level2.yaml");
    this.load.text("events-spyder_greenwash_level3", "assets/events/spyder_greenwash_level3.yaml");
    this.load.text(
      "events-spyder_greenwash_greenhouse",
      "assets/events/spyder_greenwash_greenhouse.yaml",
    );
    this.load.text("events-spyder_cotton_town", "assets/events/spyder_cotton_town.yaml");
    this.load.text("events-spyder_cotton_house1", "assets/events/spyder_cotton_house1.yaml");
    this.load.text("events-spyder_cotton_house2", "assets/events/spyder_cotton_house2.yaml");
    this.load.text("events-spyder_cotton_cafe", "assets/events/spyder_cotton_cafe.yaml");
    this.load.text("events-spyder_cotton_artshop", "assets/events/spyder_cotton_artshop.yaml");
    this.load.text("events-spyder_cotton_tunnel", "assets/events/spyder_cotton_tunnel.yaml");
    this.load.text("events-spyder_omnichannel1", "assets/events/spyder_omnichannel1.yaml");
    this.load.text("events-spyder_dragons_cave", "assets/events/spyder_dragons_cave.yaml");
    this.load.text("events-spyder_dryads_grove", "assets/events/spyder_dryads_grove.yaml");
    this.load.text("events-spyder_nimrod_bottom", "assets/events/spyder_nimrod_bottom.yaml");
    this.load.text("events-spyder_nimrod_middle", "assets/events/spyder_nimrod_middle.yaml");
    this.load.text("events-spyder_nimrod_top", "assets/events/spyder_nimrod_top.yaml");
    this.load.text("events-spyder_nimrod_room", "assets/events/spyder_nimrod_room.yaml");
    this.load.text("events-spyder_datacenter", "assets/events/spyder_datacenter.yaml");
    this.load.text("events-spyder_routeB", "assets/events/spyder_routeB.yaml");
    this.load.text("events-spyder_routeC", "assets/events/spyder_routeC.yaml");
    this.load.text("events-spyder_diamond_hill", "assets/events/spyder_diamond_hill.yaml");

    this.load.text("start-tuxemon", "assets/events/start_tuxemon.yaml");

    // i18n translations
    this.load.text("i18n-en", "assets/l10n/en_US.po");

    // Dialog box nine-slice border
    this.load.image("dialog-border", "assets/ui/dialog-border.png");

    // Background images used by change_bg image overlay
    this.load.image("choice_gender", "assets/ui/background/choice_gender.png");
    this.load.image("spyder_tumble", "assets/ui/background/spyder_tumble.png");
    this.load.image("spyder_monsters", "assets/ui/background/spyder_monsters.png");
    this.load.image("spyder_morph", "assets/ui/background/spyder_morph.png");
    createGradientBlue(this);
    preloadBubbles(this);

    // Monster battle sprites (64×44 frames)
    this.load.spritesheet("rockitten-battle", "assets/sprites/rockitten-sheet.png", {
      frameWidth: 64,
      frameHeight: 64,
    });
    for (const slug of Object.keys(MONSTERS)) {
      this.load.spritesheet(`${slug}-battle`, `assets/sprites/battle/${slug}-sheet.png`, {
        frameWidth: 64,
        frameHeight: 64,
      });
    }

    preloadMapCharacters(this, this.mapKey);
  }

  create() {
    // Initialize i18n from preloaded PO file
    const poText = this.cache.text.get("i18n-en") as string;
    if (poText) loadPO(poText);

    const mapDef = getMapDef(this.mapKey);
    session.mapKey = this.mapKey;
    session.environment = mapDef.environment ?? "grass";
    session.inside = mapDef.inside ?? false;
    session.locationType = mapDef.locationType ?? "";
    const map = this.make.tilemap({ key: mapDef.jsonKey });
    session.mapMeta = readMapMeta(map.properties);

    const tilesets = mapDef.tilesets.map((t) => map.addTilesetImage(t.name, t.imageKey)!);

    this.collision = buildCollision(this.cache.tilemap.get(mapDef.jsonKey).data as TiledMap);

    // Create tile layers — pass all tilesets so any layer can use any tile.
    // A layer named "Above Player" (any case) draws above the player; a
    // layer named "Ground" is remembered for grass-encounter tile lookups.
    for (const layerData of map.layers) {
      const layer = map.createLayer(layerData.name, tilesets)!;
      if (layerData.name.toLowerCase() === "above player") {
        layer.setDepth(10);
      }
    }

    // Player — use the session template to pick the spritesheet
    const playerTexture = session.player.template;
    this.player = this.add.sprite(0, 0, playerTexture, FACING_FRAMES[this.spawnFacing]);
    this.player.setDepth(5);

    drawLook(this.player, playerTexture, this.spawnFacing);
    restorePlayerBubble(this.player);

    this.drawWalkers();

    // Camera: always follow the player, matching upstream Tuxemon's behaviour
    // (upstream/tuxemon/camera/camera.py). `setBounds` clamps scroll at map
    // edges; for maps smaller than the viewport in some dimension Phaser
    // anchors the map flush against the clamped edge and fills the rest of
    // the viewport with the camera background colour (black, set below).
    const cam = this.cameras.main;
    followPlayer(cam, this.player);
    cam.setBounds(0, 0, map.widthInPixels, map.heightInPixels);

    // Reset background colour (change_bg* sets it during cutscenes) and fade in
    this.cameras.main.setBackgroundColor(0x000000);
    this.cameras.main.fadeIn(300, 0, 0, 0);

    // Input
    this.cursors = this.input.keyboard!.createCursorKeys();

    // A held key is one press, as upstream. The browser repeats it.
    const press = (event: KeyboardEvent) => {
      if (!event.repeat) this.interactPressed = true;
    };
    this.input.keyboard!.on("keydown-SPACE", press);
    this.input.keyboard!.on("keydown-Z", press);

    // Shortcuts for development. Players must not reach them by a stray key press.
    if (import.meta.env.DEV) {
      // Debug: press C to force a combat encounter
      this.input.keyboard!.on("keydown-C", () => {
        if (!this.inCombat) this.startCombat();
      });

      // Debug: press P to launch a math problem
      this.input.keyboard!.on("keydown-P", () => {
        if (!this.inCombat) this.startMathProblem();
      });

      // Debug: press V to launch a sample cutscene
      this.input.keyboard!.on("keydown-V", () => {
        if (!this.inCombat) this.startCutscene();
      });
    }

    // Pause menu
    this.input.keyboard!.on("keydown-ESC", () => {
      if (
        !this.inCombat &&
        !this.eventEngine.blocking &&
        !this.controlsState.locked &&
        !this.teleporting
      ) {
        this.scene.pause();
        this.scene.launch("PauseMenuScene");
      }
    });

    // Event engine — load per-map YAML events by naming convention
    const eventsYaml = this.cache.text.get(`events-${this.mapKey}`) as string | undefined;
    const events = eventsYaml ? loadEventsFromYaml(eventsYaml) : [];
    this.eventEngine = new EventEngine(events);
    if (this.isArrival) this.leaveClosedTile(events);

    debugBridge.setScene(this);
    debugBridge.emit("scene_started", { scene: "OverworldScene" });

    onSceneEvent(this, "resume", (_: unknown, data?: { message?: string }) => {
      debugBridge.setScene(this);
      if (data?.message) this.eventEngine.showText(data.message);
    });

    this.events.once("shutdown", () => {
      debugBridge.emit("scene_stopped", { scene: "OverworldScene" });
    });

    // Note: we used to auto-launch CutsceneScene/start_tuxemon.yaml here for
    // brand-new players, but STORY-0194 moved that handoff to TitleScene's
    // "New Game" button (which now pre-sets scenario/gender/race and teleports
    // straight to spyder_bedroom). start_tuxemon.yaml is still in the repo,
    // it's just unreachable from the new boot path. STORY-0198 will remove it.
  }

  getDebugState(): Record<string, unknown> {
    const { tileX, tileY, facing, step } = this.playerWalker;
    const cam = this.cameras.main;
    return {
      mapKey: this.mapKey,
      player: {
        tileX,
        tileY,
        facing,
        isMoving: step !== undefined,
        pixelX: this.player.x,
        pixelY: this.player.y,
        texture: this.player.texture.key,
      },
      // Exposed for the indoor-camera-follow QA harness (STORY-0209) to assert
      // the player tile is inside the visible viewport. Cheap to include.
      camera: {
        scrollX: cam.scrollX,
        scrollY: cam.scrollY,
        width: cam.width,
        height: cam.height,
      },
      npcs: [...this.npcs.values()].map((npc) => ({
        slug: npc.slug,
        tileX: npc.tileX,
        tileY: npc.tileY,
        facing: npc.facing,
      })),
      blocking: this.eventEngine.blocking || this.controlsState.locked,
    };
  }

  // --- DebugCommandHandler ---

  debugSetInteract(): void {
    this.interactPressed = true;
  }

  debugFace(direction: Direction): void {
    this.playerWalker.facing = direction;
  }

  debugSelectChoice(index: number): void {
    this.pendingChoiceOverride = index;
  }

  debugIsBlocking(): boolean {
    return this.eventEngine.blocking || this.controlsState.locked;
  }

  debugWalkTo(tileX: number, tileY: number, facing?: Direction): Promise<void> {
    if (this.debugWalk) return Promise.reject(new Error("a debug walk is already in progress"));
    return new Promise((resolve, reject) => {
      this.debugWalk = { type: "walk_to", goal: { x: tileX, y: tileY }, facing, resolve, reject };
    });
  }

  debugWalkStep(dir: Direction): Promise<{ tileX: number; tileY: number }> {
    if (this.debugWalk) return Promise.reject(new Error("a debug walk is already in progress"));
    return new Promise((resolve) => {
      this.debugWalk = { type: "walk_step", dir, isStarted: false, resolve };
    });
  }

  private updateDebugWalk(walk: DebugWalk): void {
    const player = this.playerWalker;
    switch (walk.type) {
      case "walk_to": {
        const status = walkTowards(this.surroundings(), player, walk.goal);
        if (status === "walking") return;
        this.debugWalk = undefined;
        if (status === "no_path") {
          const { tileX, tileY } = player;
          const { x, y } = walk.goal;
          walk.reject(new Error(`walkTo: no path from (${tileX},${tileY}) to (${x},${y})`));
          return;
        }
        if (walk.facing) player.facing = walk.facing;
        walk.resolve();
        return;
      }
      case "walk_step":
        if (player.step) return;
        if (!walk.isStarted) {
          walk.isStarted = true;
          if (startStep(this.surroundings(), player, walk.dir)) return;
        }
        this.finishDebugWalk();
    }
  }

  /** End the debug walk where the player is now. */
  private finishDebugWalk(): void {
    const walk = this.debugWalk;
    this.debugWalk = undefined;
    if (walk?.type === "walk_to") walk.resolve();
    if (walk?.type === "walk_step") walk.resolve(this.playerTile());
  }

  /** Put the player on a tile without a scene restart, so that events keep their state. */
  debugPlacePlayer(tileX: number, tileY: number): void {
    placeWalker(this.playerWalker, { x: tileX, y: tileY });
  }

  /** Runs in one call, so no event or NPC can act while the player is on a probe tile. */
  debugProbeMoves(framesPerSecond: number): ProbedMoves {
    const framesPerTile = Math.ceil(framesPerSecond / WALK_SPEED);
    const { npcs, playerWalker } = this;
    this.npcs = new Map();
    this.playerWalker = { ...playerWalker };
    const target: ProbeTarget = {
      width: this.collision.width,
      height: this.collision.height,
      place: (tileX, tileY) => this.debugPlacePlayer(tileX, tileY),
      tile: () => this.playerTile(),
      position: () => walkerPosition(this.playerWalker),
      runFrame: (held) => {
        const hasArrived = this.advancePlayer(1 / framesPerSecond, held);
        this.moveByKeys(held, false, hasArrived);
      },
    };
    const probed = probeMoves(target, framesPerTile);
    this.npcs = npcs;
    this.playerWalker = playerWalker;
    this.pushDir = undefined;
    return probed;
  }

  update(_time: number, delta: number) {
    if (this.inCombat) return;

    // Same order as upstream: a step ends, the events of the tile see it, then the next step starts.
    // So an event that takes control holds the player on its tile.
    const seconds = delta / 1000;
    const held = DIRECTIONS.filter((dir) => this.cursors[dir].isDown);
    const stepSpeed = this.playerWalker.step?.speed;
    const hasArrived = this.advancePlayer(seconds, held);
    for (const npc of this.npcs.values()) advanceStep(this.surroundings(), npc, seconds);
    const hasPushed = this.pushDir !== undefined && this.pushDir !== held[held.length - 1];

    const { tileX, tileY } = this.playerWalker;
    if (tileX !== this.lastTileX || tileY !== this.lastTileY) {
      debugBridge.emit("player_moved", {
        fromX: this.lastTileX,
        fromY: this.lastTileY,
        toX: tileX,
        toY: tileY,
      });
      this.lastTileX = tileX;
      this.lastTileY = tileY;
    }
    const ctx: EventContext = {
      scene: this,
      session,
      player: this.playerWalker,
      variables: session.player.gameVariables,
      interactPressed: this.interactPressed,
      playerMoved: hasArrived,
      stepSpeed,
      playerPushed: hasPushed,
      npcs: this.npcs,
      controls: this.controlsState,
      collision: this.collision,
      debugChoiceOverride: this.pendingChoiceOverride,
      addEvents: (events) => this.eventEngine.mergeEvents(events),
    };

    this.eventEngine.update(ctx, seconds);
    if (!this.teleporting && this.scene.isActive("PictureScene")) this.scene.stop("PictureScene");

    // Tick any debug-driven actions (e.g. QA-spawned pathfind_to_char)
    if (this.debugActions.length > 0) {
      this.debugActions = this.debugActions.filter((entry) => {
        entry.action.update(ctx, seconds);
        if (entry.action.done) {
          entry.action.cleanup(ctx);
          entry.resolve();
          return false;
        }
        return true;
      });
    }

    const isBlocked =
      this.debugIsBlocking() ||
      this.teleporting ||
      this.controlsState.pendingTeleport !== undefined;
    this.pushDir = undefined;
    if (isBlocked) this.finishDebugWalk();
    else if (this.debugWalk) this.updateDebugWalk(this.debugWalk);
    else this.moveByKeys(held, this.cursors.shift.isDown, hasArrived);
    this.drawWalkers();

    // Clear per-frame input
    this.interactPressed = false;
    this.pendingChoiceOverride = undefined;

    // Teleport request from an action (e.g. transition_teleport)?
    if (this.controlsState.pendingTeleport && !this.teleporting) {
      this.beginTeleport(this.controlsState.pendingTeleport);
    }
  }

  private beginTeleport(teleport: PendingTeleport) {
    this.teleporting = true;

    const picture = shownPicture(this);
    if (picture) this.scene.launch("PictureScene", picture);

    const durationMs = Math.max(1, Math.round(teleport.duration * 1000));
    this.cameras.main.fadeOut(durationMs, 0, 0, 0);
    // Use the scene timer rather than the camera event — see CutsceneScene.beginTeleport.
    this.time.delayedCall(durationMs, () => {
      this.scene.restart({
        mapKey: teleport.mapKey,
        spawnTileX: teleport.tileX,
        spawnTileY: teleport.tileY,
        spawnFacing: teleport.facing,
        isArrival: true,
      } satisfies OverworldInitData);
    });
  }

  private surroundings(): Surroundings {
    return { collision: this.collision, walkers: [this.playerWalker, ...this.npcs.values()] };
  }

  /** Returns true when the player gets to a tile. */
  private advancePlayer(seconds: number, held: Direction[]): boolean {
    const player = this.playerWalker;
    // Upstream drops a step whose key is up before the first frame of movement: the player only turns.
    if (held.length === 0 && player.step === this.keyStep && player.step?.progress === 0) {
      player.step = undefined;
    }
    return advanceStep(this.surroundings(), player, seconds);
  }

  /** Start the next step. A key that is let go or changed in mid-step lets that step finish. */
  private moveByKeys(held: Direction[], isRunning: boolean, hasArrived: boolean): void {
    const dir = held[held.length - 1];
    if (!dir || this.playerWalker.step) return;
    // As upstream, the first step after a stop is always a walk.
    const speed = isRunning && hasArrived ? RUN_SPEED : WALK_SPEED;
    if (startStep(this.surroundings(), this.playerWalker, dir, speed)) {
      this.keyStep = this.playerWalker.step;
    } else {
      this.pushDir = dir;
    }
  }

  /** Old saves can hold a place that is now solid, and doors to an unfinished map can miss it. */
  private leaveClosedTile(events: EventDef[]): void {
    const { tileX, tileY, facing } = this.playerWalker;
    const isMap = (mapKey: string) =>
      mapKey in MAP_REGISTRY && !(this.isLoaded && mapKey === CUT_OFF_MAP);
    const tile = rescueTile(this.collision, events, { x: tileX, y: tileY }, isMap);
    if (tile.x === tileX && tile.y === tileY) return;
    console.warn(
      `${this.mapKey}: no way out from ${tileX},${tileY}, so moved to ${tile.x},${tile.y}`,
    );
    placeWalker(this.playerWalker, tile);
    updateSaveLocation(this.mapKey, tile.x, tile.y, facing);
    saveGame();
  }

  private drawWalkers(): void {
    // A scene can hide the player, and then there may be no picture to animate.
    drawWalker(this.player, this.playerWalker, this.player.visible ? "walk" : undefined);
    for (const npc of this.npcs.values()) {
      const animation = `npc-walk-${getNpc(npc.slug)?.spritesheet}`;
      // These animations do not exist until the picture has loaded.
      const canTurn = npcHasFacings(npc.slug) && this.anims.exists(`${animation}-${npc.facing}`);
      drawWalker(npc.sprite, npc, canTurn ? animation : undefined);
    }
  }

  private playerTile() {
    const { tileX, tileY } = this.playerWalker;
    return { tileX, tileY };
  }

  /** Save where the player stands, as the pause menu's Save does upstream. */
  saveHere(): boolean {
    const { tileX, tileY, facing } = this.playerWalker;
    updateSaveLocation(this.mapKey, tileX, tileY, facing);
    return saveGame();
  }

  private startMathProblem() {
    this.inCombat = true; // reuse flag to block other interactions

    this.scene.pause();
    this.scene.launch("MathProblemScene");

    this.scene.get("MathProblemScene").events.once("shutdown", () => {
      this.inCombat = false;
    });
  }

  private startCutscene() {
    this.inCombat = true;

    this.scene.pause();
    this.scene.launch("CutsceneScene", {
      yamlKey: "start-tuxemon",
      callerScene: "OverworldScene",
    });

    this.scene.get("CutsceneScene").events.once("shutdown", () => {
      this.inCombat = false;
    });
  }

  debugStartCombat(): void {
    this.startCombat();
  }

  debugSpawnBattle(
    playerSlug: string,
    enemySlug: string,
    playerLevel = 5,
    enemyLevel = 5,
    environment?: string,
  ): void {
    const playerMonster = Monster.spawn(playerSlug, playerLevel);
    const enemyMonster = Monster.spawn(enemySlug, enemyLevel);

    this.inCombat = true;

    this.scene.pause();
    this.scene.launch("CombatScene", {
      playerMonster,
      enemyMonster,
      party: [playerMonster],
      inventory: session.player.inventory,
      environment,
    });

    this.scene.get("CombatScene").events.once("shutdown", () => {
      this.inCombat = false;
    });
  }

  async debugSpawnNpc(
    slug: string,
    spritesheet: string,
    tileX: number,
    tileY: number,
    facing: Direction = "down",
  ): Promise<void> {
    setNpcSprite(slug, spritesheet);
    await loadCharacterArt(this, slug);
    const action = createAction("create_npc", [slug, String(tileX), String(tileY), facing]);
    action.start(this.buildDebugContext());
  }

  debugPathfindNpc(slug: string, target: string): Promise<void> {
    return new Promise((resolve) => {
      const action = createAction("pathfind_to_char", [slug, target]);
      action.start(this.buildDebugContext());
      if (action.done) {
        resolve();
        return;
      }
      this.debugActions.push({ action, resolve });
    });
  }

  debugFaceNpc(slug: string, direction: Direction): void {
    const action = createAction("char_face", [slug, direction]);
    action.start(this.buildDebugContext());
  }

  debugRemoveNpc(slug: string): boolean {
    const npc = this.npcs.get(slug);
    if (!npc) return false;
    npc.sprite.destroy();
    this.npcs.delete(slug);
    return true;
  }

  debugSetPlayerVisible(visible: boolean): void {
    this.player.setVisible(visible);
  }

  private buildDebugContext(): EventContext {
    return {
      scene: this,
      session,
      player: this.playerWalker,
      variables: session.player.gameVariables,
      interactPressed: false,
      playerMoved: false,
      npcs: this.npcs,
      controls: this.controlsState,
      collision: this.collision,
      addEvents: (events) => this.eventEngine.mergeEvents(events),
    };
  }

  private startCombat() {
    const lead = getLeadMonster(session.player.monsters);
    if (!lead) return; // no usable monsters

    const table = getEncounterTable(this.mapKey);
    if (!table) return; // no encounters on this map

    this.inCombat = true;

    const { slug: enemySlug, level: enemyLevel } = rollEncounter(
      table,
      isDaytime(session.timeStage),
    );
    const enemyMonster = Monster.spawn(enemySlug, enemyLevel);
    debugBridge.emit("encounter_started", { monster: enemySlug, level: enemyLevel });

    this.scene.pause();
    this.scene.launch("CombatScene", {
      playerMonster: lead,
      enemyMonster,
      party: session.player.monsters,
      inventory: session.player.inventory,
      // Use the live `session.environment` — passive map events like route2's
      // Environment Day/Night (STORY-0222) override the static `mapDef`
      // default. Reading from `mapDef` here would ignore the override.
      environment: session.environment,
    });

    // Listen for combat scene to stop, then handle post-combat
    this.scene.get("CombatScene").events.once("shutdown", () => {
      this.inCombat = false;

      // Check for whiteout — all party monsters fainted
      const allFainted = session.player.monsters.every((m) => m.fainted);
      if (allFainted) {
        this.triggerWhiteout();
      }
    });
  }

  triggerWhiteout() {
    // Heal all party monsters to full
    for (const m of session.player.monsters) {
      m.currentHp = m.maxHp;
    }

    // Teleport to faint location if set
    const ft = session.faintTeleport;
    if (ft) {
      this.scene.restart({
        mapKey: ft.mapKey,
        spawnTileX: ft.tileX,
        spawnTileY: ft.tileY,
      } satisfies OverworldInitData);
    }
  }
}
