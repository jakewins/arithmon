import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import { t } from "../../i18n";
import { formatText } from "../../textFormatter";
import { debugBridge } from "../../debug";
import { DialogBox, toPages } from "../ui/dialogBox";

/**
 * translated_dialog <key>[,portrait][,place][,across][,down][,style]
 *
 * Upstream loads the portrait but never draws it, so we ignore it.
 */
class TranslatedDialogAction implements EventAction {
  type = "translated_dialog";
  screen = "DialogState";
  done = false;

  private box!: DialogBox;

  constructor(private args: string[]) {}

  start(ctx: EventContext): void {
    const [key, , place, across, down, style] = this.args;
    const text = formatText(t(key));
    this.box = new DialogBox(ctx.scene, toPages(text), { place, across, down, style });
    this.box.start();
    debugBridge.emit("dialog_opened", { text });
  }

  update(ctx: EventContext, dt: number): void {
    this.box.update(dt, ctx.interactPressed);
    if (this.box.isDone) this.done = true;
  }

  cleanup(): void {
    this.box.destroy();
    debugBridge.emit("dialog_closed", {});
  }
}

registerAction("translated_dialog", (args) => new TranslatedDialogAction(args));
