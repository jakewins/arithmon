import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import { debugBridge } from "../../debug";
import { formatText } from "../../textFormatter";
import { MonsterChoice } from "../ui/monsterChoice";

/** choice_monster <slug>:<slug>...,<variable> */
class ChoiceMonsterAction implements EventAction {
  type = "choice_monster";
  screen = "ChoiceMonster";
  done = false;

  private slugs: string[] = [];
  private window!: MonsterChoice;

  constructor(private args: string[]) {}

  start(ctx: EventContext): void {
    this.slugs = formatText(this.args[0]).split(":");
    this.window = new MonsterChoice(ctx.scene, this.slugs);
    debugBridge.emit("choice_presented", { options: this.slugs });
  }

  update(ctx: EventContext, dt: number): void {
    this.window.update(dt);
    const picked = this.slugs[ctx.debugChoiceOverride ?? -1] ?? this.window.result;
    if (picked === undefined) return;
    ctx.variables.set(this.args[1], picked);
    debugBridge.emit("choice_selected", { index: this.slugs.indexOf(picked), text: picked });
    this.done = true;
  }

  cleanup(): void {
    this.window.destroy();
  }
}

registerAction("choice_monster", (args) => new ChoiceMonsterAction(args));
