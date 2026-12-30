import { isDaytime, timeFacts } from "../../clock";
import {
  encounterDebugFlags,
  getEncounterTable,
  rollStep,
  type EncounterEntry,
  type WildMonster,
} from "../../data/encounters";
import { debugBridge } from "../../debug";
import { t } from "../../i18n";
import { Monster, getLeadMonster } from "../../model/Monster";
import { registerAction } from "../registry";
import type { EventAction, EventContext } from "../types";
import { DialogBox } from "../ui/dialogBox";
import { startWildBattle } from "../wildBattle";

/** Upstream's four stages together. */
const SECONDS_UNTIL_BITE = 4.5;
/** Out of 100. */
const BITE_CHANCE = 60;
/** Ours. Upstream shows nothing here, which looks as if the game hangs. */
const WAITING_TEXT = "You wait for a bite ...";

/** fish <rod>: ours alone, for a rod from the bag. After a wait a wild monster comes, or nothing. */
class FishAction implements EventAction {
  type = "fish";
  screen = "DialogState";
  done = false;

  private table: EncounterEntry[];
  private stage: "waiting" | "battle" | "nothing" = "waiting";
  private waited = 0;
  private box?: DialogBox;

  constructor([rod]: string[]) {
    const table = getEncounterTable(rod);
    if (!table) throw new Error(`fish: nothing to catch with "${rod}"`);
    this.table = table;
  }

  start(ctx: EventContext): void {
    this.show(ctx, WAITING_TEXT);
  }

  update(ctx: EventContext, dt: number): void {
    switch (this.stage) {
      case "waiting":
        this.box?.update(dt, false);
        this.waited += dt;
        if (this.waited >= SECONDS_UNTIL_BITE) this.endWait(ctx);
        break;
      case "nothing":
        this.box?.update(dt, ctx.interactPressed);
        this.done = this.box?.isDone ?? true;
        break;
      case "battle":
        break;
    }
  }

  cleanup(): void {
    this.hide();
  }

  private endWait(ctx: EventContext): void {
    this.hide();
    const lead = getLeadMonster(ctx.session.player.monsters);
    const wild = this.roll();
    if (!wild || !lead) {
      this.stage = "nothing";
      this.show(ctx, t("fishing_rod_failure"));
      return;
    }
    this.stage = "battle";
    const enemy = Monster.spawn(wild.slug, wild.level);
    enemy.expModifier = wild.expModifier;
    const { session } = ctx;
    const { environment } = session;
    session.environment = timeFacts().stage_of_day === "night" ? "night_ocean" : "ocean";
    startWildBattle(ctx, lead, enemy, () => (this.done = true));
    // The battle has its background now. The map's own comes back also if the game is left.
    session.environment = environment;
  }

  private roll(): WildMonster | null {
    if (encounterDebugFlags.suppress) return null;
    return rollStep(this.table, encounterDebugFlags.forceRoll ? 100 : BITE_CHANCE, isDaytime());
  }

  private show(ctx: EventContext, text: string): void {
    this.box = new DialogBox(ctx.scene, [text]);
    this.box.start();
    debugBridge.emit("dialog_opened", { text });
  }

  private hide(): void {
    if (!this.box) return;
    this.box.destroy();
    this.box = undefined;
    debugBridge.emit("dialog_closed", {});
  }
}

registerAction("fish", (args) => new FishAction(args));
