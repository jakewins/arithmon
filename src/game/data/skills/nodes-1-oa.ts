import type { GameSkill, SkillNodeId } from "../../skilltree";
import { generate as generate1OAC6 } from "./1-oa-c6";
import { generate as generate1OAB3 } from "./1-oa-b3";
import { generate as generate1OAB4 } from "./1-oa-b4";
import { generate as generate1OAC5 } from "./1-oa-c5";
import { generate as generate1OAD7 } from "./1-oa-d7";
import { generate as generate1OAD8 } from "./1-oa-d8";
import { generate as generate1OAA1 } from "./1-oa-a1";
import { generate as generate1OAA2 } from "./1-oa-a2";

export type Node1OaId =
  | "1.OA.B.3"
  | "1.OA.C.5"
  | "1.OA.C.6"
  | "1.OA.B.4"
  | "1.OA.D.7"
  | "1.OA.D.8"
  | "1.OA.A.1"
  | "1.OA.A.2";

export const NODES_1_OA: GameSkill<Node1OaId, SkillNodeId>[] = [
  {
    id: "1.OA.B.3",
    name: "Add in any order",
    example: "5 + 2 = 7. So 2 + 5 = ?",
    prerequisites: ["K.OA.A.2"],
    generate: generate1OAB3,
  },
  {
    id: "1.OA.C.5",
    name: "Count on and count back",
    example: "Start at 7. Count on 3. Where are you?",
    prerequisites: ["K.OA.A.2"],
    generate: generate1OAC5,
  },
  {
    id: "1.OA.C.6",
    name: "Add and subtract to 20",
    example: "9 + 4 = ?",
    prerequisites: ["1.OA.B.3", "1.OA.B.4", "1.OA.C.5", "K.OA.A.4"],
    generate: generate1OAC6,
  },
  {
    id: "1.OA.B.4",
    name: "Find what to add",
    example: "7 + ? = 12",
    prerequisites: ["K.OA.A.2"],
    generate: generate1OAB4,
  },
  {
    id: "1.OA.D.7",
    name: "Are both sides equal?",
    example: "Is 5 = 6 + 1 true or false?",
    prerequisites: ["1.OA.C.6"],
    generate: generate1OAD7,
  },
  {
    id: "1.OA.D.8",
    name: "Find the missing number",
    example: "9 - ? = 5",
    prerequisites: ["1.OA.D.7"],
    generate: generate1OAD8,
  },
  {
    id: "1.OA.A.1",
    name: "Number stories",
    example: "Max had 7 gems. Max lost 2. How many now?",
    prerequisites: ["1.OA.C.6", "1.OA.D.8"],
    generate: generate1OAA1,
  },
  {
    id: "1.OA.A.2",
    name: "Stories with 3 numbers",
    example: "3 red, 5 blue and 2 green gems. How many?",
    prerequisites: ["1.OA.A.1"],
    generate: generate1OAA2,
  },
];
