import type { GameSession } from "../session";
import type { Collision } from "../world/collision";
import type { Walker } from "../world/walker";
import type { Wander } from "../world/wander";

export type Direction = "up" | "down" | "left" | "right";

export interface ConditionDef {
  operator: "is" | "not";
  type: string;
  args: string[];
}

export interface ActionDef {
  type: string;
  args: string[];
}

export interface EventDef {
  id: number;
  name: string;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  /** An `init` event runs once each time the player enters the map. */
  type?: "event" | "init";
  conditions: ConditionDef[];
  actions: ActionDef[];
}

export interface EventContext {
  scene: Phaser.Scene;
  session: GameSession;
  player: Walker;
  /** Shortcut for session.player.gameVariables — avoids churn on existing actions. */
  variables: GameVariables;
  interactPressed: boolean;
  /** True on the frame that a step of the player ends. */
  playerMoved: boolean;
  /** The arrow key that is down. Not set while a screen or a lock holds the keys. */
  walkKey?: Direction;
  /** Tiles a second of the step that ended. */
  stepSpeed?: number;
  /** True on the frame that the player stops pushing against something solid. */
  playerPushed?: boolean;
  npcs: Map<string, NpcState>;
  controls: {
    locked: boolean;
    cutsceneDone?: boolean;
    pendingTeleport?: PendingTeleport;
  };
  /** Where characters can walk. Not set in a cutscene without a map. */
  collision?: Collision;
  /** Debug override: when set, the choice action selects this index and confirms. */
  debugChoiceOverride?: number;
  /** Merge additional events into the running engine (used by load_yaml). */
  addEvents?: (events: EventDef[]) => void;
  /** Set by the engine: the battle background as the last frame began, and as this one did. */
  environments?: [string, string];
  /** Set by the engine. True for the action whose screen gets the key presses of this frame. */
  hasFocus?: boolean;
  /** Set by the engine: what is open above the map, the top one last. */
  screens?: OpenScreen[];
}

/** One entry of upstream's state stack, such as DialogState or, for locked controls, SinkState. */
export interface OpenScreen {
  state: string;
  /** The action that opened it. A lock has none, because another event may unlock it. */
  action?: EventAction;
}

export interface PendingTeleport {
  mapKey: string;
  tileX: number;
  tileY: number;
  duration: number;
  facing?: Direction;
  /** For a plain door: where the player stands if the map does not load and they turn back. */
  goBack?: Turnaround;
}

/** The tile behind a character, and the way they came. */
export interface Turnaround {
  tileX: number;
  tileY: number;
  facing: Direction;
}

export interface NpcState extends Walker {
  slug: string;
  sprite: Phaser.GameObjects.Sprite;
  wander?: Wander;
}

export interface GameVariables {
  get(key: string): string | undefined;
  set(key: string, value: string): void;
  has(key: string): boolean;
  remove(key: string): void;
  toRecord(): Record<string, string>;
}

export interface EventCondition {
  type: string;
  test(ctx: EventContext, def: EventDef): boolean;
  /** Called when an event has ended that has this condition with `is`. */
  onEventEnd?(ctx: EventContext): void;
}

export interface EventAction {
  type: string;
  done: boolean;
  /** Upstream's name for the screen that is open while the action runs. It holds the keys. */
  screen?: string;
  /** A battle of two characters. The player did not lose it. */
  isWatched?: boolean;
  /** The rest of the event does not run. */
  endsEvent?: boolean;
  /** `event` is missing if the scene starts the action itself. */
  start(ctx: EventContext, event?: EventDef): void;
  update(ctx: EventContext, dt: number): void;
  cleanup(ctx: EventContext): void;
}

export type ConditionFactory = (args: string[]) => EventCondition;
export type ActionFactory = (args: string[]) => EventAction;
