import type { GameSkill, SkillNodeId } from "../../skilltree";
import { generate as generate1NBTA1 } from "./1-nbt-a1";
import { generate as generate1NBTB2 } from "./1-nbt-b2";
import { generate as generate1NBTB3 } from "./1-nbt-b3";
import { generate as generate1NBTC5 } from "./1-nbt-c5";
import { generate as generate1NBTC4 } from "./1-nbt-c4";
import { generate as generate1NBTC6 } from "./1-nbt-c6";

export type Node1NbtId =
  | "1.NBT.A.1"
  | "1.NBT.B.2"
  | "1.NBT.B.3"
  | "1.NBT.C.5"
  | "1.NBT.C.4"
  | "1.NBT.C.6";

export const NODES_1_NBT: GameSkill<Node1NbtId, SkillNodeId>[] = [
  {
    id: "1.NBT.A.1",
    name: "Count to 120",
    example: "99, 100, ?, 102",
    prerequisites: ["K.NBT.A.1"],
    generate: generate1NBTA1,
  },
  {
    id: "1.NBT.B.2",
    name: "Tens and ones",
    example: "How many tens and ones in 74?",
    prerequisites: ["1.NBT.A.1", "K.NBT.A.1"],
    generate: generate1NBTB2,
  },
  {
    id: "1.NBT.B.3",
    name: "Which number is bigger?",
    example: "Is 27 greater or less than 25?",
    prerequisites: ["1.NBT.B.2"],
    generate: generate1NBTB3,
  },
  {
    id: "1.NBT.C.5",
    name: "10 more and 10 less",
    example: "What is 10 more than 63?",
    prerequisites: ["1.NBT.B.2"],
    generate: generate1NBTC5,
  },
  {
    id: "1.NBT.C.4",
    name: "Add to 100",
    example: "75 + 6 = ?",
    prerequisites: ["1.NBT.B.2", "1.OA.C.6"],
    generate: generate1NBTC4,
  },
  {
    id: "1.NBT.C.6",
    name: "Take away tens",
    example: "70 - 30 = ?",
    prerequisites: ["1.NBT.B.2"],
    generate: generate1NBTC6,
  },
];
