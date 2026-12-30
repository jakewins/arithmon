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

/** Every skill in the game. To add one, edit only the node list of its grade and domain. */
export const SKILL_NODES: SkillNode[] = [
  ...NODES_K,
  ...NODES_1_OA,
  ...NODES_1_NBT,
  ...NODES_2_OA,
  ...NODES_2_NBT,
  ...NODES_2_MD,
];

const BOX_WEIGHT = [1, 2, 4, 8, 16] as const;
const PASS_BOX = 2;

/**
 * Manages math problem selection using Leitner spaced-repetition.
 *
 * All mutable state lives in the provided GameSession so it can be
 * serialized alongside the rest of the game state.
 */
export class SkillTree<Id extends string = SkillNodeId> {
  private nodes: Map<Id, SkillNode<Id>> = new Map();
  private session: GameSession;
  private activeProblem: PerseusProblem | null = null;
  private activeProblemNodeId: Id | null = null;

  constructor(session: GameSession) {
    this.session = session;
  }

  register(node: SkillNode<Id>): void {
    this.nodes.set(node.id, node);
    if (!(node.id in this.session.skillStates)) {
      this.session.skillStates[node.id] = { box: 0, lastSeen: 0 };
    }
  }

  /**
   * Re-seed `session.skillStates` with a fresh entry for every registered
   * node, and reset the encounter counter. Called by `clearSave()` after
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
   * Takes over the skill progress from a save. A node that is not in the save, but comes before
   * a node that the player was asked, starts passed: its skill is newer than the save.
   */
  restore(saved: Record<string, SkillState>, encounter: number): void {
    const earlier = new Set<string>();
    const addPrerequisites = (id: Id) => {
      for (const prerequisite of this.nodes.get(id)?.prerequisites ?? []) {
        if (earlier.has(prerequisite)) continue;
        earlier.add(prerequisite);
        addPrerequisites(prerequisite);
      }
    };
    for (const id of this.nodes.keys()) if (saved[id]?.lastSeen > 0) addPrerequisites(id);

    this.reseed();
    this.session.skillEncounter = encounter;
    for (const id of earlier) {
      this.session.skillStates[id] = { box: PASS_BOX, lastSeen: encounter, passed: true };
    }
    for (const [id, state] of Object.entries(saved)) {
      const passed = state.passed || state.box >= PASS_BOX;
      this.session.skillStates[id] = passed ? { ...state, passed } : { ...state };
    }
  }

  /** True if the player passed all prerequisites, or was asked this node before. */
  isUnlocked(nodeId: Id): boolean {
    const node = this.nodes.get(nodeId);
    if (!node) return false;
    const { skillStates } = this.session;
    return (
      skillStates[nodeId].lastSeen > 0 ||
      node.prerequisites.every((prerequisite) => skillStates[prerequisite]?.passed)
    );
  }

  /** Returns the skill state for a node, or undefined if not registered. */
  getState(nodeId: Id): SkillState | undefined {
    return this.session.skillStates[nodeId];
  }

  /** Returns the current global encounter counter. */
  getEncounter(): number {
    return this.session.skillEncounter;
  }

  getNextProblem(): PerseusProblem {
    this.session.skillEncounter++;

    const candidates: { nodeId: Id; priority: number }[] = [];
    for (const [nodeId] of this.nodes) {
      if (!this.isUnlocked(nodeId)) continue;
      const s = this.session.skillStates[nodeId];
      const encountersSinceLastSeen = this.session.skillEncounter - s.lastSeen;
      const priority = encountersSinceLastSeen / BOX_WEIGHT[s.box];
      candidates.push({ nodeId, priority });
    }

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
    const s = this.session.skillStates[chosen.nodeId];
    s.lastSeen = this.session.skillEncounter;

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
