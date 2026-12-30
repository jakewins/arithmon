import type { SkillNode, SkillNodeId } from "../../skilltree";
import { generate as generateKOAA5 } from "./k-oa-a5";
import { generate as generateKOAA2 } from "./k-oa-a2";
import { generate as generateKOAA4 } from "./k-oa-a4";
import { generate as generateKOAA3 } from "./k-oa-a3";
import { generate as generateKNBTA1 } from "./k-nbt-a1";

export type NodeKId = "K.OA.A.5" | "K.OA.A.2" | "K.OA.A.4" | "K.OA.A.3" | "K.NBT.A.1";

export const NODES_K: SkillNode<NodeKId, SkillNodeId>[] = [
  { id: "K.OA.A.5", prerequisites: [], generate: generateKOAA5 },
  { id: "K.OA.A.2", prerequisites: ["K.OA.A.5"], generate: generateKOAA2 },
  { id: "K.OA.A.4", prerequisites: ["K.OA.A.2"], generate: generateKOAA4 },
  { id: "K.OA.A.3", prerequisites: ["K.OA.A.2"], generate: generateKOAA3 },
  { id: "K.NBT.A.1", prerequisites: ["K.OA.A.3", "K.OA.A.4"], generate: generateKNBTA1 },
];
