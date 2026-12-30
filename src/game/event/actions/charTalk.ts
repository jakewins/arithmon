import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import { t } from "../../i18n";
import { formatText } from "../../textFormatter";
import { debugBridge } from "../../debug";
import { DialogBox } from "../ui/dialogBox";
import { getNpc, type NpcSpeech } from "../../data/npcs";

/**
 * Shows one of the character's own lines from the registry (`src/game/data/npcs.ts`).
 *
 *   char_talk <character>,<field>[,place]
 *
 * The place is ignored. No campaign character has lines that depend on it.
 */
class CharTalkAction implements EventAction {
  type = "char_talk";
  screen = "DialogState";
  done = false;

  private npcSlug: string;
  private field: keyof NpcSpeech;
  private text = "";
  private box?: DialogBox;

  constructor(args: string[]) {
    this.npcSlug = args[0];
    this.field = (args[1] ?? "greeting") as keyof NpcSpeech;
  }

  start(ctx: EventContext): void {
    const msgid = getNpc(this.npcSlug)?.speech?.[this.field];
    if (!msgid) {
      console.error(`char_talk: ${this.npcSlug} has no "${this.field}" line`);
      this.done = true;
      return;
    }
    this.text = formatText(t(msgid));
    // Upstream shows one page here, with a new line for each "\n".
    this.box = new DialogBox(ctx.scene, [this.text]);
    this.box.start();
    debugBridge.emit("dialog_opened", { text: this.text });
  }

  update(ctx: EventContext, dt: number): void {
    if (!this.box) {
      this.done = true;
      return;
    }
    this.box.update(dt, ctx.interactPressed);
    if (this.box.isDone) this.done = true;
  }

  cleanup(): void {
    if (this.box) {
      this.box.destroy();
      debugBridge.emit("dialog_closed", {});
    }
  }
}

registerAction("char_talk", (args) => new CharTalkAction(args));
