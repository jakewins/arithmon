import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import { t } from "../../i18n";
import { formatText } from "../../textFormatter";
import { debugBridge } from "../../debug";
import { ChoiceMenu } from "../ui/choiceMenu";

/** translated_dialog_choice <key>:<key>...,<variable>[,must_choose]. With the last, which is ours, nobody can go back. */
class TranslatedDialogChoiceAction implements EventAction {
  type = "translated_dialog_choice";
  screen = "ChoiceState";
  done = false;

  private options: string[] = [];
  private labels: string[] = [];
  private menu!: ChoiceMenu;

  constructor(private args: string[]) {}

  start(ctx: EventContext): void {
    this.options = formatText(this.args[0]).split(":");
    this.labels = this.options.map((option) => t(option).toUpperCase());
    this.menu = new ChoiceMenu(ctx.scene, this.labels, this.args[2] !== "must_choose");
    debugBridge.emit("choice_presented", { options: this.labels });
  }

  update(ctx: EventContext, dt: number): void {
    const forced = ctx.debugChoiceOverride;
    if (forced !== undefined && forced >= 0 && forced < this.options.length) {
      this.menu.selected = forced;
      this.choose(ctx);
      return;
    }

    this.menu.update(dt, ctx.hasFocus ?? false, ctx.interactPressed);
    switch (this.menu.result) {
      case "chosen":
        this.choose(ctx);
        break;
      case "cancelled":
        // As upstream, the variable stays as it was and the event goes on.
        debugBridge.emit("choice_cancelled", {});
        this.done = true;
        break;
    }
  }

  cleanup(): void {
    this.menu.destroy();
  }

  private choose(ctx: EventContext): void {
    const index = this.menu.selected;
    ctx.variables.set(this.args[1], this.options[index]);
    debugBridge.emit("choice_selected", { index, text: this.labels[index] });
    this.done = true;
  }
}

registerAction("translated_dialog_choice", (args) => new TranslatedDialogChoiceAction(args));
