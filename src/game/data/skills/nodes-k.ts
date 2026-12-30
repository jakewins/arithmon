import type { GameSkill, SkillNodeId } from "../../skilltree";
import { generate as generateKOAA5 } from "./k-oa-a5";
import { generate as generateKOAA2 } from "./k-oa-a2";
import { generate as generateKOAA4 } from "./k-oa-a4";
import { generate as generateKOAA3 } from "./k-oa-a3";
import { generate as generateKNBTA1 } from "./k-nbt-a1";

export type NodeKId = "K.OA.A.5" | "K.OA.A.2" | "K.OA.A.4" | "K.OA.A.3" | "K.NBT.A.1";

export const NODES_K: GameSkill<NodeKId, SkillNodeId>[] = [
  {
    id: "K.OA.A.5",
    name: "Add and subtract to 5",
    example: "3 + 2 = ?",
    prerequisites: [],
    generate: generateKOAA5,
  },
  {
    id: "K.OA.A.2",
    name: "Add and subtract to 10",
    example: "9 - 4 = ?",
    prerequisites: ["K.OA.A.5"],
    generate: generateKOAA2,
  },
  {
    id: "K.OA.A.4",
    name: "Make 10",
    example: "7 + ? = 10",
    prerequisites: ["K.OA.A.3"],
    generate: generateKOAA4,
  },
  {
    id: "K.OA.A.3",
    name: "Split a number in two",
    example: "Which pair of numbers makes 7?",
    prerequisites: ["K.OA.A.2"],
    generate: generateKOAA3,
  },
  {
    id: "K.NBT.A.1",
    name: "Numbers from 11 to 19",
    example: "17 = 10 + ?",
    prerequisites: ["K.OA.A.3"],
    generate: generateKNBTA1,
  },
];
