import type { GameSkill, SkillNodeId } from "../../skilltree";
import { generate as generate2NBTA1 } from "./2-nbt-a1";
import { generate as generate2NBTA2 } from "./2-nbt-a2";
import { generate as generate2NBTA3 } from "./2-nbt-a3";
import { generate as generate2NBTA4 } from "./2-nbt-a4";
import { generate as generate2NBTB5 } from "./2-nbt-b5";
import { generate as generate2NBTB6 } from "./2-nbt-b6";
import { generate as generate2NBTB7 } from "./2-nbt-b7";
import { generate as generate2NBTB7NewTens } from "./2-nbt-b7-new-tens";
import { generate as generate2NBTB8 } from "./2-nbt-b8";
import { generate as generate2NBTB9 } from "./2-nbt-b9";

export type Node2NbtId =
  | "2.NBT.A.2"
  | "2.NBT.A.1"
  | "2.NBT.A.3"
  | "2.NBT.A.4"
  | "2.NBT.B.5"
  | "2.NBT.B.6"
  | "2.NBT.B.7"
  | "2.NBT.B.7-new-tens"
  | "2.NBT.B.8"
  | "2.NBT.B.9";

export const NODES_2_NBT: GameSkill<Node2NbtId, SkillNodeId>[] = [
  {
    id: "2.NBT.A.2",
    name: "Count to 1000",
    example: "Count by fives: 135, 140, ?",
    prerequisites: ["1.NBT.B.2"],
    generate: generate2NBTA2,
  },
  {
    id: "2.NBT.A.1",
    name: "Hundreds, tens and ones",
    example: "Put 706 in hundreds, tens and ones.",
    prerequisites: ["1.NBT.B.2", "2.NBT.A.2"],
    generate: generate2NBTA1,
  },
  {
    id: "2.NBT.A.3",
    name: "Numbers in words",
    example: "seven hundred six = ?",
    prerequisites: ["2.NBT.A.1"],
    generate: generate2NBTA3,
  },
  {
    id: "2.NBT.A.4",
    name: "Compare to 1000",
    example: "305 ? 350",
    prerequisites: ["2.NBT.A.1"],
    generate: generate2NBTA4,
  },
  {
    id: "2.NBT.B.5",
    name: "Plus and minus to 100",
    example: "63 - 27 = ?",
    prerequisites: ["1.NBT.C.4", "1.NBT.C.5", "1.NBT.C.6", "2.OA.B.2"],
    generate: generate2NBTB5,
  },
  {
    id: "2.NBT.B.7",
    name: "Plus and minus to 1000",
    example: "346 + 23 = ?",
    prerequisites: ["2.NBT.A.1", "2.NBT.B.5"],
    generate: generate2NBTB7,
  },
  {
    id: "2.NBT.B.7-new-tens",
    name: "New tens and hundreds",
    example: "346 + 225 = ?",
    prerequisites: ["2.NBT.B.7"],
    generate: generate2NBTB7NewTens,
  },
  {
    id: "2.NBT.B.6",
    name: "Add three or four numbers",
    example: "25 + 43 + 15 = ?",
    prerequisites: ["2.NBT.A.1", "2.NBT.B.7"],
    generate: generate2NBTB6,
  },
  {
    id: "2.NBT.B.8",
    name: "10 or 100 more or less",
    example: "What is 100 more than 457?",
    prerequisites: ["2.NBT.A.1"],
    generate: generate2NBTB8,
  },
  {
    id: "2.NBT.B.9",
    name: "Why it works",
    example: "39 + 26 = 40 + ?",
    prerequisites: ["1.OA.B.3", "1.OA.B.4", "2.NBT.B.5"],
    generate: generate2NBTB9,
  },
];
