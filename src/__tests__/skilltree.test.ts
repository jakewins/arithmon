import { describe, expect, it, beforeEach } from "vitest";
import { gradeProblem } from "../game/data/problems";
import {
  createSkillTree,
  SKILL_NODES,
  SkillTree,
  type SkillNode,
  type SkillNodeId,
} from "../game/skilltree";
import type { GameSession } from "../game/session";

type TestId = "A" | "B" | "C";

function makeSession(): GameSession {
  return {
    player: {
      name: "Test",
      gender: null,
      template: "adventurer",
      monsters: [],
      inventory: new Map(),
      money: 500,
      gameVariables: {
        get: () => undefined,
        set: () => {},
        has: () => false,
        remove: () => {},
        toRecord: () => ({}),
      },
      darkPower: 5,
    },
    skillStates: {},
    skillEncounter: 0,
    monsterStorage: [],
    monsterRegistry: { seen: new Set(), caught: new Set() },
    battleResults: [],
    npcParties: new Map(),
    npcBags: new Map(),
    bills: {},
    environment: "grass",
    inside: false,
    locationType: "",
    mapKey: "",
    mapMeta: null,
    timeStage: "day",
    kennels: { Kennel: { monsters: [], visible: true } },
    musicPlaying: null,
  };
}

function makeGenerator(standard: string) {
  let counter = 0;
  return () => ({
    id: `${standard}-${++counter}`,
    standard,
    variant: "add",
    question: {
      content: `What is $1 + 1$?\n\n[[☃ numeric-input 1]]`,
      widgets: {
        "numeric-input 1": {
          type: "numeric-input" as const,
          options: { answers: [{ value: 2, status: "correct" as const }] },
        },
      },
    },
    hints: [{ content: "The answer is 2." }],
  });
}

describe("SkillTree Leitner progression", () => {
  let session: GameSession;
  let tree: SkillTree<TestId>;
  let nodeA: SkillNode<TestId>;

  beforeEach(() => {
    session = makeSession();
    tree = new SkillTree<TestId>(session);
    nodeA = { id: "A", prerequisites: [], generate: makeGenerator("A") };
    tree.register(nodeA);
  });

  it("starts nodes at box 0", () => {
    expect(tree.getState("A")).toEqual({ box: 0, lastSeen: 0 });
  });

  it("stores state in the session object", () => {
    expect(session.skillStates["A"]).toEqual({ box: 0, lastSeen: 0 });
    const p = tree.getNextProblem();
    tree.gradeAnswer(p.id, 2);
    expect(session.skillStates["A"].box).toBe(1);
    expect(session.skillEncounter).toBe(1);
  });

  it("correct answer advances box by 1", () => {
    const problem = tree.getNextProblem();
    tree.gradeAnswer(problem.id, 2);
    expect(tree.getState("A")!.box).toBe(1);
  });

  it("incorrect answer resets box to 0", () => {
    for (let i = 0; i < 2; i++) {
      const p = tree.getNextProblem();
      tree.gradeAnswer(p.id, 2);
    }
    expect(tree.getState("A")!.box).toBe(2);

    const p = tree.getNextProblem();
    tree.gradeAnswer(p.id, 999);
    expect(tree.getState("A")!.box).toBe(0);
  });

  it("box caps at 4", () => {
    for (let i = 0; i < 10; i++) {
      const p = tree.getNextProblem();
      tree.gradeAnswer(p.id, 2);
    }
    expect(tree.getState("A")!.box).toBe(4);
  });

  it("updates lastSeen on each getNextProblem call", () => {
    tree.getNextProblem();
    expect(tree.getState("A")!.lastSeen).toBe(1);
    tree.getNextProblem();
    expect(tree.getState("A")!.lastSeen).toBe(2);
  });

  it("locked nodes are skipped", () => {
    const nodeB: SkillNode<TestId> = {
      id: "B",
      prerequisites: ["A"],
      generate: makeGenerator("B"),
    };
    tree.register(nodeB);

    for (let i = 0; i < 10; i++) {
      const problem = tree.getNextProblem();
      expect(problem.standard).toBe("A");
    }
  });

  it("unlocks node when prerequisites reach box >= 2", () => {
    const nodeB: SkillNode<TestId> = {
      id: "B",
      prerequisites: ["A"],
      generate: makeGenerator("B"),
    };
    tree.register(nodeB);

    for (let i = 0; i < 2; i++) {
      const p = tree.getNextProblem();
      tree.gradeAnswer(p.id, 2);
    }
    expect(tree.getState("A")!.box).toBe(2);
    expect(tree.isUnlocked("B")).toBe(true);

    // B has lastSeen=0 so it should have higher priority than A
    const problem = tree.getNextProblem();
    expect(problem.standard).toBe("B");
  });

  it("keeps a node open when its prerequisite is missed later", () => {
    tree.register({ id: "B", prerequisites: ["A"], generate: makeGenerator("B") });
    tree.register({ id: "C", prerequisites: ["B"], generate: makeGenerator("C") });
    for (const answer of [2, 2]) tree.gradeAnswer(tree.getNextProblem().id, answer);
    expect(tree.isUnlocked("B")).toBe(true);

    let missed = tree.getNextProblem();
    while (missed.standard !== "A") missed = tree.getNextProblem();
    tree.gradeAnswer(missed.id, 999);
    expect(tree.getState("A")!.box).toBe(0);
    expect(tree.isUnlocked("B")).toBe(true);
    expect(tree.isUnlocked("C")).toBe(false);
  });

  it("prioritizes nodes not seen recently over well-known nodes", () => {
    const nodeB: SkillNode<TestId> = {
      id: "B",
      prerequisites: [],
      generate: makeGenerator("B"),
    };
    tree.register(nodeB);

    const p1 = tree.getNextProblem();
    tree.gradeAnswer(p1.id, 2);
    const firstStandard = p1.standard;

    const p2 = tree.getNextProblem();
    expect(p2.standard).not.toBe(firstStandard);
  });

  it("throws when no unlocked nodes exist", () => {
    const emptyTree = new SkillTree<TestId>(makeSession());
    expect(() => emptyTree.getNextProblem()).toThrow("No unlocked skill nodes available");
  });

  // Regression for STORY-0204: TitleScene's "New Game" runs
  // resetGame() -> resetSession(), which `Object.assign(session, fresh)`
  // replaces session.skillStates with a fresh {} — wiping the entries
  // register() set up at module load. getNextProblem() would then read
  // an undefined entry and throw TypeError on .lastSeen. The fix re-seeds
  // states via skillTree.reseed() inside resetGame(); this test exercises
  // reseed() directly so the unit-test layer also covers the failure mode.
  it("reseed() restores state entries after session.skillStates is replaced", () => {
    // Mimic Object.assign(session, fresh) blowing away skillStates while
    // the existing SkillTree instance keeps its registered nodes.
    session.skillStates = {};
    session.skillEncounter = 42;

    // Without reseed(), getNextProblem() crashes with TypeError on
    // `s.lastSeen`. We assert it instead succeeds after reseed().
    tree.reseed();

    expect(session.skillStates["A"]).toEqual({ box: 0, lastSeen: 0 });
    expect(session.skillEncounter).toBe(0);
    expect(() => tree.getNextProblem()).not.toThrow();
  });

  it("node with multiple prerequisites only unlocks when all are met", () => {
    const nodeB: SkillNode<TestId> = {
      id: "B",
      prerequisites: [],
      generate: makeGenerator("B"),
    };
    const nodeC: SkillNode<TestId> = {
      id: "C",
      prerequisites: ["A", "B"],
      generate: makeGenerator("C"),
    };
    tree.register(nodeB);
    tree.register(nodeC);

    // Advance A to box 2, B still at 0
    for (let i = 0; i < 2; i++) {
      const p = tree.getNextProblem();
      if (p.standard === "A") {
        tree.gradeAnswer(p.id, 2);
      }
    }

    expect(tree.isUnlocked("C")).toBe(false);
  });
});

describe("SkillTree.restore", () => {
  const SAVED = Object.fromEntries(
    SKILL_NODES.map((node, i) => [node.id, { box: 3, lastSeen: i + 1 }]),
  );
  const EXTRA = "TEST.NEW";
  type Id = SkillNodeId | typeof EXTRA;

  /** The game's tree with a new skill between 1.OA.C.6 and its prerequisites. */
  function makeNewerTree(gameSession: GameSession): SkillTree<Id> {
    const newerTree = new SkillTree<Id>(gameSession);
    newerTree.register({ id: EXTRA, prerequisites: ["K.OA.A.2"], generate: makeGenerator(EXTRA) });
    for (const node of SKILL_NODES) {
      const prerequisites: Id[] =
        node.id === "1.OA.C.6" ? [...node.prerequisites, EXTRA] : node.prerequisites;
      newerTree.register({ ...node, prerequisites });
    }
    return newerTree;
  }

  it("keeps all skills of a finished save open when a new one comes before them", () => {
    const newerTree = makeNewerTree(makeSession());
    newerTree.restore(SAVED, 100);

    expect(SKILL_NODES.filter(({ id }) => !newerTree.isUnlocked(id))).toEqual([]);
    expect(newerTree.getState(EXTRA)).toEqual({ box: 2, lastSeen: 100, passed: true });
    expect(newerTree.getState("1.OA.C.6")).toEqual({ ...SAVED["1.OA.C.6"], passed: true });
    expect(newerTree.getEncounter()).toBe(100);
  });

  it("does not pass a new skill that comes before skills the player was not asked", () => {
    const newerTree = makeNewerTree(makeSession());
    const unseen = { box: 0, lastSeen: 0 };
    newerTree.restore(
      {
        ...SAVED,
        "1.OA.B.4": { box: 1, lastSeen: 3 },
        "1.OA.C.6": unseen,
        "1.OA.D.7": unseen,
        "1.OA.D.8": unseen,
        "1.OA.A.1": unseen,
        "1.OA.A.2": unseen,
        "1.NBT.C.4": unseen,
      },
      100,
    );
    expect(newerTree.getState(EXTRA)).toEqual(unseen);
    expect(newerTree.isUnlocked(EXTRA)).toBe(true);
    expect(newerTree.isUnlocked("1.OA.C.6")).toBe(false);
  });

  it("keeps a skill open that the player was not asked yet", () => {
    const newerTree = makeNewerTree(makeSession());
    newerTree.restore({ ...SAVED, "1.OA.C.6": { box: 0, lastSeen: 0 } }, 100);
    expect(newerTree.isUnlocked("1.OA.C.6")).toBe(true);
    expect(newerTree.getState(EXTRA)).toEqual({ box: 2, lastSeen: 100, passed: true });
  });

  it("removes the progress of the game played before", () => {
    const gameSession = makeSession();
    const tree = makeNewerTree(gameSession);
    for (let i = 0; i < 20; i++) tree.getNextProblem();
    tree.restore({}, 0);
    expect(Object.values(gameSession.skillStates).every((state) => state.lastSeen === 0)).toBe(
      true,
    );
  });
});

/** The game's own skills with stub problems. */
function makeStubTree(): SkillTree {
  const tree = new SkillTree(makeSession());
  for (const node of SKILL_NODES) tree.register({ ...node, generate: makeGenerator(node.id) });
  return tree;
}

/** `chance` is the chance of a right answer. */
function playSkills(
  problems: number,
  chance: (id: SkillNodeId) => number,
  tree = makeStubTree(),
): SkillNodeId[] {
  return Array.from({ length: problems }, () => {
    const { id, standard } = tree.getNextProblem();
    const skill = standard as SkillNodeId;
    tree.gradeAnswer(id, Math.random() < chance(skill) ? 2 : 999);
    return skill;
  });
}

function mean(values: number[]): number {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

// The limits are what older rules (STORY-0545) give with the same skills. New skills move them.
describe("choice of skills", () => {
  const RUNS = 150;
  const isEasy = (id: SkillNodeId) => id.startsWith("K.");

  it("gives a player who finds grade 1 hard enough Kindergarten problems", () => {
    const games = Array.from({ length: RUNS }, () =>
      playSkills(500, (id) => (isEasy(id) ? 0.85 : 0.4)),
    );
    // The old rules give 19.5% with the skills of today, and gave 22.5% with the first 14.
    expect(mean(games.map((asked) => asked.filter(isEasy).length / 500))).toBeGreaterThan(0.195);

    const hardRuns = games.map((asked) => {
      const runs = asked.map((id) => (isEasy(id) ? " " : "x")).join("");
      return Math.max(...runs.split(" ").map((run) => run.length));
    });
    expect(mean(hardRuns)).toBeLessThan(27);
  });

  /** A player with 85% right, after 150 problems, who passed all easy skills. */
  function makeGoodPlayer(): SkillTree {
    const tree = makeStubTree();
    playSkills(150, () => 0.85, tree);
    const passed = SKILL_NODES.every(({ id }) => !isEasy(id) || tree.getState(id)?.passed);
    return passed ? tree : makeGoodPlayer();
  }

  it("seldom asks the easy skills once the skills above them are known", () => {
    const games = Array.from({ length: RUNS }, () => playSkills(150, () => 0.85, makeGoodPlayer()));
    const shares = games.map((asked) => asked.slice(0, 60).filter(isEasy).length / 60);
    expect(mean(shares)).toBeLessThan(0.15); // 29% without fading
    const easyCount = SKILL_NODES.filter(({ id }) => isEasy(id)).length;
    const complete = games.filter((asked) => new Set(asked.filter(isEasy)).size === easyCount);
    expect(complete.length).toBeGreaterThan(0.95 * RUNS);
  });

  it("soon asks a faded skill again after a wrong answer", () => {
    const waits = Array.from({ length: RUNS }, () => {
      const tree = makeGoodPlayer();
      let missed: string;
      do {
        const problem = tree.getNextProblem();
        missed = problem.standard;
        tree.gradeAnswer(problem.id, isEasy(missed as SkillNodeId) ? 999 : 2);
      } while (!isEasy(missed as SkillNodeId));
      return 1 + playSkills(30, () => 0.85, tree).indexOf(missed as SkillNodeId);
    });
    expect(Math.min(...waits)).toBeGreaterThan(0);
    expect(waits.filter((wait) => wait > 10).length).toBeLessThan(0.05 * RUNS);
  });

  it("shows new skills to a player with 80% right as soon as before", () => {
    const lastSkill = Array.from({ length: RUNS }, () => {
      const asked = playSkills(400, () => 0.8);
      return 1 + Math.max(...SKILL_NODES.map(({ id }) => asked.indexOf(id)));
    });
    // The old box weights give 80 problems with the skills of today, and gave 57 with the first 14.
    expect(mean(lastSkill)).toBeLessThan(80);
  });
});

describe("SKILL_NODES", () => {
  it("opens only the nodes without prerequisites in a new game", () => {
    const tree = createSkillTree(makeSession());
    const open = SKILL_NODES.filter(({ id }) => tree.isUnlocked(id));
    expect(open).toEqual(SKILL_NODES.filter(({ prerequisites }) => prerequisites.length === 0));
  });

  it("reaches every node if the player is always right", () => {
    const tree = createSkillTree(makeSession());
    for (let i = 0; i < 40 * SKILL_NODES.length; i++) {
      const problem = tree.getNextProblem();
      expect(tree.gradeAnswer(problem.id, gradeProblem(problem, NaN).expected).correct).toBe(true);
    }
    expect(SKILL_NODES.filter(({ id }) => !tree.getState(id)?.passed)).toEqual([]);
  });

  const ids = SKILL_NODES.map((node) => node.id);

  it("has each id once", () => {
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });

  it("has a node for every prerequisite", () => {
    const missing = SKILL_NODES.flatMap((node) => node.prerequisites).filter(
      (id) => !ids.includes(id),
    );
    expect(missing).toEqual([]);
  });

  // A cycle, and all that depends on it, can never open, so this also finds cycles.
  it("opens every node from the starting nodes", () => {
    const open = new Set<string>();
    let sizeBefore: number;
    do {
      sizeBefore = open.size;
      for (const { id, prerequisites } of SKILL_NODES) {
        if (prerequisites.every((prerequisite) => open.has(prerequisite))) open.add(id);
      }
    } while (open.size > sizeBefore);
    expect(ids.filter((id) => !open.has(id))).toEqual([]);
  });
});
