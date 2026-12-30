import type { SkillNode, SkillNodeId } from "../../skilltree";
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

export const NODES_1_OA: SkillNode<Node1OaId, SkillNodeId>[] = [
  { id: "1.OA.B.3", prerequisites: ["K.OA.A.2"], generate: generate1OAB3 },
  { id: "1.OA.C.5", prerequisites: ["K.OA.A.2"], generate: generate1OAC5 },
  {
    id: "1.OA.C.6",
    prerequisites: ["1.OA.B.3", "1.OA.B.4", "1.OA.C.5", "K.OA.A.4"],
    generate: generate1OAC6,
  },
  { id: "1.OA.B.4", prerequisites: ["K.OA.A.2"], generate: generate1OAB4 },
  { id: "1.OA.D.7", prerequisites: ["1.OA.C.6"], generate: generate1OAD7 },
  { id: "1.OA.D.8", prerequisites: ["1.OA.D.7"], generate: generate1OAD8 },
  { id: "1.OA.A.1", prerequisites: ["1.OA.C.6", "1.OA.D.8"], generate: generate1OAA1 },
  { id: "1.OA.A.2", prerequisites: ["1.OA.A.1"], generate: generate1OAA2 },
];
