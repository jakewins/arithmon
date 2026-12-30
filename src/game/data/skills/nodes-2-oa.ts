import type { GameSkill, SkillNodeId } from "../../skilltree";
import { generate as generate2OAA1 } from "./2-oa-a1";
import { generate as generate2OAA1TwoSteps } from "./2-oa-a1-two-steps";
import { generate as generate2OAB2 } from "./2-oa-b2";
import { generate as generate2OAC3 } from "./2-oa-c3";
import { generate as generate2OAC4 } from "./2-oa-c4";

/** A skill that is only a part of a standard has a hyphen in its id, which no standard has. */
export type Node2OaId = "2.OA.A.1" | "2.OA.A.1-two-steps" | "2.OA.B.2" | "2.OA.C.3" | "2.OA.C.4";

export const NODES_2_OA: GameSkill<Node2OaId, SkillNodeId>[] = [
  {
    id: "2.OA.A.1",
    name: "Stories to 100",
    example: "34 birds. 27 more came. How many?",
    prerequisites: ["1.NBT.C.4", "1.NBT.C.5", "1.NBT.C.6", "1.OA.A.1"],
    generate: generate2OAA1,
  },
  {
    id: "2.OA.A.1-two-steps",
    name: "Stories with two steps",
    example: "34 birds. 12 come, 5 go. How many?",
    // The steps have a new ten, and three numbers are in the story.
    prerequisites: ["1.OA.A.2", "2.OA.A.1", "2.NBT.B.5"],
    generate: generate2OAA1TwoSteps,
  },
  {
    id: "2.OA.B.2",
    name: "Facts to 20 by heart",
    example: "15 - 9 = ?",
    prerequisites: ["1.OA.C.6"],
    generate: generate2OAB2,
  },
  {
    id: "2.OA.C.3",
    name: "Odd and even numbers",
    example: "Is 14 odd or even?",
    prerequisites: ["1.OA.D.7"],
    generate: generate2OAC3,
  },
  {
    id: "2.OA.C.4",
    name: "Add equal rows",
    example: "3 rows of 4 stars. How many stars?",
    prerequisites: ["1.OA.D.7"],
    generate: generate2OAC4,
  },
];
