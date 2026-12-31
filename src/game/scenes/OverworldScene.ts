import { Scene } from "phaser";
import { Monster, getLeadMonster } from "../model/Monster";
import { EventEngine } from "../event/engine";
import { session } from "../session";
import { countStep } from "../model/steps";
import type {
  Direction,
  EventAction,
  EventContext,
  EventDef,
  NpcState,
  PendingTeleport,
} from "../event/types";
import { createAction } from "../event/registry";
import { loadCharacterArt } from "../event/characterArt";
import { PLAYER_SPRITE_TEMPLATES, getNpc, npcHasFacings, setNpcSprite } from "../data/npcs";
import { getMapEntry, isKnownMap, readMapProperties } from "../data/maps";
import { getLoadedMap, loadMap, loadAhead, tilemapKey, tilesetTexture } from "../world/mapFiles";
import { preloadMap } from "./MapWaitScene";
import { MONSTERS } from "../data/monsters";
import { isDaytime } from "../clock";
import { getEncounterTable, rollEncounter } from "../data/encounters";
import { FACING_FRAMES } from "../event/actions/charFace";
import {
  createGradientBlue,
  showPicture,
  shownPicture,
  type FullScreenPicture,
} from "../event/actions/changeBgShared";
import { preloadBubbles, restorePlayerBubble } from "../event/actions/setBubble";
import { drawLook, restoreLook } from "../event/playerLook";
import { loadPO } from "../i18n";
import { followPlayer } from "../event/actions/cameraPosition";
import {
  DIRECTIONS,
  buildCollision,
  neighbor,
  openObstacle,
  type Collision,
  type Tile,
} from "../world/collision";
import {
  SWIMMER,
  battleEnvironment,
  hasSurfboard,
  mayEnterWater,
  settleInWater,
  withoutShutDoors,
} from "../world/water";
import {
  RUN_SPEED,
  WALK_SPEED,
  advanceStep,
  continueWalk,
  placeWalker,
  restTile,
  startStep,
  walkTowards,
  walkerPosition,
  type Step,
  type Surroundings,
  type Walker,
} from "../world/walker";
import type { ItemDef } from "../item/item";
import { toolActions, type FacingTile } from "../item/tool";
import { preloadWindowArt } from "../event/ui/window";
import { debugBridge, type DebugCommandHandler, type DebugStateProvider } from "../debug";
import { probeMoves, type ProbedMoves, type ProbeTarget } from "../moveProbe";
import { consumeSavedLocation, saveGame, type SavedLocation } from "../save";
import { onFocusLost, onSceneEvent } from "../sceneEvents";
import { onInteractKey } from "../ui/keys";
import {
  exitTiles,
  leaveClosedParts,
  leaveOmnichannel,
  rescueTile,
  waysBack,
} from "../world/rescue";
import { updateWander } from "../world/wander";
import { WalkKeys } from "../world/walkKeys";
import { createMapLayers, sortByFeet } from "../world/drawOrder";
import { fadeIn, fadeOut, type Arrival } from "../world/mapFade";
import { animateTilesBehindMenus } from "../world/tileAnimation";

const TILE_SIZE = 16;

const DEFAULT_MAP = "starter";
const DEFAULT_SPAWN = { tileX: 10, tileY: 7, facing: "down" as Direction };

const LEATHER_TOWN_GATE = { mapKey: "spyder_leather_town", tileX: 38, tileY: 32, facing: "left" };

/** On foot nobody gets from the garden's door past the water and the doorman. */
const TIMBER_TOWN_BANK = {
  mapKey: "spyder_timber_town",
  tileX: 31,
  tileY: 24,
  facing: "down",
};

/**
 * Maps that nobody can reach or leave on foot, and where a save on one goes. Old saves can be in there.
 * Parts of three more maps lead only to Brideswood.
 */
const CUT_OFF_MAPS: Record<string, SavedLocation> = {
  spyder_brideswood: { mapKey: "spyder_paper_town", tileX: 39, tileY: 6, facing: "left" },
  spyder_datacenter: LEATHER_TOWN_GATE,
  spyder_dragonscave: LEATHER_TOWN_GATE,
  spyder_dryadsgrove: LEATHER_TOWN_GATE,
  spyder_routeb: LEATHER_TOWN_GATE,
  spyder_routec: LEATHER_TOWN_GATE,
  spyder_routed: LEATHER_TOWN_GATE,
  spyder_routee: LEATHER_TOWN_GATE,
  spyder_timber_walledgarden1: TIMBER_TOWN_BANK,
  spyder_timber_walledgarden2: TIMBER_TOWN_BANK,
};

/**
 * Where a save goes on. Old ones can be in a place that the player cannot be in, or not leave. A save with the
 * surfboard is never that old, and the water leads to places that nobody gets to on foot.
 */
function placeOfSave(saved: SavedLocation): SavedLocation {
  // Its doors in the town are held back until STORY-0314.
  const isInGarden = saved.mapKey.startsWith("spyder_timber_walledgarden");
  if (hasSurfboard(session) && !isInGarden) return leaveOmnichannel(saved, session);
  return leaveClosedParts(CUT_OFF_MAPS[saved.mapKey] ?? leavePier(saved), session);
}

/** In Paper Town a sign shuts the pier, so a player there cannot walk away. */
function leavePier(saved: SavedLocation): SavedLocation {
  const { mapKey, tileX, tileY } = saved;
  const isOnPier = mapKey === "spyder_paper_town" && tileX === 4 && tileY === 16;
  return isOnPier ? { ...saved, tileY: 13 } : saved;
}

export interface OverworldInitData {
  mapKey?: string;
  spawnTileX?: number;
  spawnTileY?: number;
  spawnFacing?: Direction;
  /** Move the player if there is no way out from the spawn tile. */
  isArrival?: boolean;
  /** For a journey through a door or by an event. */
  arrival?: Arrival;
  /** Offered to the player if the map does not load. */
  goBack?: OverworldInitData;
  /** Nothing is lost yet if the player goes to the title screen. */
  isNewGame?: boolean;
  /** Covers the map until an event takes it away, as in the bedroom of a new game. */
  picture?: FullScreenPicture;
}

/** A walk that a debug command asked for. It takes the place of the arrow keys. */
type DebugWalk =
  | {
      type: "walk_to";
      goal: { x: number; y: number };
      facing?: Direction;
      avoidDoors: boolean;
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
  sortByFeet(sprite);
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
  private walkKeys!: WalkKeys;
  private collision!: Collision;
  /** The step that a key press started. */
  private keyStep?: Step;
  /** The arrow keys that were down on the last frame. */
  private heldKeys: Direction[] = [];
  /** The direction in which the player pushes against something solid. */
  private pushDir?: Direction;
  /** The player comes from a save or a door, not from a debug command. */
  private isArrival = false;
  private isLoaded = false;
  /** The screen is still black, or getting brighter, after a change of map. */
  private isArriving = false;
  private lastTileX = -1;
  private lastTileY = -1;
  private inCombat = false;
  private interactPressed = false;
  private eventEngine!: EventEngine;
  private npcs = new Map<string, NpcState>();
  /** "x,y" of each tile that leads to another map. */
  private doors = new Set<string>();
  /** The arrow keys that lead back through the door that the player came in by. */
  private waysBack: Direction[] = [];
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
    // After a load, the player starts on the saved tile.
    this.isLoaded = data.mapKey === undefined;
    this.isArrival = data.isArrival ?? this.isLoaded;
    const location = consumeSavedLocation();
    const saved = location && placeOfSave(location);
    this.mapKey = data.mapKey ?? saved?.mapKey ?? DEFAULT_MAP;
    this.spawnTileX = data.spawnTileX ?? saved?.tileX ?? DEFAULT_SPAWN.tileX;
    this.spawnTileY = data.spawnTileY ?? saved?.tileY ?? DEFAULT_SPAWN.tileY;
    this.spawnFacing = data.spawnFacing ?? (saved?.facing as Direction) ?? DEFAULT_SPAWN.facing;
    restoreLook(session.player);
    this.startWalkKeys();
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
    this.heldKeys = [];
  }

  preload() {
    const { goBack, isNewGame } = this.scene.settings.data as OverworldInitData;
    preloadMap(this, this.mapKey, goBack ?? (this.isLoaded || isNewGame ? "title" : undefined));

    // Player sprite templates — all share the same 16×32 frame layout
    for (const template of [...PLAYER_SPRITE_TEMPLATES, SWIMMER]) {
      this.load.spritesheet(template, `assets/sprites/${template}.png`, {
        frameWidth: 16,
        frameHeight: 32,
      });
    }
    this.load.text("start-tuxemon", "assets/events/start_tuxemon.yaml");

    // i18n translations
    this.load.text("i18n-en", "assets/l10n/en_US.po");

    // Dialog box nine-slice border
    this.load.image("dialog-border", "assets/ui/dialog-border.png");
    preloadWindowArt(this);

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
  }

  create() {
    // Initialize i18n from preloaded PO file
    const poText = this.cache.text.get("i18n-en") as string;
    if (poText) loadPO(poText);

    const { tiled, events } = getLoadedMap(this.mapKey);
    const mapProperties = readMapProperties(tiled);
    session.mapKey = this.mapKey;
    // As upstream, the last choice of a map stays. After loading a game there is none yet.
    if (this.isLoaded) session.environment = getMapEntry(this.mapKey).environment;
    session.inside = mapProperties.inside;
    session.locationType = mapProperties.type;
    session.mapMeta = mapProperties;
    const map = this.make.tilemap({ key: tilemapKey(this.mapKey) });

    const tilesets = tiled.tilesets.map((t) => map.addTilesetImage(t.name, tilesetTexture(t))!);

    this.collision = buildCollision(tiled);

    createMapLayers(map, tilesets);
    animateTilesBehindMenus(this, map);

    // Player — use the session template to pick the spritesheet
    const playerTexture = session.player.template;
    this.player = this.add.sprite(0, 0, playerTexture, FACING_FRAMES[this.spawnFacing]);
    drawLook(this.player, playerTexture, this.spawnFacing);
    restorePlayerBubble(this.player);

    this.drawWalkers();

    // The camera follows the player and stops at the edges of the map. In a direction in which the
    // map is smaller than the screen, the bounds are the screen, with the map in the middle.
    const cam = this.cameras.main;
    followPlayer(cam, this.player);
    const width = Math.max(map.widthInPixels, cam.width);
    const height = Math.max(map.heightInPixels, cam.height);
    const [left, top] = [(map.widthInPixels - width) / 2, (map.heightInPixels - height) / 2];
    cam.setBounds(left, top, width, height);

    // Reset background colour (change_bg* sets it during cutscenes) and fade in
    this.cameras.main.setBackgroundColor(0x000000);
    const { arrival, picture } = this.scene.settings.data as OverworldInitData;
    // The picture is above the black of the fade.
    if (picture) showPicture(this, picture.background, picture.picture);
    this.isArriving = arrival !== undefined;
    if (arrival) fadeIn(this, arrival, () => this.finishArrival());
    else this.cameras.main.fadeIn(300, 0, 0, 0);

    // Input
    onInteractKey(this, () => (this.interactPressed = true));

    // Shortcuts for development. Players must not reach them by a stray key press.
    if (import.meta.env.DEV) {
      // Debug: press C to force a combat encounter
      this.input.keyboard!.on("keydown-C", () => {
        if (!this.inCombat && !this.eventEngine.blocking) this.startCombat();
      });

      // Debug: press P to launch a math problem
      this.input.keyboard!.on("keydown-P", () => {
        if (!this.inCombat && !this.eventEngine.blocking) this.startMathProblem();
      });

      // Debug: press V to launch a sample cutscene
      this.input.keyboard!.on("keydown-V", () => {
        if (!this.inCombat && !this.eventEngine.blocking) this.startCutscene();
      });
    }

    // Pause menu
    this.input.keyboard!.on("keydown-ESC", (event: KeyboardEvent) => {
      if (
        !event.repeat && // The key that closed the menu can still be down.
        !this.inCombat &&
        !this.eventEngine.blocking &&
        !this.controlsState.locked &&
        !this.isArriving &&
        !this.teleporting
      ) {
        this.playerWalker.walk = undefined; // As upstream, the menu ends an event's walk.
        this.scene.pause();
        this.scene.launch("PauseMenuScene");
      }
    });

    this.eventEngine = new EventEngine(events);
    this.doors = new Set(exitTiles(events, () => true).map(({ x, y }) => `${x},${y}`));
    if (this.isArrival) this.leaveClosedTile(events);
    settleInWater(session, this.collision, restTile(this.playerWalker));
    this.collision.isWaterOpen = mayEnterWater(session);
    this.waysBack = waysBack(events, restTile(this.playerWalker), this.spawnFacing);
    void loadAhead(this.game, events);
    this.onStateOnTop("TeleporterState");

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
        wanders: npc.wander !== undefined,
      })),
      blocking: this.debugIsBlocking(),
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

  /** True while the arrow keys do not move the player, or an event does. */
  debugIsBlocking(): boolean {
    return (
      this.eventEngine.blocking ||
      this.controlsState.locked ||
      this.isArriving ||
      this.playerWalker.walk !== undefined
    );
  }

  debugWalkTo(tileX: number, tileY: number, facing?: Direction, avoidDoors = false): Promise<void> {
    if (this.debugWalk) return Promise.reject(new Error("a debug walk is already in progress"));
    return new Promise((resolve, reject) => {
      const goal = { x: tileX, y: tileY };
      this.debugWalk = { type: "walk_to", goal, facing, avoidDoors, resolve, reject };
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
        const world = this.surroundings();
        if (walk.avoidDoors) world.walkers.push(...this.doorBlocks());
        const status = walkTowards(world, player, walk.goal);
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

  /** Something that stands on each door, so that a path goes around it. */
  private doorBlocks(): Walker[] {
    return [...this.doors].map((key) => {
      const [tileX, tileY] = key.split(",").map(Number);
      return { tileX, tileY, facing: "down" };
    });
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
    // Not as upstream: a key that is still down after an answer would lead back to the question.
    if (this.eventEngine.asksChoice) this.walkKeys.spend(DIRECTIONS);
    const held = this.walkKeys.readArrows();
    this.letKeysEndWalk(held);
    const stepSpeed = this.playerWalker.step?.speed;
    const hasArrived = this.advancePlayer(seconds, held);
    if (hasArrived) countStep(session);
    for (const npc of this.npcs.values()) advanceStep(this.surroundings(), npc, seconds);
    for (const walker of this.surroundings().walkers) continueWalk(this.surroundings(), walker);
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
      walkKey: this.canUseKeys() ? held[held.length - 1] : undefined,
      stepSpeed,
      playerPushed: hasPushed,
      npcs: this.npcs,
      controls: this.controlsState,
      collision: this.collision,
      debugChoiceOverride: this.pendingChoiceOverride,
      addEvents: (events) => this.eventEngine.mergeEvents(events),
    };

    this.eventEngine.update(ctx, seconds);
    // The events shut the water a frame after the player comes ashore. A held key would lead back in first.
    this.collision.isWaterOpen = mayEnterWater(session);
    this.wander(seconds);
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

    const isBlocked = !this.canUseKeys() || this.playerWalker.walk !== undefined;
    this.pushDir = undefined;
    if (this.isArriving) {
      // A debug walk waits for the picture, as a held key does.
    } else if (isBlocked) this.finishDebugWalk();
    else if (this.debugWalk) this.updateDebugWalk(this.debugWalk);
    else if (!this.isStoppedByTurn(held, ctx)) {
      this.moveByKeys(held, this.walkKeys.isRunning, hasArrived);
    }
    this.drawWalkers();

    // Clear per-frame input
    this.interactPressed = false;
    this.pendingChoiceOverride = undefined;

    // Teleport request from an action (e.g. transition_teleport)?
    if (this.controlsState.pendingTeleport && !this.teleporting) {
      this.beginTeleport(this.controlsState.pendingTeleport);
    }
  }

  private wander(seconds: number): void {
    const rules = {
      isPaused: this.eventEngine.showsText,
      isDoor: ({ x, y }: Tile) => this.doors.has(`${x},${y}`),
    };
    for (const npc of this.npcs.values()) {
      updateWander(this.surroundings(), npc, this.playerWalker, seconds, rules);
    }
  }

  private beginTeleport(teleport: PendingTeleport) {
    this.teleporting = true;
    // The fade gives the map a head start. If this fails, MapWaitScene tries again.
    loadMap(this.game, teleport.mapKey).catch(() => {});

    const picture = shownPicture(this);
    if (picture) this.scene.launch("PictureScene", picture);

    const durationMs = Math.max(1, Math.round(teleport.duration * 1000));
    fadeOut(this, durationMs);
    // Use the scene timer rather than the camera event — see CutsceneScene.beginTeleport.
    this.time.delayedCall(durationMs, () => {
      this.scene.restart({
        mapKey: teleport.mapKey,
        spawnTileX: teleport.tileX,
        spawnTileY: teleport.tileY,
        spawnFacing: teleport.facing,
        isArrival: true,
        arrival: { at: performance.now(), fadeMs: durationMs },
        goBack: teleport.goBack && {
          mapKey: this.mapKey,
          spawnTileX: teleport.goBack.tileX,
          spawnTileY: teleport.goBack.tileY,
          spawnFacing: teleport.goBack.facing,
          isArrival: true,
        },
      } satisfies OverworldInitData);
    });
  }

  /** Call before the map loads, so that a key that comes up in the meantime is up. */
  private startWalkKeys(): void {
    const before = this.teleporting ? this.walkKeys : undefined;
    this.walkKeys = new WalkKeys(this.input.keyboard!.createCursorKeys(), before);
    // Without focus the game does not see a key come up, and the player would walk on.
    onFocusLost(this, () => this.walkKeys.release());
  }

  private finishArrival(): void {
    this.isArriving = false;
    // As upstream, a held key walks on from here. Not as upstream: it does not lead back through the door.
    this.walkKeys.spend(this.waysBack);
  }

  private surroundings(): Surroundings {
    return { collision: this.collision, walkers: [this.playerWalker, ...this.npcs.values()] };
  }

  /** False while a text, a lock or a map change holds the arrow keys. */
  private canUseKeys(): boolean {
    const { locked, pendingTeleport } = this.controlsState;
    const isTravelling = pendingTeleport !== undefined || this.teleporting || this.isArriving;
    return !this.eventEngine.blocking && !locked && !isTravelling;
  }

  /**
   * As upstream: an event's walk ends after the step when an arrow key comes up, or when one is down
   * while the player has to wait. A key that stays down takes over at the goal.
   */
  private letKeysEndWalk(held: Direction[]): void {
    const isReleased = this.heldKeys.some((dir) => !held.includes(dir));
    this.heldKeys = held;
    const player = this.playerWalker;
    const isWaiting = !player.step && held.length > 0;
    if (this.canUseKeys() && (isReleased || isWaiting)) player.walk = undefined;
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

  /** As upstream, events see the player turn before the step begins, and one that takes control stops the step. */
  private isStoppedByTurn(held: Direction[], ctx: EventContext): boolean {
    const player = this.playerWalker;
    const dir = held[held.length - 1];
    if (!dir || player.step || dir === player.facing) return false;
    player.facing = dir;
    this.eventEngine.onTurn({
      ...ctx,
      interactPressed: false,
      playerMoved: false,
      playerPushed: false,
    });
    return !this.canUseKeys() || player.walk !== undefined || player.step !== undefined;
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
    const { tileX, tileY } = this.playerWalker;
    const isMap = (mapKey: string) =>
      isKnownMap(mapKey) && !(this.isLoaded && !hasSurfboard(session) && mapKey in CUT_OFF_MAPS);
    // No event has run yet, so an obstacle that the player opened before is still closed.
    const opened = buildCollision(getLoadedMap(this.mapKey).tiled);
    for (const { type, args } of events.flatMap((event) => event.actions)) {
      if (type === "remove_collision") openObstacle(opened, args[0]);
    }
    opened.isWaterOpen = hasSurfboard(session);
    const doors = withoutShutDoors(opened, events, this.mapKey);
    const tile = rescueTile(opened, doors, { x: tileX, y: tileY }, isMap);
    if (tile.x === tileX && tile.y === tileY) return;
    console.warn(
      `${this.mapKey}: no way out from ${tileX},${tileY}, so moved to ${tile.x},${tile.y}`,
    );
    placeWalker(this.playerWalker, tile);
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

  facingTile(): FacingTile {
    const { x, y } = neighbor(restTile(this.playerWalker), this.playerWalker.facing);
    const npc = [...this.npcs.values()].find(({ tileX, tileY }) => tileX === x && tileY === y);
    return {
      character: npc && { slug: npc.slug, spritesheet: getNpc(npc.slug)?.spritesheet },
      isWater: this.collision.water.has(`${x},${y}`),
    };
  }

  /** Use a sledgehammer, a rod and the like on the tile in front, when the map goes on. */
  useTool(item: ItemDef): void {
    this.eventEngine.runActions(item.slug, toolActions(item, this.facingTile()));
  }

  /** Save where the player stands, as the pause menu's Save does upstream. */
  saveHere(slot: number, screenshot?: string): boolean {
    const { x, y } = restTile(this.playerWalker);
    const location = { mapKey: this.mapKey, tileX: x, tileY: y, facing: this.playerWalker.facing };
    return saveGame(slot, location, screenshot);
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
      const action = createAction("pathfind_to_char", [target, slug]);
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

  /** Runs the events that wait for upstream's state `state`, which is now on top of the map. */
  onStateOnTop(state: string): void {
    this.eventEngine.runUnder(this.buildDebugContext(), state);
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

    const { slug: enemySlug, level: enemyLevel, expModifier } = rollEncounter(table, isDaytime());
    const enemyMonster = Monster.spawn(enemySlug, enemyLevel);
    enemyMonster.expModifier = expModifier;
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
      environment: battleEnvironment(session),
    });

    // Listen for combat scene to stop, then handle post-combat
    this.scene.get("CombatScene").events.once("shutdown", () => {
      this.inCombat = false;
    });
  }
}
