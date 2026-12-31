import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { gradeProblem } from "../game/data/problems";
import {
  createSkillTree,
  SKILL_NODES,
  SkillTree,
  type SkillNode,
  type SkillNodeId,
  type SkillProgress,
} from "../game/skilltree";
import type { GameSession } from "../game/session";
import { GRADE_2_SKILLS } from "./_plannedSkills";

type TestId = "A" | "B" | "C";

/** Random numbers from 0 to 1 that are the same for the same seed (mulberry32). */
function makeRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  };
}

// The same luck in each run, so a test never fails only now and then.
beforeEach(() => {
  vi.spyOn(Math, "random").mockImplementation(makeRandom(1));
});
afterEach(() => {
  vi.restoreAllMocks();
});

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
      steps: 0,
      stepTrackers: {},
    },
    skillStates: {},
    skillEncounter: 0,
    monsterRegistry: { seen: new Set(), caught: new Set() },
    battleResults: [],
    npcParties: new Map(),
    npcBags: new Map(),
    shopStock: {},
    seenTowns: [],
    bank: 0,
    missions: [],
    bills: {},
    environment: "grass",
    inside: false,
    locationType: "",
    mapKey: "",
    mapMeta: null,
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

  it("asks a new skill as soon as the last one is passed, and not before", () => {
    tree.register({ id: "B", prerequisites: [], generate: makeGenerator("B") });
    const asked = Array.from({ length: 3 }, () => {
      const { id, standard } = tree.getNextProblem();
      tree.gradeAnswer(id, 2);
      return standard;
    });
    expect(asked[1]).toBe(asked[0]);
    expect(asked[2]).not.toBe(asked[0]);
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
    const needsAddTo20 = (id: SkillNodeId): boolean =>
      id === "1.OA.C.6" ||
      SKILL_NODES.find((node) => node.id === id)!.prerequisites.some(needsAddTo20);
    const later = SKILL_NODES.filter(({ id }) => needsAddTo20(id)).map(({ id }) => [id, unseen]);
    newerTree.restore(
      { ...SAVED, "1.OA.B.4": { box: 1, lastSeen: 3 }, ...Object.fromEntries(later) },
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

type Skills = Record<string, string[]>;
const GAME_SKILLS: Skills = Object.fromEntries(
  SKILL_NODES.map(({ id, prerequisites }) => [id, prerequisites]),
);
const ALL_SKILLS: Skills = { ...GRADE_2_SKILLS, ...GAME_SKILLS };

/** Skills with stub problems. */
function makeStubTree(skills = GAME_SKILLS, session = makeSession()): SkillTree<string> {
  const tree = new SkillTree<string>(session);
  for (const [id, prerequisites] of Object.entries(skills)) {
    tree.register({ id, prerequisites, generate: makeGenerator(id) });
  }
  return tree;
}

interface Asked {
  skill: string;
  isRight: boolean;
}

/** `chance` is the chance of a right answer. */
function playSkills(
  problems: number,
  chance: (id: string) => number,
  tree = makeStubTree(),
): Asked[] {
  return Array.from({ length: problems }, () => {
    const { id, standard } = tree.getNextProblem();
    const isRight = Math.random() < chance(standard);
    tree.gradeAnswer(id, isRight ? 2 : 999);
    return { skill: standard, isRight };
  });
}

function mean(values: number[]): number {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function shareOfRight(games: Asked[][]): number {
  return mean(games.flat().map(({ isRight }) => (isRight ? 1 : 0)));
}

function median(values: number[]): number {
  return [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
}

// The limits are fixed. If a new skill breaks one, change the rule and not the limit.
describe("choice of skills", { timeout: 30_000 }, () => {
  const RUNS = 150;
  /** Enough that a rule within the limits also passes with the luck of another seed. */
  const GOOD_PLAYERS = 1000;
  const isEasy = (id: string) => id.startsWith("K.");
  const EASY = Object.keys(GAME_SKILLS).filter(isEasy);

  const OLD_SAVE = Object.fromEntries(
    Object.keys(GAME_SKILLS)
      .filter((id) => /^[K1]\./.test(id))
      .map((id, i) => [id, { box: 3, lastSeen: 100 - i, passed: true }]),
  );

  describe.each([
    ["of the game", GAME_SKILLS],
    ["of the game and all planned ones", ALL_SKILLS],
  ])("with the skills %s", (_, skills) => {
    it("lets a player who finds grade 1 hard be right often enough", () => {
      const games = Array.from({ length: 50 }, () =>
        playSkills(500, (id) => (isEasy(id) ? 0.85 : 0.4), makeStubTree(skills)),
      );
      expect(shareOfRight(games)).toBeGreaterThan(0.48);
      const wrongRuns = games.map((asked) => {
        const answers = asked.map(({ isRight }) => (isRight ? " " : "x")).join("");
        return Math.max(...answers.split(" ").map((run) => run.length));
      });
      expect(median(wrongRuns)).toBeLessThanOrEqual(9);
    });

    it("lets a player who is weak in one branch be right often enough", () => {
      const games = Array.from({ length: 50 }, () =>
        playSkills(500, (id) => (id.includes("OA") ? 0.9 : 0.35), makeStubTree(skills)),
      );
      expect(shareOfRight(games)).toBeGreaterThan(0.55);
    });

    it.each([
      ["a new game", {}, 0],
      ["a save with all skills up to grade 1 passed", OLD_SAVE, 100],
    ])("never asks two new skills in a row in %s", (_, saved, encounter) => {
      for (let game = 0; game < 20; game++) {
        const tree = makeStubTree(skills);
        tree.restore(saved, encounter);
        const seen = new Set(Object.keys(saved));
        const isNew = playSkills(200, () => 0.8, tree).map(({ skill }) => {
          if (seen.has(skill)) return false;
          seen.add(skill);
          return true;
        });
        expect(isNew.some((value, i) => value && isNew[i + 1])).toBe(false);
        expect(isNew.filter(Boolean).length).toBeGreaterThan(0);
      }
    });

    it("asks a very good player each skill now and then", () => {
      const longestWaits = Array.from({ length: 12 }, () => {
        const lastAsked = new Map<string, number>();
        const waits = playSkills(1000, () => 0.97, makeStubTree(skills)).map(({ skill }, i) => {
          const wait = i - (lastAsked.get(skill) ?? i);
          lastAsked.set(skill, i);
          return wait;
        });
        return Math.max(...waits);
      });
      expect(mean(longestWaits)).toBeLessThan(170);
    });

    const GOOD_PLAYER_AGE = 150;
    const goodPlayers: GameSession["skillStates"][] = [];

    /** Players with 85% right, who passed all easy skills. The same in each test: they take long. */
    function getGoodPlayers(tree: SkillTree<string>, session: GameSession) {
      while (goodPlayers.length < GOOD_PLAYERS) {
        tree.reseed();
        playSkills(GOOD_PLAYER_AGE, () => 0.85, tree);
        if (EASY.every((id) => tree.getState(id)?.passed))
          goodPlayers.push(structuredClone(session.skillStates));
      }
      return goodPlayers;
    }

    it("seldom asks the easy skills once the skills above them are known", () => {
      const session = makeSession();
      const tree = makeStubTree(skills, session);
      const games = getGoodPlayers(tree, session).map((states) => {
        tree.restore(states, GOOD_PLAYER_AGE);
        return playSkills(150, () => 0.85, tree).map(({ skill }) => (isEasy(skill) ? skill : ""));
      });
      const shares = games.map((asked) => asked.slice(0, 60).filter(Boolean).length / 60);
      // About 6%, and 26% without fading. The goal is 12%; the rest is for luck.
      expect(mean(shares)).toBeLessThan(0.13);
      const complete = games.filter((asked) => EASY.every((id) => asked.includes(id)));
      expect(complete.length).toBeGreaterThan(0.95 * GOOD_PLAYERS);
    });

    it("soon asks a faded skill again after a wrong answer", () => {
      const session = makeSession();
      const tree = makeStubTree(skills, session);
      const waits = getGoodPlayers(tree, session).map((states) => {
        tree.restore(states, GOOD_PLAYER_AGE);
        let missed: string;
        do {
          const problem = tree.getNextProblem();
          missed = problem.standard;
          tree.gradeAnswer(problem.id, isEasy(missed) ? 999 : 2);
        } while (!isEasy(missed));
        let wait = 1;
        while (wait <= 30 && playSkills(1, () => 0.85, tree)[0].skill !== missed) wait++;
        return wait;
      });
      const shareOver = (limit: number) => mean(waits.map((wait) => (wait > limit ? 1 : 0)));
      expect(shareOver(10)).toBeLessThan(0.05);
      expect(shareOver(30)).toBeLessThanOrEqual(0.005);
    });
  });

  // Only the skills up to grade 1, so the limit does not depend on how many come later.
  it("soon shows a player with 80% right all skills up to grade 1", () => {
    const skills = Object.fromEntries(
      Object.entries(GAME_SKILLS).filter(([id]) => /^[K1]\./.test(id)),
    );
    const lastSkill = Array.from({ length: RUNS }, () => {
      const asked = playSkills(400, () => 0.8, makeStubTree(skills)).map(({ skill }) => skill);
      return 1 + Math.max(...Object.keys(skills).map((id) => asked.indexOf(id)));
    });
    // About 72. The rest is for luck.
    expect(mean(lastSkill)).toBeLessThan(80);
  });
});

describe("SkillTree.getProgress", () => {
  const A = { box: 2, lastSeen: 1, passed: true };
  /** C needs A and B. */
  function makeTree(states: GameSession["skillStates"]): SkillTree<TestId> {
    const gameSession = makeSession();
    const tree = new SkillTree<TestId>(gameSession);
    tree.register({ id: "A", prerequisites: [], generate: makeGenerator("A") });
    tree.register({ id: "B", prerequisites: [], generate: makeGenerator("B") });
    tree.register({ id: "C", prerequisites: ["A", "B"], generate: makeGenerator("C") });
    gameSession.skillStates = states;
    return tree;
  }

  it.each<[string, GameSession["skillStates"], SkillProgress]>([
    ["no records at all", {}, "ahead"],
    ["one of two prerequisites passed", { A }, "ahead"],
    ["all passed, not asked yet", { A, B: A }, "working_on"],
    ["asked once, right", { A, B: A, C: { box: 1, lastSeen: 3 } }, "working_on"],
    ["asked before a prerequisite was new", { C: { box: 0, lastSeen: 3 } }, "working_on"],
    ["passed", { C: A }, "complete"],
    ["passed, then missed", { C: { box: 0, lastSeen: 9, passed: true } }, "refreshing"],
    ["passed, missed, then right once", { C: { box: 1, lastSeen: 9, passed: true } }, "refreshing"],
  ])("%s", (_, states, progress) => {
    const before = JSON.stringify(states);
    const tree = makeTree(states);
    expect(tree.getProgress("C")).toBe(progress);
    expect(tree.listMissing("C")).toEqual((["A", "B"] as const).filter((id) => !states[id]));
    expect(JSON.stringify(states)).toBe(before);
  });

  it("starts a new game with the first skill open and the others ahead", () => {
    const tree = createSkillTree(makeSession());
    const open = SKILL_NODES.filter(({ id }) => tree.getProgress(id) !== "ahead");
    expect(open.map(({ id }) => id)).toEqual(["K.OA.A.5"]);
  });

  it("reads a save from before `passed` was stored", () => {
    const tree = createSkillTree(makeSession());
    tree.restore({ "K.OA.A.5": { box: 3, lastSeen: 4 }, "K.OA.A.2": { box: 1, lastSeen: 5 } }, 5);
    expect(tree.getProgress("K.OA.A.5")).toBe("complete");
    expect(tree.getProgress("K.OA.A.2")).toBe("working_on");
    expect(tree.getProgress("K.OA.A.3")).toBe("ahead");
  });

  it("calls a skill ahead exactly as long as the game does not ask it", () => {
    const tree = createSkillTree(makeSession());
    const idle = new Map<SkillNodeId, number>();
    for (let i = 0; i < 1500; i++) {
      const progress = new Map(SKILL_NODES.map(({ id }) => [id, tree.getProgress(id)]));
      const problem = tree.getNextProblem();
      expect(progress.get(problem.standard as SkillNodeId)).not.toBe("ahead");
      const { expected } = gradeProblem(problem, NaN);
      tree.gradeAnswer(problem.id, Math.random() < 0.8 ? expected : NaN);
      // An open skill that was never asked has its turn soon.
      for (const { id } of SKILL_NODES) {
        const isWaiting = progress.get(id) === "working_on" && tree.getState(id)!.lastSeen === 0;
        idle.set(id, isWaiting ? (idle.get(id) ?? 0) + 1 : 0);
      }
      expect(Math.max(...idle.values())).toBeLessThan(SKILL_NODES.length);
    }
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
