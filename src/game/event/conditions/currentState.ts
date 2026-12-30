import type { EventCondition, EventContext } from "../types";
import { registerCondition } from "../registry";

const SCENE_TO_STATE: Record<string, string> = {
  OverworldScene: "WorldState",
  CombatScene: "CombatState",
  JournalScene: "JournalState",
  MonsterInfoScene: "JournalInfoState",
  PauseMenuScene: "PauseState",
  PartyScreenScene: "PartyState",
};

class CurrentStateCondition implements EventCondition {
  type = "current_state";

  private states: string[];

  constructor(args: string[]) {
    // Syntax: current_state WorldState or current_state WorldState:DialogState
    this.states = args[0].split(":");
  }

  test(ctx: EventContext): boolean {
    const top = ctx.screens?.[ctx.screens.length - 1];
    if (top) return this.states.includes(top.state);
    const sceneKey = ctx.scene.scene?.key;
    if (!sceneKey) return false;
    const state = SCENE_TO_STATE[sceneKey] ?? sceneKey;
    return this.states.includes(state);
  }
}

registerCondition("current_state", (args) => new CurrentStateCondition(args));
