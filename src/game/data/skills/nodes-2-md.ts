import { generate as generate2MDB5 } from "./2-md-b5";
import { generate as generate2MDB6 } from "./2-md-b6";
import type { GameSkill, SkillNodeId } from "../../skilltree";

export type Node2MdId = "2.MD.B.5" | "2.MD.B.6";

export const NODES_2_MD: GameSkill<Node2MdId, SkillNodeId>[] = [
  {
    id: "2.MD.B.6",
    name: "Jumps on the number line",
    example: "Show 40 + 25 on the line.",
    prerequisites: ["2.NBT.B.5"],
    generate: generate2MDB6,
  },
  {
    id: "2.MD.B.5",
    name: "Stories about length",
    example: "20 feet of rope. Cut 5. How many?",
    prerequisites: ["2.OA.A.1", "2.MD.B.6"],
    generate: generate2MDB5,
  },
];
