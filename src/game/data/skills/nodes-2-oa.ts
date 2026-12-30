import type { GameSkill, SkillNodeId } from "../../skilltree";
import { generate as generate2OAB2 } from "./2-oa-b2";
import { generate as generate2OAC3 } from "./2-oa-c3";

export type Node2OaId = "2.OA.B.2" | "2.OA.C.3";

export const NODES_2_OA: GameSkill<Node2OaId, SkillNodeId>[] = [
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
];
