import type { GameSkill, SkillNodeId } from "../../skilltree";
import { generate as generate2NBTA2 } from "./2-nbt-a2";

export type Node2NbtId = "2.NBT.A.2";

export const NODES_2_NBT: GameSkill<Node2NbtId, SkillNodeId>[] = [
  {
    id: "2.NBT.A.2",
    name: "Count to 1000",
    example: "Count by fives: 135, 140, ?",
    prerequisites: ["1.NBT.B.2"],
    generate: generate2NBTA2,
  },
];
