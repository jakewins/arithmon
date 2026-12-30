import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import { debugBridge } from "../../debug";
import { NameEntry } from "../ui/nameEntry";

/**
 * rename_player player,random: the player enters a name.
 * rename_player [player,]<name>: the player gets this name. Upstream does not have this form.
 */
class RenamePlayerAction implements EventAction {
  type = "rename_player";
  screen = "InputMenu";
  done = false;

  private entry?: NameEntry;

  constructor(private args: string[]) {}

  start(ctx: EventContext): void {
    const { player } = ctx.session;
    const name = this.args[this.args.length - 1];
    if (name !== "random") {
      player.name = name;
      this.done = true;
      return;
    }
    this.entry = new NameEntry(ctx.scene, player.name);
    debugBridge.emit("rename_started", { initial: player.name });
  }

  update(ctx: EventContext, dt: number): void {
    this.entry?.update(dt, ctx.hasFocus ?? false);
    if (this.entry?.result === undefined) return;
    ctx.session.player.name = this.entry.result;
    this.done = true;
  }

  cleanup(): void {
    this.entry?.destroy();
  }
}

registerAction("rename_player", (args) => new RenamePlayerAction(args));
