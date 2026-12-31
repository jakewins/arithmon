import type {
  ActionDef,
  ConditionDef,
  EventAction,
  EventContext,
  EventDef,
  OpenScreen,
} from "./types";
import { createAction, createCondition } from "./registry";
import { RunningEvent } from "./running";
import { hasLoseScene, isPartyDefeated } from "./lostBattle";
import { statesOf } from "./conditions/currentState";
import { debugBridge } from "../debug";

// Import conditions and actions to trigger their self-registration
import "./conditions/charFacingTile";
import "./conditions/buttonPressed";
import "./conditions/variableSet";
import "./conditions/charAt";
import "./conditions/charExists";
import "./conditions/charFacingChar";
import "./actions/dialog";
import "./actions/setTuxepedia";
import "./actions/setVariable";
import "./actions/createNpc";
import "./actions/charFace";
import "./actions/lockControls";
import "./actions/unlockControls";
import "./actions/removeNpc";
import "./actions/autosave";
import "./actions/wait";
import "./actions/pathfind";
import "./actions/translatedDialogChoice";
import "./actions/changeBg";
import "./actions/changeBgChar";
import "./actions/changeBgMonster";
import "./actions/endCutscene";
import "./actions/setCharAttribute";
import "./actions/setTemplate";
import "./actions/transitionTeleport";
import "./actions/translatedDialog";
import "./actions/screenTransition";
import "./actions/setMonsterHealth";
import "./actions/setMonsterStatus";
import "./actions/setMonsterAttribute";
import "./actions/stepTracker";
import "./actions/setTeleportFaint";
import "./actions/playMusic";
import "./actions/accessPc";
import "./conditions/musicPlaying";
import "./actions/clearVariable";
import "./actions/formatVariable";
import "./actions/addItem";
import "./actions/addMonster";
import "./actions/addTech";
import "./actions/removeMonster";
import "./actions/renamePlayer";
import "./actions/charPosition";
import "./actions/charStop";
import "./actions/charMove";
import "./actions/charRun";
import "./actions/charWander";
import "./actions/pathfindToChar";
import "./actions/playSound";
import "./actions/openJournal";
import "./actions/choiceMonster";
import "./actions/startBattle";
import "./actions/openShop";
import "./conditions/partySize";
import "./conditions/hasItem";
import "./conditions/hasMonster";
import "./conditions/charFacing";
import "./conditions/checkCharParameter";
import "./conditions/battleOutcome";
import "./conditions/battleOutcomeCount";
import "./conditions/charDefeated";
import "./conditions/currentState";
import "./actions/variableMath";
import "./actions/loadYaml";
import "./actions/modifyMoney";
import "./actions/setEconomy";
import "./actions/setBill";
import "./actions/addContacts";
import "./actions/addTracker";
import "./actions/tuneRadio";
import "./conditions/moneyIs";
import "./conditions/billExists";
import "./conditions/tracker";
import "./actions/setLayer";
import "./actions/cameraPosition";
import "./actions/setBubble";
import "./conditions/checkWorld";
// Todo 04: environment and location
import "./actions/setEnvironment";
import "./conditions/environmentIs";
import "./conditions/locationInside";
import "./conditions/locationType";
// Todo 05: monster query and evolution
import "./actions/evolution";
import "./actions/getPlayerMonster";
import "./actions/trading";
import "./actions/daycare";
import "./actions/dojoMethod";
import "./actions/changeTaste";
import "./actions/getPartyMonster";
import "./actions/info";
import "./actions/modifyMonsterBond";
import "./conditions/checkEvolution";
import "./conditions/checkPartyParameter";
// Todo 06: kennel and storage
import "./actions/createKennel";
import "./actions/setKennelVisible";
import "./conditions/hasKennel";
import "./conditions/kennel";
// Todo 07: NPC speech and encounters
import "./actions/charTalk";
import "./actions/randomEncounter";
import "./actions/playMapAnimation";
import "./conditions/charIn";
import "./conditions/charSprite";
// Todo 08: day/night cycle
import "./actions/updateTime";
import "./conditions/timeIs";
// Todo 09: remaining actions and conditions
import "./actions/teleportFaint";
import "./actions/getPendingMoves";
import "./actions/removeTech";
import "./actions/setPartyStatus";
import "./actions/updateTileProperties";
import "./actions/fish";
import "./actions/removeCollision";
import "./actions/playTileAnimation";
import "./conditions/hasTuxepedia";
import "./conditions/checkMaxTech";
import "./conditions/tilePropertyUpdated";
import "./conditions/stepTracker";
import "./conditions/charMoved";
import "./actions/wildEncounter";
import "./actions/randomVariable";
import "./conditions/cooldownDays";
import "./actions/setMission";
// The spyderbite
import "./actions/charPlague";
import "./actions/quarantine";
import "./conditions/partyInfected";
import "./conditions/charHealed";

function needsPress({ conditions }: EventDef): boolean {
  return conditions.some(({ type }) => type === "button_pressed");
}

function locksControls({ actions }: EventDef): boolean {
  return actions.some(({ type }) => type === "lock_controls");
}

/** "Which technique do you want to delete?" */
function asksToForget({ conditions }: EventDef): boolean {
  return conditions.some(({ type }) => type === "check_max_tech");
}

/**
 * Runs the events of one map, as upstream's `eventengine.py`: each frame it checks all events,
 * starts those whose conditions are true and that do not run yet, and steps those that run.
 * Make a new engine for each map. Upstream too drops what still runs when the map changes.
 */
export class EventEngine {
  private events: EventDef[] = [];
  /** Wait for their conditions like other events, but run only once. */
  private inits: EventDef[] = [];
  private running: RunningEvent[] = [];
  private screens: OpenScreen[] = [];
  private reported = new Set<string>();
  private lastEnvironment?: string;

  constructor(events: EventDef[]) {
    this.mergeEvents(events);
  }

  /** Add events, for example from load_yaml. */
  mergeEvents(newEvents: EventDef[]): void {
    for (const def of newEvents) (def.type === "init" ? this.inits : this.events).push(def);
  }

  /** Show a text to the player as an event of its own. */
  showText(text: string): void {
    this.runActions("text", [{ type: "dialog", args: [text] }]);
  }

  /** Run these once, as an event of its own. */
  runActions(name: string, actions: ActionDef[]): void {
    this.running.push(new RunningEvent({ id: -1, name, conditions: [], actions }));
  }

  /** True while a screen of an event holds the keys. */
  get blocking(): boolean {
    return this.screens.some((s) => s.action);
  }

  /**
   * Run the events that wait for this state, while the map stands still below it. Upstream's loop goes on
   * below menus and battles, but only such events have something to do there.
   */
  runUnder(ctx: EventContext, state: string): void {
    const under = { ...ctx, screens: [{ state }] };
    for (const def of this.events) {
      const isWaiting = def.conditions.some(
        (c) => c.operator === "is" && statesOf(c).includes(state),
      );
      if (!isWaiting || this.isRunning(def) || !this.conditionsHold(under, def)) continue;
      const event = new RunningEvent(def);
      event.step(under, 0, (action) => this.actionFor(ctx, def, action));
      if (!event.done) this.running.push(event);
    }
  }

  /** True while a dialog or a choice is open. Characters do not wander then. */
  get showsText(): boolean {
    return this.screens.some(({ state }) => state === "DialogState" || state === "ChoiceState");
  }

  /** True while the player has a question to answer. */
  get asksChoice(): boolean {
    return this.screens.some(({ state }) => state === "ChoiceState");
  }

  update(frame: EventContext, dt: number): void {
    const { environment } = frame.session;
    const ctx: EventContext = {
      ...frame,
      environments: [this.lastEnvironment ?? environment, environment],
    };
    this.lastEnvironment = environment;
    this.stopLostBattles(ctx);

    // A press goes to the top screen only, before any condition is checked. Events see it if
    // nothing is open and nothing is locked.
    const top: OpenScreen | undefined = this.screens[this.screens.length - 1];
    const focused = this.running.find((event) => top?.action && event.currentAction === top.action);
    focused?.handleInput({ ...ctx, hasFocus: true, screens: this.screens }, dt);

    this.startEvents({
      ...ctx,
      interactPressed: ctx.interactPressed && !top,
      screens: this.screens,
    });

    const stepCtx = {
      ...ctx,
      screens: this.screens,
      interactPressed: false,
      debugChoiceOverride: undefined,
    };
    for (const event of this.running) {
      event.step(stepCtx, dt, (def) => this.actionFor(ctx, event.def, def));
    }
    for (const event of this.running) if (event.done) this.tellConditions(ctx, event.def);
    this.running = this.running.filter((event) => !event.done);
  }

  /** The player turned after `update`. Start the events that wait for that, before a step can begin. */
  onTurn(ctx: EventContext): void {
    const turnCtx = { ...ctx, screens: this.screens };
    for (const def of this.events) {
      const seesTurn = def.conditions.some(({ type }) => type === "char_facing");
      if (!seesTurn || this.isRunning(def) || !this.conditionsHold(turnCtx, def)) continue;
      const event = new RunningEvent(def);
      event.step(turnCtx, 0, (action) => this.actionFor(ctx, def, action));
      this.running.push(event);
    }
  }

  private tellConditions(ctx: EventContext, { conditions }: EventDef): void {
    for (const { operator, type, args } of conditions) {
      if (operator === "is") createCondition(type, args).onEventEnd?.(ctx);
    }
  }

  /**
   * The event of a battle that the player just lost ends there, and frees the controls. After `wild_encounter`
   * it goes on as upstream, where the journey hides its texts.
   */
  private stopLostBattles(ctx: EventContext): void {
    // No journey follows if the player stands on the stored tile. Then the trainer can be fought again.
    this.running = this.running.filter(
      (event) => !event.isStopped || isPartyDefeated(ctx.session) || ctx.controls.pendingTeleport,
    );
    for (const event of this.running) {
      const { currentAction } = event;
      if (currentAction?.screen !== "CombatState" || !currentAction.done) continue;
      if (currentAction.isWatched || !isPartyDefeated(ctx.session)) continue;
      if (currentAction.type === "wild_encounter") {
        event.dropTexts();
        continue;
      }
      if (hasLoseScene(event.rest, this.events)) continue;
      event.stop(ctx);
      this.screens = this.screens.filter((s) => s.action && s.action !== currentAction);
      ctx.controls.locked = false;
    }
  }

  private isRunning(def: EventDef): boolean {
    return this.running.some((event) => event.def === def);
  }

  /**
   * A press starts nothing on a frame where another event takes the controls, as a trainer who sees the player
   * does. Upstream starts both, and the text below the lock can never be closed. Nor is a technique forgotten
   * until the trainer has fought: a save can load in front of one, and the list would lie on the battle.
   */
  private startEvents(ctx: EventContext): void {
    const ready = [...this.inits, ...this.events].filter(
      (def) => !this.isRunning(def) && this.conditionsHold(ctx, def),
    );
    const isLocking = ready.some((def) => !needsPress(def) && locksControls(def));
    for (const def of ready) {
      if (asksToForget(def) && (isLocking || ctx.controls.locked)) continue;
      if (needsPress(def)) {
        if (isLocking) continue;
        debugBridge.emit("npc_interact", { npc: def.name });
      }
      this.running.push(new RunningEvent(def));
      if (def.type === "init") this.inits = this.inits.filter((init) => init !== def);
    }
  }

  /** An event without conditions never starts. */
  private conditionsHold(ctx: EventContext, def: EventDef): boolean {
    return (
      def.conditions.length > 0 && def.conditions.every((c) => this.conditionHolds(ctx, def, c))
    );
  }

  /** A condition that fails to run is false, with `is` and with `not`. */
  private conditionHolds(ctx: EventContext, def: EventDef, condDef: ConditionDef): boolean {
    try {
      const result = createCondition(condDef.type, condDef.args).test(ctx, def);
      return condDef.operator === "is" ? result : !result;
    } catch (error) {
      this.report(ctx, def, `condition ${condDef.type}`, error);
      return false;
    }
  }

  /** Undefined for an action that we cannot make. The event stops there, as upstream's does. */
  private actionFor(ctx: EventContext, def: EventDef, action: ActionDef): EventAction | undefined {
    try {
      return createAction(action.type, action.args);
    } catch (error) {
      this.report(ctx, def, `action ${action.type}`, error);
      return undefined;
    }
  }

  /** Log a mistake in the data once. Its event may start again on each frame. */
  private report(ctx: EventContext, def: EventDef, what: string, error: unknown): void {
    const message = `Event "${def.name}" on map "${ctx.session.mapKey}", ${what}: ${error}`;
    if (this.reported.has(message)) return;
    this.reported.add(message);
    console.error(message);
  }
}
