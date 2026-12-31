import { gradeProblem, type Answer, type GradeResult, type PerseusProblem } from "./data/problems";
import { NODES_K, type NodeKId } from "./data/skills/nodes-k";
import { NODES_1_OA, type Node1OaId } from "./data/skills/nodes-1-oa";
import { NODES_1_NBT, type Node1NbtId } from "./data/skills/nodes-1-nbt";
import { NODES_2_OA, type Node2OaId } from "./data/skills/nodes-2-oa";
import { NODES_2_NBT, type Node2NbtId } from "./data/skills/nodes-2-nbt";
import { NODES_2_MD, type Node2MdId } from "./data/skills/nodes-2-md";
import { session, type GameSession, type SkillState } from "./session";

export type { SkillState };

/** Union of all skill node IDs currently handled by the game. */
export type SkillNodeId = NodeKId | Node1OaId | Node1NbtId | Node2OaId | Node2NbtId | Node2MdId;

export interface SkillNode<Id extends string = SkillNodeId, PrerequisiteId extends string = Id> {
  id: Id;
  /** IDs of nodes that the player must pass (reach box 2) before this node opens. */
  prerequisites: PrerequisiteId[];
  /** Generates a problem for this skill. */
  generate: () => PerseusProblem;
}

/** A skill as the skill screen shows it. */
export interface GameSkill<
  Id extends string = SkillNodeId,
  PrerequisiteId extends string = Id,
> extends SkillNode<Id, PrerequisiteId> {
  /** In words that a child can read, for the parents too. */
  name: string;
  /** A short problem of this kind. Without an 8, which looks like a 9 in the font of the screen. */
  example: string;
}

/** "refreshing": passed before, but missed lately. "working_on" is open, also if not asked yet. */
export type SkillProgress = "complete" | "refreshing" | "working_on" | "ahead";

/** Every skill in the game. To add one, edit only the node list of its grade and domain. */
export const SKILL_NODES: GameSkill[] = [
  ...NODES_K,
  ...NODES_1_OA,
  ...NODES_1_NBT,
  ...NODES_2_OA,
  ...NODES_2_NBT,
  ...NODES_2_MD,
];

/**
 * How long a skill waits in each box before it is asked again. A missed skill (box 0) waits
 * longer than one just answered right (box 1), so hard skills do not push out the easy ones.
 */
const BOX_WEIGHT = [2, 1, 6, 7, 7] as const;
const PASS_BOX = 2;
/** How much longer a known skill waits when the skills above it are known too. */
const FADE = 60;
/** So high that one hard skill in three above it stops nearly all of the fading. */
const FADE_POWER = 10;
const MAX_WAIT = 80;
/**
 * With more weak or known skills than this, each of them waits longer. So both kinds keep their
 * part of the problems, however many skills there are.
 */
const WEAK_LIMIT = 4;
const KNOWN_LIMIT = 17;

/** How many asked skills are weak and how many are known. */
interface SkillCounts {
  weak: number;
  known: number;
}

function isCount(value: unknown): value is number {
  return Number.isSafeInteger(value) && (value as number) >= 0;
}

/** Null if the saved record is missing or damaged. */
function parseSkillState(saved: unknown): SkillState | null {
  if (typeof saved !== "object" || saved === null) return null;
  const { box, lastSeen, passed } = saved as Partial<Record<keyof SkillState, unknown>>;
  if (!isCount(box) || box >= BOX_WEIGHT.length || !isCount(lastSeen)) return null;
  return passed === true || box >= PASS_BOX ? { box, lastSeen, passed: true } : { box, lastSeen };
}

/**
 * Manages math problem selection using Leitner spaced-repetition.
 *
 * All mutable state lives in the provided GameSession so it can be
 * serialized alongside the rest of the game state.
 */
export class SkillTree<Id extends string = SkillNodeId> {
  private nodes: Map<Id, SkillNode<Id>> = new Map();
  /** For each node, the places in `nodes` of all skills that need it, directly or not. */
  private above: number[][] | null = null;
  private session: GameSession;
  private activeProblem: PerseusProblem | null = null;
  private activeProblemNodeId: Id | null = null;

  constructor(session: GameSession) {
    this.session = session;
  }

  register(node: SkillNode<Id>): void {
    this.nodes.set(node.id, node);
    this.above = null;
    if (!(node.id in this.session.skillStates)) {
      this.session.skillStates[node.id] = { box: 0, lastSeen: 0 };
    }
  }

  /**
   * Re-seed `session.skillStates` with a fresh entry for every registered
   * node, and reset the encounter counter. Called by `resetGame()` after
   * `resetSession()` replaces `session.skillStates` with a fresh `{}` — the
   * existing registrations would otherwise leave the new object empty, and
   * `getNextProblem()` would throw a TypeError on the first call.
   */
  reseed(): void {
    for (const id of this.nodes.keys()) {
      this.session.skillStates[id] = { box: 0, lastSeen: 0 };
    }
    this.session.skillEncounter = 0;
    this.activeProblem = null;
    this.activeProblemNodeId = null;
  }

  /**
   * Takes over the skill progress from a save, which may be damaged. A node with no good record
   * that comes before a node that was open starts passed: its skill is probably new.
   */
  restore(savedStates: unknown, savedEncounter: unknown): void {
    this.reseed();
    const { session } = this;
    const loaded = new Set<Id>();
    for (const id of this.nodes.keys()) {
      const state = parseSkillState((savedStates as Record<string, unknown> | null)?.[id]);
      if (!state) continue;
      session.skillStates[id] = state;
      loaded.add(id);
    }
    // An encounter before some `lastSeen` would keep that skill away for a long time.
    session.skillEncounter = Math.max(
      isCount(savedEncounter) ? savedEncounter : 0,
      ...[...loaded].map((id) => session.skillStates[id].lastSeen),
    );

    const visited = new Set<Id>();
    const passMissingPrerequisites = (id: Id) => {
      for (const prerequisite of this.nodes.get(id)?.prerequisites ?? []) {
        if (visited.has(prerequisite)) continue;
        visited.add(prerequisite);
        if (!loaded.has(prerequisite)) {
          const lastSeen = session.skillEncounter;
          session.skillStates[prerequisite] = { box: PASS_BOX, lastSeen, passed: true };
        }
        passMissingPrerequisites(prerequisite);
      }
    };
    const wasOpen = (id: Id) => {
      const known = this.nodes.get(id)!.prerequisites.filter((other) => loaded.has(other));
      const isReady = known.length > 0 && known.every((other) => session.skillStates[other].passed);
      return session.skillStates[id].lastSeen > 0 || isReady;
    };
    for (const id of [...loaded].filter(wasOpen)) passMissingPrerequisites(id);
  }

  /** True if the player passed all prerequisites, or was asked this node before. */
  isUnlocked(nodeId: Id): boolean {
    if (!this.nodes.has(nodeId)) return false;
    const wasAsked = (this.session.skillStates[nodeId]?.lastSeen ?? 0) > 0;
    return wasAsked || this.listMissing(nodeId).length === 0;
  }

  /** The prerequisites that the player has not passed yet. */
  listMissing(nodeId: Id): Id[] {
    const prerequisites = this.nodes.get(nodeId)?.prerequisites ?? [];
    return prerequisites.filter((id) => !this.session.skillStates[id]?.passed);
  }

  /** For the skill screen. Changes nothing. */
  getProgress(nodeId: Id): SkillProgress {
    const state = this.session.skillStates[nodeId];
    if (state?.passed) return state.box >= PASS_BOX ? "complete" : "refreshing";
    return this.isUnlocked(nodeId) ? "working_on" : "ahead";
  }

  /** Returns the skill state for a node, or undefined if not registered. */
  getState(nodeId: Id): SkillState | undefined {
    return this.session.skillStates[nodeId];
  }

  /** Returns the current global encounter counter. */
  getEncounter(): number {
    return this.session.skillEncounter;
  }

  private listAbove(): number[][] {
    if (this.above) return this.above;
    const nodes = [...this.nodes.values()];
    const collect = (id: Id, found: Set<number>) => {
      nodes.forEach((node, i) => {
        if (found.has(i) || !node.prerequisites.includes(id)) return;
        found.add(i);
        collect(node.id, found);
      });
      return found;
    };
    this.above = nodes.map(({ id }) => [...collect(id, new Set())]);
    return this.above;
  }

  /**
   * How long an asked skill waits: longer, the more weak or known skills it shares its turns with.
   * A known one also waits longer the more of the skills above it are known.
   */
  private waitOf(box: number, above: number[], states: SkillState[], counts: SkillCounts): number {
    if (box < PASS_BOX) return BOX_WEIGHT[box] * Math.max(1, counts.weak / WEAK_LIMIT);

    let asked = 0;
    let known = 0;
    for (const i of above) {
      if (states[i].lastSeen === 0) continue;
      asked++;
      if (states[i].box >= PASS_BOX) known++;
    }
    // The extra 1 keeps the share low while only a few skills were asked.
    const share = known / (asked + 1);
    const turns = Math.max(1, counts.known / KNOWN_LIMIT);
    return Math.min(MAX_WAIT, BOX_WEIGHT[box] * turns * (1 + FADE * share ** FADE_POWER));
  }

  getNextProblem(): PerseusProblem {
    const encounter = ++this.session.skillEncounter;
    const above = this.listAbove();
    const ids = [...this.nodes.keys()];
    // Each state is looked up once: a look-up by name for each pair of skills takes most of the time.
    const states = ids.map((id) => this.session.skillStates[id]);

    const asked = states.filter(({ lastSeen }) => lastSeen > 0);
    const weakSkills = asked.filter(({ box }) => box < PASS_BOX);
    const counts = { weak: weakSkills.length, known: asked.length - weakSkills.length };
    // A new skill comes only after a passed one, so that new ones never follow each other.
    const isAfterUnpassed = weakSkills.some(
      ({ passed, lastSeen }) => !passed && lastSeen === encounter - 1,
    );
    const candidates: { nodeId: Id; priority: number }[] = [];
    ids.forEach((nodeId, i) => {
      const { box, lastSeen } = states[i];
      const isNew = lastSeen === 0;
      if (isNew && (isAfterUnpassed || !this.isUnlocked(nodeId))) return;
      const wait = isNew ? 1 : this.waitOf(box, above[i], states, counts);
      candidates.push({ nodeId, priority: (encounter - lastSeen) / wait });
    });

    // Sort descending by priority; ties broken randomly
    candidates.sort((a, b) => {
      if (b.priority !== a.priority) return b.priority - a.priority;
      return Math.random() - 0.5;
    });

    const chosen = candidates[0];
    if (!chosen) {
      throw new Error("No unlocked skill nodes available");
    }

    const node = this.nodes.get(chosen.nodeId)!;
    this.session.skillStates[chosen.nodeId].lastSeen = encounter;

    this.activeProblem = node.generate();
    this.activeProblemNodeId = chosen.nodeId;
    return this.activeProblem;
  }

  gradeAnswer(problemId: string, answer: Answer): GradeResult {
    const problem = this.activeProblem?.id === problemId ? this.activeProblem : null;
    if (!problem) {
      return { correct: false, expected: 0 };
    }

    const result = gradeProblem(problem, answer);

    // Update Leitner state
    if (this.activeProblemNodeId) {
      const s = this.session.skillStates[this.activeProblemNodeId];
      if (s) {
        if (result.correct) {
          s.box = Math.min(s.box + 1, 4);
          if (s.box >= PASS_BOX) s.passed = true;
        } else {
          s.box = 0;
        }
      }
    }

    return result;
  }
}

export function createSkillTree(gameSession: GameSession): SkillTree {
  const tree = new SkillTree(gameSession);

  for (const node of SKILL_NODES) tree.register(node);
  return tree;
}

/** Module-level singleton — backed by the game session. */
export const skillTree = createSkillTree(session);
