import { MONSTERS, type Gender, type MonsterDef } from "../data/monsters";
import { STRUGGLE, TECHNIQUES, TechniqueDef } from "../data/techniques";
import type { ElementSlug } from "../data/elements";
import type { BattleStat, StatusInstance } from "../data/statuses";
import { MAX_LEVEL, xpForLevel } from "../combat/formula";
import { leastBond, MAX_BOND, START_BOND, startBond, type Acquisition } from "./bond";
import type { Plague } from "./plague";
import {
  drawOtherTaste,
  drawTraits,
  pointsAfterWin,
  statsAt,
  traitsAfterEvolution,
  type MonsterStatsSnapshot,
  type RaisedStats,
  type StatName,
  type TrainingPoints,
  type Traits,
} from "./traits";

export type { MonsterStatsSnapshot };

/** Upstream draws this one also for a monster that nobody caught. */
export const DEFAULT_BALL = "tuxeball";

/** Ids differ after each page load, so that an old id in a saved variable finds no other monster. */
const ID_PREFIX = `mon-${Date.now().toString(36)}`;
let nextMonsterId = 1;

export const MAX_TECHNIQUES = 4;

export const GENDER_SIGNS: Record<Gender, string> = { male: "♂", female: "♀", neuter: "" };

/** From 1 to 12, and the day. As upstream, without a year. */
export type MonthDay = [month: number, day: number];

function today(): MonthDay {
  const now = new Date();
  return [now.getMonth() + 1, now.getDate()];
}

export interface LevelUpResult {
  newLevel: number;
  oldStats: MonsterStatsSnapshot;
  newStats: MonsterStatsSnapshot;
  newMoves: TechniqueDef[];
}

/**
 * Aggregate of a single `addXp` call that crossed one or more level
 * boundaries. Mirrors upstream's `consume_levelup_summary()`
 * (`upstream/tuxemon/monster/monster.py:629-649`): a multi-level jump
 * collapses to ONE summary covering `startLevel → endLevel` with stats
 * snapshotted before the first level-up and after the last. Drives the
 * post-battle level-up popup; `null` when `addXp` granted no levels.
 */
export interface LevelUpSummary {
  startLevel: number;
  endLevel: number;
  oldStats: MonsterStatsSnapshot;
  newStats: MonsterStatsSnapshot;
  newMoves: TechniqueDef[];
}

export interface AddXpResult {
  levelUps: LevelUpResult[];
  summary: LevelUpSummary | null;
}

/** The techniques that a new monster knows: as in upstream, the last four it can have learned. */
function techniquesAt(def: MonsterDef, level: number): TechniqueDef[] {
  return def.moveset
    .filter((m) => m.learnedAt <= level)
    .map((m) => TECHNIQUES[m.slug])
    .slice(-MAX_TECHNIQUES);
}

export class Monster {
  readonly id: string;
  slug: string;
  /** The name of its kind, or its own. */
  name: string;
  level: number;
  traits: Traits;
  maxHp!: number;
  melee!: number;
  ranged!: number;
  armor!: number;
  dodge!: number;
  speed!: number;
  techniques: TechniqueDef[];
  totalXp: number;
  currentHp: number;
  /** As upstream, no more than one. */
  status: StatusInstance | null = null;
  /** A technique can change them until the end of the battle. */
  elements: ElementSlug[];
  /** Shares that items add to its stats until the end of the battle. */
  boosts: Partial<Record<BattleStat, number>> = {};
  /** Out of reach in this turn of a battle. */
  isHidden = false;
  /** From 0 to MAX_BOND. */
  bond = START_BOND;
  acquisition: Acquisition = "unknown";
  /** null in saves from before the day was kept. */
  acquiredOn: MonthDay | null = null;
  /** Slug of the character who will take it back, and takes no other. */
  owner?: string;
  /** Slug of the ball that caught it. */
  ball = DEFAULT_BALL;
  raised: RaisedStats = {};
  training: TrainingPoints = {};
  /** Walked in the player's party. */
  steps = 0;
  /** null: healthy, and can catch it. */
  plague: Plague | null = null;
  /**
   * Factors on what the winner gets when this monster loses. As upstream, the first also counts for
   * what this monster gains itself, until a save and load: baseline/mechanic/experience B12.
   */
  expModifier = 1;
  moneyModifier = 0;
  /** It won a level, so it must still be seen if it can evolve. */
  hasNewLevel = false;
  /** The machine that taught its fifth technique. It is used up only if the monster keeps that one. */
  taughtBy: string | null = null;
  /** The player must still say if it may become this kind. Only a YES uses up the item. */
  evolving: { species: string; item?: string } | null = null;

  private constructor(
    slug: string,
    name: string,
    level: number,
    traits: Traits,
    techniques: TechniqueDef[],
    totalXp: number,
  ) {
    this.id = `${ID_PREFIX}-${nextMonsterId++}`;
    this.slug = slug;
    this.elements = MONSTERS[slug].types;
    this.name = name;
    this.level = level;
    this.traits = traits;
    this.setStats();
    this.techniques = techniques;
    this.totalXp = totalXp;
    this.currentHp = this.maxHp;
  }

  /** A new monster. Its traits are drawn, unless it gets those of another one. */
  static spawn(slug: string, level: number, traits?: Traits): Monster {
    const def = MONSTERS[slug];
    if (!def) throw new Error(`Unknown monster: ${slug}`);

    const monster = new Monster(
      def.slug,
      def.name,
      level,
      traits ?? drawTraits(slug),
      techniquesAt(def, level),
      xpForLevel(level),
    );
    monster.acquiredOn = today();
    return monster;
  }

  get gender(): Gender {
    return this.traits.gender;
  }

  set gender(gender: Gender) {
    this.traits = { ...this.traits, gender };
  }

  /** As it stands in the party and in battles: with a sign for the gender, if it has one. */
  get nameWithSign(): string {
    return this.name + GENDER_SIGNS[this.gender];
  }

  changeBond(amount: number): void {
    this.bond = Math.max(0, Math.min(this.bond + amount, MAX_BOND));
  }

  /** It came to the player in this way, and its bond starts so. */
  acquire(origin: Acquisition): void {
    this.acquisition = origin;
    this.bond = startBond(origin);
  }

  get fainted(): boolean {
    return this.currentHp <= 0;
  }

  /** XP needed to reach the next level. */
  get xpToNextLevel(): number {
    return xpForLevel(this.level + 1);
  }

  /** What it earned since its last level, and what the whole level needs. */
  get levelXp(): { earned: number; needed: number } {
    const start = xpForLevel(this.level);
    return { earned: this.totalXp - start, needed: this.xpToNextLevel - start };
  }

  /** Progress toward next level as a fraction 0.0–1.0. */
  get xpProgress(): number {
    const currentLevelXp = xpForLevel(this.level);
    const nextLevelXp = xpForLevel(this.level + 1);
    const range = nextLevelXp - currentLevelXp;
    if (range <= 0) return 1;
    return Math.min(1, (this.totalXp - currentLevelXp) / range);
  }

  private setStats(): void {
    Object.assign(this, statsAt(this.slug, this.level, this.traits, this.raised, this.training));
  }

  /** By a share of what it is now. The number stays the same at later levels and after an evolution. */
  raiseStat(stat: StatName, ratio: number): void {
    this.setRaised({
      ...this.raised,
      [stat]: (this.raised[stat] ?? 0) + Math.floor(this[stat] * ratio),
    });
  }

  setRaised(raised: RaisedStats): void {
    this.raised = raised;
    this.setStats();
  }

  setTraining(points: TrainingPoints): void {
    this.training = points;
    this.setStats();
  }

  /** The stats change at once, but not its health. */
  trainAgainst(loser: Monster): void {
    this.setTraining(pointsAfterWin(this.training, this, loser));
  }

  /** Become another kind, without its training points. All else that is not told here stays, as the techniques. */
  evolveInto(slug: string): void {
    const isNamed = this.name !== MONSTERS[this.slug].name;
    const share = this.currentHp / this.maxHp;
    this.slug = slug;
    this.elements = MONSTERS[slug].types;
    if (!isNamed) this.name = MONSTERS[slug].name;
    this.traits = traitsAfterEvolution(this.traits, slug);
    this.setTraining({});
    this.currentHp = this.currentHp > 0 ? Math.max(1, Math.round(share * this.maxHp)) : 0;
    this.bond = Math.max(this.bond, leastBond(MONSTERS[slug].stage));
  }

  /** For a price, a mentor of the dojo gives it another taste. */
  changeTaste(kind: "warm" | "cold"): void {
    this.traits = drawOtherTaste(this.traits, kind);
    this.setStats();
    this.currentHp = Math.min(this.currentHp, this.maxHp);
  }

  /** What it can have learned by its level, without what it `knows`. Everyone can learn Struggle. */
  learnable(knows = this.techniques): TechniqueDef[] {
    return MONSTERS[this.slug].moveset
      .filter(({ learnedAt }) => learnedAt <= this.level)
      .map(({ slug }) => TECHNIQUES[slug])
      .concat(STRUGGLE)
      .filter((technique) => !knows.some(({ slug }) => slug === technique.slug));
  }

  private snapshot(): MonsterStatsSnapshot {
    return {
      maxHp: this.maxHp,
      melee: this.melee,
      ranged: this.ranged,
      armor: this.armor,
      dodge: this.dodge,
      speed: this.speed,
    };
  }

  /**
   * Add XP and process any level-ups. Returns the per-level results plus a
   * single aggregated `summary` covering the whole grant — `null` if no
   * level was gained. The summary mirrors upstream's
   * `consume_levelup_summary()` (one popup per XP grant, even when
   * multiple level boundaries are crossed). XP above the new level's own is lost, as upstream.
   */
  addXp(amount: number): AddXpResult {
    if (this.level >= MAX_LEVEL) return { levelUps: [], summary: null };
    this.totalXp += amount;
    const levelUps: LevelUpResult[] = [];

    while (this.level < MAX_LEVEL && this.totalXp >= xpForLevel(this.level + 1)) {
      levelUps.push(this.levelUp());
    }
    if (levelUps.length > 0) this.totalXp = xpForLevel(this.level);

    if (levelUps.length === 0) {
      return { levelUps, summary: null };
    }

    const first = levelUps[0];
    const last = levelUps[levelUps.length - 1];
    const summary: LevelUpSummary = {
      startLevel: first.newLevel - 1,
      endLevel: last.newLevel,
      oldStats: first.oldStats,
      newStats: last.newStats,
      // All moves learned across every level gained in this grant.
      newMoves: levelUps.flatMap((lu) => lu.newMoves),
    };
    return { levelUps, summary };
  }

  private levelUp(): LevelUpResult {
    const def = MONSTERS[this.slug];
    const oldStats = this.snapshot();

    this.level++;
    this.setStats();

    // Learn new moves at this level
    const newMoves: TechniqueDef[] = [];
    for (const entry of def.moveset) {
      if (entry.learnedAt === this.level) {
        const tech = TECHNIQUES[entry.slug];
        if (tech && !this.techniques.some((t) => t.slug === tech.slug)) {
          // A fifth comes on top. The player then says on the map which one goes.
          this.techniques.push(tech);
          newMoves.push(tech);
        }
      }
    }

    return {
      newLevel: this.level,
      oldStats,
      newStats: this.snapshot(),
      newMoves,
    };
  }
}

export const PARTY_LIMIT = 6;

/** Returns the first non-fainted monster in the party, or null if all fainted. */
export function getLeadMonster(party: Monster[]): Monster | null {
  return party.find((m) => !m.fainted) ?? null;
}
