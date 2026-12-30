import type { ConditionDef, EventCondition, EventContext } from "../types";
import { registerCondition } from "../registry";

const SCENE_TO_STATE: Record<string, string> = {
  OverworldScene: "WorldState",
  CombatScene: "CombatState",
  JournalScene: "JournalState",
  MonsterInfoScene: "JournalInfoState",
  PauseMenuScene: "WorldMenuState",
  PartyScreenScene: "PartyState",
};

/** The states that a `current_state` condition names, as in `WorldState:DialogState`. None for others. */
export function statesOf({ type, args }: ConditionDef): string[] {
  return type === "current_state" ? (args[0] ?? "").split(":") : [];
}

class CurrentStateCondition implements EventCondition {
  type = "current_state";

  private states: string[];

  constructor(args: string[]) {
    // Syntax: current_state WorldState or current_state WorldState:DialogState
    this.states = args[0].split(":");
  }

  test(ctx: EventContext): boolean {
    // A battle ends between two frames. Then its screen is closed, though its event has not gone on yet.
    const open = ctx.screens?.filter((s) => !s.action?.done) ?? [];
    const top = open[open.length - 1];
    if (top) return this.states.includes(top.state);
    const sceneKey = ctx.scene.scene?.key;
    if (!sceneKey) return false;
    const state = SCENE_TO_STATE[sceneKey] ?? sceneKey;
    return this.states.includes(state);
  }
}

registerCondition("current_state", (args) => new CurrentStateCondition(args));
