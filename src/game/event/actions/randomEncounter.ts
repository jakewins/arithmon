import type { EventAction, EventContext, EventDef } from "../types";
import { registerAction } from "../registry";
import {
  chancePerStep,
  encounterDebugFlags,
  getEncounterTable,
  isDaytime,
  rollStep,
} from "../../data/encounters";
import { Monster, getLeadMonster } from "../../model/Monster";
import { session } from "../../session";
import { debugBridge } from "../../debug";
import { getMapDef } from "../../data/maps";

/**
 * Tuxemon syntax:
 *   random_encounter <encounter_slug>[,<chance out of 100>]
 *
 * Runs once for each completed step, because its event has `is char_moved player` or
 * `is check_char_parameter player,moving,1`. If `rollStep` gives a monster, starts a wild combat with it.
 *
 * Single-frame when no encounter triggers. Multi-frame when combat starts
 * (stays done=false until CombatScene shuts down).
 */
class RandomEncounterAction implements EventAction {
  type = "random_encounter";
  done = false;
  private encounterSlug: string;
  private chance: number | undefined;

  constructor(args: string[]) {
    this.encounterSlug = args[0] ?? "";
    this.chance = args[1] ? Number(args[1]) : undefined;
  }

  start(ctx: EventContext, event?: EventDef): void {
    if (encounterDebugFlags.suppress) {
      this.done = true;
      return;
    }

    const table = getEncounterTable(this.encounterSlug);
    if (!table) {
      console.warn(`random_encounter: no encounter table for "${this.encounterSlug}"`);
      this.done = true;
      return;
    }

    const lead = getLeadMonster(session.player.monsters);
    if (!lead) {
      console.warn("random_encounter: player has no usable monsters");
      this.done = true;
      return;
    }

    const chance = encounterDebugFlags.forceRoll
      ? 100
      : chancePerStep(this.chance, event?.conditions ?? []);
    const wild = rollStep(table, chance, isDaytime(session.timeStage));
    if (!wild) {
      this.done = true;
      return;
    }
    const enemyMonster = Monster.spawn(wild.slug, wild.level);
    enemyMonster.expModifier = wild.expModifier;
    debugBridge.emit("encounter_started", { monster: wild.slug, level: wild.level });

    ctx.controls.locked = true;
    ctx.scene.scene.pause();
    const mapKey = (ctx.scene as { mapKey?: string }).mapKey;
    const environment = mapKey ? getMapDef(mapKey).environment : undefined;
    ctx.scene.scene.launch("CombatScene", {
      playerMonster: lead,
      enemyMonster,
      party: session.player.monsters,
      inventory: session.player.inventory,
      environment,
    });

    ctx.scene.scene.get("CombatScene").events.once("shutdown", () => {
      ctx.controls.locked = false;
      this.done = true;

      // Check for whiteout — all party monsters fainted
      const allFainted = session.player.monsters.every((m) => m.fainted);
      if (allFainted) {
        (ctx.scene as { triggerWhiteout?: () => void }).triggerWhiteout?.();
      }
    });
  }

  update(): void {
    // Waits for CombatScene shutdown
  }

  cleanup(): void {}
}

registerAction("random_encounter", (args) => new RandomEncounterAction(args));
