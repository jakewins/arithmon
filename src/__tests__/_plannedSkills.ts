import { SKILL_NODES } from "../game/skilltree";

/** The skills of `board/math/SKILLTREE.md` that are planned for grade 2, with their prerequisites. */
export const GRADE_2_SKILLS: Record<string, string[]> = {
  "2.OA.A.1": ["1.NBT.C.4", "1.NBT.C.5", "1.NBT.C.6", "1.OA.A.1"],
  "2.OA.A.1-two-steps": ["1.OA.A.2", "2.OA.A.1", "2.NBT.B.5"],
  "2.OA.B.2": ["1.OA.C.6"],
  "2.OA.C.3": ["1.OA.D.7"],
  "2.OA.C.4": ["1.OA.D.7"],
  "2.NBT.A.1": ["1.NBT.B.2", "2.NBT.A.2"],
  "2.NBT.A.2": ["1.NBT.B.2"],
  "2.NBT.A.3": ["2.NBT.A.1"],
  "2.NBT.A.4": ["2.NBT.A.1"],
  "2.NBT.B.5": ["1.NBT.C.4", "1.NBT.C.5", "1.NBT.C.6", "2.OA.B.2"],
  "2.NBT.B.6": ["2.NBT.A.1", "2.NBT.B.7"],
  "2.NBT.B.7": ["2.NBT.A.1", "2.NBT.B.5"],
  "2.NBT.B.7-new-tens": ["2.NBT.B.7"],
  "2.NBT.B.8": ["2.NBT.A.1"],
  "2.NBT.B.9": ["1.OA.B.3", "1.OA.B.4", "2.NBT.B.5"],
  "2.MD.B.5": ["2.OA.A.1", "2.MD.B.6"],
  "2.MD.B.6": ["2.NBT.B.5"],
  "2.MD.C.8": ["2.OA.A.1", "2.NBT.A.2"],
};

/** The skills of the game and all planned ones. */
export const ALL_SKILLS: { id: string; prerequisites: string[] }[] = [
  ...SKILL_NODES,
  ...Object.entries(GRADE_2_SKILLS)
    .filter(([id]) => !SKILL_NODES.some((node) => node.id === id))
    .map(([id, prerequisites]) => ({ id, prerequisites })),
];
