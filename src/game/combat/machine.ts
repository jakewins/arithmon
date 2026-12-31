import { Monster, PARTY_LIMIT, type LevelUpSummary } from "../model/Monster";
import { isInfected, sneezesOn } from "../model/plague";
import { STRUGGLE, TECHNIQUES, type TechniqueDef } from "../data/techniques";
import { ITEMS } from "../data/items";
import { getItemCount, type Inventory, removeItem } from "../item/inventory";
import { applyItemResult, canUseItem, itemResult, itemResultText } from "../item/use";
import { BOND_FOR_FAINT, BOND_FOR_WIN, FRIENDSHIP_SCROLL } from "../model/bond";
import { levelsGainedByBall, rollCapture } from "./capture";
import { actionSpeed, experienceFor, MAX_LEVEL, prizeFor, rollFlee } from "./formula";
import { executeTechnique } from "./techniqueExecutor";
import {
  afterAction,
  afterHealthChange,
  afterSwap,
  endBonds,
  endTurnStatus,
  getsMuddled,
  hasStatus,
  isTooSmitten,
  itemRefusal,
  lastingStatus,
  losesTurn,
  swapRefusal,
  techniqueRefusal,
  type Hit,
} from "./statusHandler";
import { MONSTERS } from "../data/monsters";
import { MONSTER_SOUNDS, TECHNIQUE_SOUNDS } from "../data/audio";
import { debugBridge } from "../debug";

export type CombatState = "INTRO" | "DECISION" | "ACTION" | "RESOLVE" | "FORCE_SWAP" | "END";
export type PlayerAction =
  | { type: "fight"; technique: string }
  | { type: "run" }
  | { type: "swap"; partyIndex: number }
  | { type: "item"; itemSlug: string; targetIndex: number }
  | { type: "capture"; itemSlug: string };
export type CombatOutcome = "win" | "lose" | "draw" | "fled";

/**
 * One step of a turn. The machine works out a whole turn at once, and puts the monsters back.
 * CombatScene then runs `apply` as it shows `message`, so the screen changes with the words.
 */
export interface CombatEvent {
  type:
    | "intro"
    | "player_attack"
    | "enemy_attack"
    | "faint"
    | "flee_success"
    | "flee_fail"
    | "dp_drain"
    | "swap_out"
    | "swap_in"
    | "xp_gain"
    | "level_up"
    | "bond_loss"
    | "item_used"
    | "item_result"
    | "capture_shake"
    | "capture_success"
    | "capture_fail"
    | "status"
    | "turn_lost";
  /** Empty: nothing to read, go on at once. */
  message: string;
  /** On `level_up`: what the summary screen shows. */
  levelUp?: { monster: Monster; summary: LevelUpSummary };
  /** Call it once. */
  apply?: () => void;
  /** Upstream's names of the sounds and the tune that start with `message`. */
  sounds?: string[];
  music?: string;
}

/** Upstream plays this for a swap and for what a status does. */
const PULSE_SOUND = "sfx_pulse";

export const MAX_DARK_POWER = 5;

/** A battle that the player only watches is a draw after so many turns. Upstream has no end if neither can win. */
const WATCHED_TURNS = 60;

/** By the shake at which the monster broke out. */
const CAPTURE_FAILURES = [
  "Capture failed immediately.",
  "The capture failed.",
  "Not this time! The capture failed.",
  "So close! But the capture failed.",
];

export class CombatMachine {
  player: Monster;
  enemy: Monster;
  readonly enemyParty: Monster[];
  readonly party: Monster[];
  readonly inventory: Inventory;
  readonly isWild: boolean;
  /** Display name for trainer battles (e.g. "Silver"). */
  readonly trainerName: string | null;
  /** Callback invoked on successful capture to add the monster to party/storage. */
  onCapture: ((monster: Monster) => void) | null = null;
  /** The battle ended because the player caught the enemy. */
  caught = false;
  /** Two characters fight, and the computer plays both. `player` is then the monster of the first. */
  isWatched = false;
  /** Who uses the items, for the messages. */
  playerName = "Player";
  /** Diurnal and Nocturnal Tuxeballs depend on it. */
  isDaytime = true;
  /** The hour of the day for techniques that need the sun, or null inside. */
  sunHour: number | null = null;
  state: CombatState = "INTRO";
  outcome: CombatOutcome | null = null;
  /** Turns fought. A refused action or a forced swap is not a turn. */
  turns = 0;
  darkPower: number;
  readonly maxDarkPower: number = MAX_DARK_POWER;
  /** Failed attempts to run. As upstream, they count on in the next battle. */
  runAttempts = 0;
  /** Money for the monsters beaten so far. The trainer pays when all have fainted. */
  prize = 0;
  /** Money that the player's monsters found. It is theirs, however the battle ends. */
  foundMoney = 0;
  /** Hits that come at the end of a later turn. */
  private readonly foreseen: { user: Monster; technique: TechniqueDef; turn: number }[] = [];
  /** By monster: who hurt it, as those share its experience. */
  private readonly attackers = new Map<Monster, Set<Monster>>();
  /** Monsters whose fainting has been told. */
  private readonly fallen = new Set<Monster>();
  /** Monsters that hide in this turn, and what they come back with. */
  private readonly landings: { monster: Monster; landing: TechniqueDef }[] = [];
  /** By monster: the last technique in this turn that hit it. */
  private readonly hits = new Map<Monster, Hit>();
  /** By monster of the other side: the turn in which each technique is ready again. */
  private readonly readyTurns = new Map<Monster, Map<string, number>>();

  constructor(
    player: Monster,
    enemy: Monster,
    party?: Monster[],
    inventory?: Inventory,
    isWild = true,
    enemyParty?: Monster[],
    trainerName?: string,
    initialDarkPower: number = MAX_DARK_POWER,
  ) {
    this.player = player;
    this.enemy = enemy;
    this.enemyParty = enemyParty ?? [enemy];
    this.party = party ?? [player];
    this.inventory = inventory ?? new Map();
    this.isWild = isWild;
    this.trainerName = trainerName ?? null;
    this.darkPower = initialDarkPower;
  }

  canFight(): boolean {
    return this.playerTechniques().some((t) => this.canAfford(t) && !this.techniqueProblem(t));
  }

  /** What the player can choose from: Struggle if the foe's status forbids all others. */
  playerTechniques(): TechniqueDef[] {
    const { techniques } = this.player;
    return techniques.some((t) => !this.techniqueProblem(t)) ? techniques : [STRUGGLE];
  }

  /** Why the player cannot choose the technique now, whatever the Dark Power, or null. */
  techniqueProblem(technique: TechniqueDef): string | null {
    return techniqueRefusal(technique, this.enemy);
  }

  canAfford(technique: TechniqueDef): boolean {
    return !this.paysDarkPower(this.player) || this.darkPower >= technique.dpCost;
  }

  private paysDarkPower(monster: Monster): boolean {
    return monster === this.player && !this.isWatched;
  }

  rechargeDarkPower(): void {
    this.darkPower = this.maxDarkPower;
  }

  intro(): CombatEvent[] {
    const from = this.state;
    this.state = "DECISION";
    debugBridge.emit("combat_state", { from, to: this.state });
    const message = this.trainerName
      ? `${this.trainerName} wants to battle!`
      : `A wild ${this.enemy.name} appeared!`;
    const calls = [callOf(this.enemy), callOf(this.player)];
    // The wild monster calls at once and the player's when it comes out. Trainers' come out together.
    return [
      { type: "intro", message, sounds: this.isWild ? calls.slice(0, 1) : [] },
      { type: "intro", message: "", sounds: this.isWild ? calls.slice(1) : calls },
    ];
  }

  /** Why the player's monster cannot go back now, or null. */
  swapProblem(): string | null {
    return this.state === "FORCE_SWAP" ? null : swapRefusal(this.player);
  }

  /** Check if a party index is valid for swapping to. */
  canSwapTo(partyIndex: number): boolean {
    const target = this.party[partyIndex];
    if (!target) return false;
    if (target === this.player) return false;
    if (target.fainted) return false;
    return this.swapProblem() === null;
  }

  /** Returns true if the party has non-fainted monsters other than the active one. */
  hasSwapTargets(): boolean {
    return this.party.some((m) => m !== this.player && !m.fainted);
  }

  /** The last text of the battle, or null if the events have said it all. */
  endText(): string | null {
    if (this.caught) return null;
    const foe = this.trainerName ?? this.enemy.name;
    switch (this.outcome) {
      case "win": {
        if (!this.trainerName) return `${this.playerName} has won!`;
        const prize = this.prize > 0 ? ` and received $${String(this.prize).padStart(4)}` : "";
        return `${this.playerName} has won${prize}!\n${foe} has been defeated!`;
      }
      case "lose":
        return this.trainerName
          ? `${foe} has won!\n${this.playerName} has been defeated!`
          : `${foe} has won!`;
      case "draw":
        return this.player.fainted ? "All parties have fainted!" : "Nobody has won!";
      default:
        return null;
    }
  }

  /** Work out a turn of a watched battle. */
  watchTurn(): CombatEvent[] {
    return this.submitAction({
      type: "fight",
      technique: this.chooseTechnique(this.player).slug,
    });
  }

  /** Work out a turn. A refused action gives no events. */
  submitAction(action: PlayerAction): CombatEvent[] {
    if (this.state !== "DECISION" || !this.isAllowed(action)) return [];
    this.enter("ACTION");
    const putBack = this.snapshot();
    const events = this.resolveTurn(action);
    putBack();
    debugBridge.emit("combat_action", { action, events });
    return events;
  }

  private isAllowed(action: PlayerAction): boolean {
    switch (action.type) {
      case "fight": {
        const technique = TECHNIQUES[action.technique];
        if (!technique) throw new Error(`Unknown technique: ${action.technique}`);
        return this.canAfford(technique) && !this.techniqueProblem(technique);
      }
      case "run":
        return this.isWild;
      case "swap":
        return this.canSwapTo(action.partyIndex);
      case "item": {
        const target = this.party[action.targetIndex];
        return target && canUseItem(ITEMS[action.itemSlug], target) && !itemRefusal(target);
      }
      case "capture":
        return canUseItem(ITEMS[action.itemSlug], this.enemy, this.isWild);
    }
  }

  private enter(state: CombatState): void {
    debugBridge.emit("combat_state", { from: this.state, to: state });
    this.state = state;
  }

  /** Remember all that a turn can change. The result puts it back. */
  private snapshot(): () => void {
    const { player, enemy, darkPower, foundMoney } = this;
    const monsters = [...this.party, ...this.enemyParty].map((monster) => {
      const { currentHp, status, elements, boosts, isHidden, plague } = monster;
      return { monster, values: { currentHp, status, elements, boosts, isHidden, plague } };
    });
    return () => {
      Object.assign(this, { player, enemy, darkPower, foundMoney });
      for (const { monster, values } of monsters) Object.assign(monster, values);
    };
  }

  /** Add an event for what has just changed. The scene makes the same change again when it shows the event. */
  private tell(events: CombatEvent[], event: CombatEvent): void {
    events.push({ ...event, apply: this.snapshot() });
  }

  /** For the scene, when all events have been shown. */
  leaveBattle(): void {
    for (const monster of [...this.party, ...this.enemyParty]) {
      // First its own types: they decide whether a burn or poison can last.
      monster.elements = MONSTERS[monster.slug].types;
      monster.boosts = {};
      monster.status = lastingStatus(monster);
    }
  }

  /** Items, runs and swaps come before any attack. */
  private resolveTurn(action: PlayerAction): CombatEvent[] {
    const events: CombatEvent[] = [];
    this.hits.clear();
    const enemyTechnique = this.chooseTechnique(this.enemy);
    switch (action.type) {
      case "run":
        if (this.run(events)) return events;
        this.attack(events, this.enemy, enemyTechnique);
        break;
      case "swap":
        this.swap(events, this.party[action.partyIndex]);
        this.attack(events, this.enemy, enemyTechnique);
        break;
      case "item":
        this.useItem(events, action.itemSlug, this.party[action.targetIndex]);
        this.attack(events, this.enemy, enemyTechnique);
        break;
      case "capture":
        events.push(...this.processCaptureAction(action.itemSlug));
        if (this.outcome !== null) return events;
        this.attack(events, this.enemy, enemyTechnique);
        break;
      case "fight": {
        const technique = TECHNIQUES[action.technique];
        const lead =
          actionSpeed(this.player, technique) - actionSpeed(this.enemy, enemyTechnique) ||
          Math.random() - 0.5;
        const turns: [Monster, TechniqueDef][] = [
          [this.player, technique],
          [this.enemy, enemyTechnique],
        ];
        if (lead > 0) turns.reverse();
        for (const [attacker, chosen] of turns) this.attack(events, attacker, chosen);
        break;
      }
    }
    this.lateAttacks(events);
    this.turns++;
    this.endTurn(events);
    return events;
  }

  /** Whoever hides comes back with a hit, and hits foreseen in an earlier turn come true. Both are free. */
  private lateAttacks(events: CombatEvent[]): void {
    for (const { user, technique, turn } of [...this.foreseen]) {
      const isActive = user === this.player || user === this.enemy;
      if (turn === this.turns && isActive) this.attack(events, user, technique, true);
    }
    for (const { monster, landing } of this.landings.splice(0)) {
      monster.isHidden = false;
      this.tell(events, { type: "status", message: "" });
      this.attack(events, monster, landing, true);
    }
  }

  /** As upstream's AI: any technique that is ready, whether the monster is wild or a trainer's. */
  private chooseTechnique(monster: Monster): TechniqueDef {
    return pickAny(this.readyTechniques(monster)) ?? STRUGGLE;
  }

  private readyTechniques(monster: Monster): TechniqueDef[] {
    const isPlayer = monster === this.player;
    const foe = isPlayer ? this.enemy : this.player;
    const readyTurns = this.readyTurns.get(monster);
    return monster.techniques.filter(
      (t) =>
        !techniqueRefusal(t, foe) &&
        (this.paysDarkPower(monster)
          ? this.canAfford(t)
          : this.turns >= (readyTurns?.get(t.slug) ?? 0)),
    );
  }

  private run(events: CombatEvent[]): boolean {
    const used = `${this.player.name} used Run!`;
    if (!rollFlee(this.runAttempts, this.player.level, this.enemy.level)) {
      this.runAttempts++;
      events.push({
        type: "flee_fail",
        message: `${used}\nYour run attempt failed this time.`,
      });
      return false;
    }
    this.runAttempts = 0;
    events.push({ type: "flee_success", message: `${used}\nYou ran away!` });
    this.outcome = "fled";
    this.enter("END");
    return true;
  }

  private swap(events: CombatEvent[], target: Monster): void {
    const go: CombatEvent = {
      type: "swap_out",
      message: `Go ${target.name}!`,
      sounds: [PULSE_SOUND],
    };
    // Upstream leaves the second text out in the first turn.
    const isFirst = this.turns === 0;
    if (!isFirst) this.tell(events, go);
    const leaving = this.player;
    const sent = this.sendOut(target);
    for (const monster of [leaving, target]) afterSwap(monster);
    this.tell(
      events,
      isFirst ? { ...go, type: "swap_in", sounds: [PULSE_SOUND, ...sent.sounds!] } : sent,
    );
    this.checkFaints(events, [leaving, target]);
  }

  /** Put a monster into play. Returns what to tell. */
  private sendOut(target: Monster): CombatEvent {
    const isOurs = this.party.includes(target);
    if (isOurs) this.player = target;
    else this.enemy = target;
    for (const monster of [this.player, this.enemy]) endBonds(monster);
    return {
      type: "swap_in",
      message: `${isOurs ? this.playerName : this.trainerName} sent out ${target.name}!`,
      sounds: [callOf(target)],
    };
  }

  private useItem(events: CombatEvent[], itemSlug: string, target: Monster): void {
    const item = ITEMS[itemSlug];
    const result = itemResult(item, target);
    events.push({
      type: "item_used",
      message: `${this.playerName} used ${item.name}!`,
      // Not part of the turn, so it happens only when it is told.
      apply: () => {
        if (item.consumable) removeItem(this.inventory, item.slug);
      },
    });
    applyItemResult(target, result);
    if (hasStatus(target, "charging")) target.status = null;
    this.tell(events, { type: "item_result", message: itemResultText(result) });
    this.checkHealth(events);
  }

  /** Nothing happens if one of the two has fainted before it. */
  private attack(
    events: CombatEvent[],
    attacker: Monster,
    chosen: TechniqueDef,
    isFree = false,
  ): void {
    const isPlayer = attacker === this.player;
    const defender = isPlayer ? this.enemy : this.player;
    if (attacker.fainted || defender.fainted) return;

    // As upstream, a muddled monster can hit on the chosen one, but not on one that confuses.
    const technique =
      !isFree && getsMuddled(attacker)
        ? pickAny(this.readyTechniques(attacker).filter((t) => !confuses(t)))
        : chosen;
    // Who loses the turn does not pay.
    if (losesTurn(attacker) || !technique) {
      this.tellPages(events, [`${attacker.name} skips the turn!`, ...afterAction(attacker)], {
        type: "turn_lost",
        sounds: [PULSE_SOUND],
      });
      this.checkHealth(events);
      return;
    }

    // Who sneezes loses the technique, and does not pay for it.
    if (isAimedAtFoe(technique) && !isFree && sneezesOn(attacker, defender)) {
      this.sneeze(events, attacker, defender);
      return;
    }

    if (isFree) {
      // Paid for in an earlier part of the battle.
    } else if (this.paysDarkPower(attacker)) {
      this.darkPower -= technique.dpCost;
      this.tell(events, {
        type: "dp_drain",
        message: `${technique.dpCost} Dark Power spent! (${this.darkPower}/${this.maxDarkPower})`,
      });
    } else {
      const readyTurns = this.readyTurns.get(attacker) ?? new Map<string, number>();
      this.readyTurns.set(
        attacker,
        readyTurns.set(technique.slug, this.turns + technique.recharge),
      );
    }

    const { sunHour } = this;
    const isAimed = isAimedAtFoe(technique);
    const isSmitten = isAimed && isTooSmitten(attacker);
    const use = { user: attacker, foe: defender, technique, sunHour, isSmitten };
    const result = executeTechnique(use);
    if (result.hit && isAimed && !defender.isHidden) {
      this.hits.set(defender, { user: attacker, technique });
    }
    if (isPlayer && !this.isWatched) this.foundMoney += result.money;
    if (result.damage) {
      const attackers = this.attackers.get(defender) ?? new Set();
      this.attackers.set(defender, attackers.add(attacker));
    }
    // Upstream is silent on a miss.
    const sound = result.worked && TECHNIQUE_SOUNDS[technique.slug];
    const used = `${attacker.name} used ${technique.name}!`;
    const troubles: string[] = [];
    if (technique !== chosen) {
      const name = attacker.name.toUpperCase();
      troubles.push(`${name} gets muddled and not ${chosen.name.toUpperCase()}!`);
    }
    if (isSmitten) troubles.push(`${attacker.name} is too smitten!`);
    const held =
      result.damage && isInfected(attacker)
        ? [`Ah ... Ah. ${attacker.name.toUpperCase()} held in a sneeze.`]
        : [];
    this.tellPages(
      events,
      [used, ...troubles, ...afterAction(attacker), ...result.texts, ...held],
      {
        type: isPlayer ? "player_attack" : "enemy_attack",
        sounds: sound ? [sound] : undefined,
      },
    );
    this.startLongEffects(events, attacker, technique);
    this.checkHealth(events);
  }

  private startLongEffects(events: CombatEvent[], user: Monster, technique: TechniqueDef): void {
    for (const effect of technique.effects) {
      switch (effect.kind) {
        case "hide":
          this.landings.push({ monster: user, landing: TECHNIQUES[effect.landing] });
          break;
        case "foresight": {
          const hit = { ...technique, power: effect.turns, effects: [{ kind: "damage" as const }] };
          this.foreseen.push({ user, technique: hit, turn: this.turns + effect.turns });
          break;
        }
        case "recharge":
          this.recharge(events, user, technique);
          break;
      }
    }
  }

  /** A turn of waiting less for each other technique. For the player that is a point of Dark Power. */
  private recharge(events: CombatEvent[], user: Monster, technique: TechniqueDef): void {
    const others = user.techniques.filter((t) => t.slug !== technique.slug);
    const readyTurns = this.readyTurns.get(user);
    if (!this.paysDarkPower(user)) {
      for (const { slug } of others) {
        if (readyTurns?.has(slug)) readyTurns.set(slug, readyTurns.get(slug)! - 1);
      }
      return;
    }
    const gained = Math.min(others.length, this.maxDarkPower - this.darkPower);
    if (gained === 0) return;
    this.darkPower += gained;
    this.tell(events, {
      type: "dp_drain",
      message: `${gained} Dark Power back! (${this.darkPower}/${this.maxDarkPower})`,
    });
  }

  /** Our box holds three lines, and upstream can say more in one text. */
  private tellPages(events: CombatEvent[], lines: string[], event: Omit<CombatEvent, "message">) {
    for (const [i, message] of toPages(lines).entries()) {
      this.tell(events, { ...event, message, sounds: i === 0 ? event.sounds : undefined });
    }
  }

  /** What a status does as the health changes, then who has fainted. */
  private checkHealth(events: CombatEvent[]): void {
    for (const monster of [this.player, this.enemy]) {
      const lines = afterHealthChange(monster);
      if (lines.length) this.tellPages(events, lines, { type: "status" });
    }
    this.checkFaints(events);
  }

  /** Upstream says that the technique was lost, though the illness passes each time. */
  private sneeze(events: CombatEvent[], attacker: Monster, defender: Monster): void {
    const type = attacker === this.player ? "player_attack" : "enemy_attack";
    defender.plague = "infected";
    afterAction(attacker);
    this.tell(events, {
      type,
      message: `Ah ... Ahchoo! ${attacker.name} sneezed on ${defender.name}.`,
    });
    const sniffle = `${defender.name.toUpperCase()} begins to sniffle.`;
    this.tell(events, { type, message: `And the technique was lost.\n${sniffle}` });
  }

  /** Tell of the monsters that have fainted since the last check. */
  private checkFaints(events: CombatEvent[], monsters = [this.player, this.enemy]): void {
    for (const monster of monsters) {
      if (!monster.fainted || this.fallen.has(monster)) continue;
      this.fallen.add(monster);
      for (const attackers of this.attackers.values()) attackers.delete(monster);
      const isOurs = this.party.includes(monster);
      const isLast = (isOurs ? this.party : this.enemyParty).every((m) => m.fainted);
      const endMusic = isOurs ? "music_gameover" : "music_win_battle_boss";
      this.tell(events, {
        type: "faint",
        message: `${monster.name} fainted!`,
        sounds: [MONSTER_SOUNDS[monster.slug].faint],
        music: isLast && !this.isWatched ? endMusic : undefined,
      });
      const hasScroll = getItemCount(this.inventory, FRIENDSHIP_SCROLL) > 0;
      if (hasScroll && this.party.includes(monster)) {
        // Not with `tell`: nothing else in this turn depends on it.
        const apply = () => monster.changeBond(BOND_FOR_FAINT);
        events.push({ type: "bond_loss", message: "", apply });
      }
    }
    // After both, so that a monster that falls with its foe gains nothing.
    if (this.enemy.fainted && !this.isWatched) this.reward(events, this.enemy);
  }

  /** Statuses act, then new monsters come in or the battle ends. */
  private endTurn(events: CombatEvent[]): void {
    const isOver = () => [this.party, this.enemyParty].some((side) => side.every((m) => m.fainted));
    if (!isOver()) {
      for (const monster of [this.player, this.enemy]) {
        if (monster.fainted || !monster.status) continue;
        const message = endTurnStatus(monster, this.hits.get(monster));
        this.tell(events, {
          type: "status",
          message: message ?? "",
          sounds: message ? [PULSE_SOUND] : [],
        });
        this.checkHealth(events);
      }
    }

    if (isOver()) {
      const isPlayerOut = this.party.every((m) => m.fainted);
      const isEnemyOut = this.enemyParty.every((m) => m.fainted);
      this.outcome = isPlayerOut && isEnemyOut ? "draw" : isEnemyOut ? "win" : "lose";
      this.enter("END");
      return;
    }
    if (this.enemy.fainted) {
      this.tell(events, this.sendOut(this.enemyParty.find((m) => !m.fainted)!));
    }
    if (this.isWatched) {
      if (this.player.fainted) {
        this.tell(events, this.sendOut(this.party.find((m) => !m.fainted)!));
      }
      if (this.turns >= WATCHED_TURNS) {
        this.outcome = "draw";
        this.enter("END");
        return;
      }
    }
    this.enter(this.player.fainted ? "FORCE_SWAP" : "DECISION");
  }

  /** The player's choice after their monster fainted. It costs no turn. */
  submitForceSwap(partyIndex: number): CombatEvent[] {
    if (this.state !== "FORCE_SWAP" || !this.canSwapTo(partyIndex)) return [];
    const putBack = this.snapshot();
    const events: CombatEvent[] = [];
    this.tell(events, this.sendOut(this.party[partyIndex]));
    putBack();
    this.enter("DECISION");
    debugBridge.emit("combat_action", { action: { type: "swap", partyIndex }, events });
    return events;
  }

  private processCaptureAction(itemSlug: string): CombatEvent[] {
    const item = ITEMS[itemSlug];
    const enemy = this.enemy;
    const message = `${this.playerName} used ${item.name}!\nAttempting capture...`;
    const events: CombatEvent[] = [
      { type: "item_used", message, apply: () => removeItem(this.inventory, itemSlug) },
    ];
    const { success, shakes } = rollCapture(itemSlug, enemy, this.isDaytime);
    for (let i = 0; i < shakes; i++) events.push({ type: "capture_shake", message });
    if (!success) {
      events.push({
        type: "capture_fail",
        message: CAPTURE_FAILURES[shakes - 1],
        sounds: [callOf(enemy)],
      });
      return events;
    }

    const place =
      this.party.length < PARTY_LIMIT ? "has joined the team!" : "has been put in the kennel!";
    events.push({
      type: "capture_success",
      message: `Gotcha!\n${enemy.name} ${place}`,
      apply: () => {
        for (let i = 0; i < levelsGainedByBall(itemSlug); i++) {
          enemy.addXp(enemy.xpToNextLevel - enemy.totalXp);
        }
        enemy.acquire("captured");
        enemy.ball = itemSlug;
        this.onCapture?.(enemy);
      },
    });
    this.outcome = "win";
    this.caught = true;
    this.enter("END");
    return events;
  }

  /** The monsters that hurt the loser and still stand share its experience. */
  private reward(events: CombatEvent[], loser: Monster): void {
    const winners = this.party.filter((m) => this.attackers.get(loser)?.has(m));
    // A second check in the same turn must not pay again.
    this.attackers.delete(loser);
    if (winners.length === 0) return;
    if (!this.isWild) this.prize += prizeFor(loser) * winners.length;

    const lines: string[] = [];
    const summaries: CombatEvent[] = [];
    const gains: (() => void)[] = [];
    for (const winner of winners) {
      const xp = experienceFor(loser, winner, winners.length);
      const { gained, levelUps, summary } = previewWin(winner, loser, xp);
      lines.push(`${winner.name} gains ${winner.level < MAX_LEVEL ? xp : 0}xp`);
      const learned = levelUps.flatMap((l) => l.newMoves).map((m) => m.name);
      if (learned.length) lines.push(`${winner.name} learned technique ${learned.join(", ")}!`);
      summaries.push({
        type: "level_up",
        message: "",
        levelUp: summary ? { monster: winner, summary } : undefined,
      });
      gains.push(() => {
        winner.trainAgainst(loser);
        if (winner.addXp(gained).summary) winner.hasNewLevel = true;
        winner.changeBond(BOND_FOR_WIN);
        debugBridge.emit("xp_gained", { monster: winner.slug, xp });
        for (const { newLevel, newMoves, oldStats, newStats } of levelUps) {
          const level = { monster: winner.slug, level: newLevel, oldStats, newStats };
          debugBridge.emit("level_up", level);
          for (const { slug } of newMoves) {
            debugBridge.emit("move_learned", { monster: winner.slug, move: slug });
          }
        }
      });
    }
    // Upstream tells all in one text. Our box holds three lines.
    const pages: CombatEvent[] = [];
    for (let i = 0; i < lines.length; i += 3) {
      pages.push({ type: "xp_gain", message: lines.slice(i, i + 3).join("\n") });
    }
    // The bar fills and the level changes with the text, as upstream.
    pages[0].apply = () => gains.forEach((gain) => gain());
    events.push(...pages);
    // Not with `tell`: nothing else in this turn depends on it.
    events.push(...summaries);
  }
}

function pickAny<T>(list: T[]): T | undefined {
  return list[Math.floor(Math.random() * list.length)];
}

function confuses({ effects }: TechniqueDef): boolean {
  return effects.some((e) => e.kind === "status" && e.status === "confused");
}

const AT_FOE = ["damage", "splash", "multi", "sacrifice", "passOn", "scope"];

function isAimedAtFoe({ effects }: TechniqueDef): boolean {
  return effects.some(
    (e) => AT_FOE.includes(e.kind) || ("targets" in e && e.targets.includes("foe")),
  );
}

const PAGE_LINES = 3;
/** Letters in a line of the box. */
const LINE_LENGTH = 40;

function toPages(lines: string[]): string[] {
  const pages: string[][] = [[]];
  let height = 0;
  for (const line of lines) {
    const lineHeight = Math.ceil(line.length / LINE_LENGTH);
    if (height > 0 && height + lineHeight > PAGE_LINES) {
      pages.push([]);
      height = 0;
    }
    pages[pages.length - 1].push(line);
    height += lineHeight;
  }
  return pages.map((page) => page.join("\n"));
}

function callOf(monster: Monster): string {
  return MONSTER_SOUNDS[monster.slug].call;
}

/** What a monster would gain and learn, without a change to it. */
function previewWin(monster: Monster, loser: Monster, xp: number) {
  const gained = Math.floor(xp * monster.expModifier);
  const copy = Monster.spawn(monster.slug, monster.level, monster.traits);
  copy.totalXp = monster.totalXp;
  copy.techniques = [...monster.techniques];
  copy.setRaised(monster.raised);
  copy.setTraining(monster.training);
  copy.trainAgainst(loser);
  return { gained, ...copy.addXp(gained) };
}
