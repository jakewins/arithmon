import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import { getNpcParty } from "../../data/npcParties";
import { Monster } from "../../model/Monster";
import { session } from "../../session";
import { battleEnvironment } from "../../world/water";
import { getLeadMonster } from "../../model/Monster";
import { debugBridge } from "../../debug";
import { t } from "../../i18n";

/**
 * Tuxemon syntax:
 *
 *   start_battle <character1>,<character2>[,music]
 *
 * Without "player" the two characters fight each other, and the player only watches:
 * nothing of theirs changes, and the parties stay in `session.npcParties`, with their wounds.
 *
 * Either character may be "player"; the other is the NPC trainer. The NPC's
 * party is read from `session.npcParties` (populated dynamically by
 * `add_monster <slug>,<lvl>,<npc>`) first, then from the static `npcParties.ts`
 * registry. Multi-frame action: stays `done: false` until CombatScene shuts
 * down. Adds a win or a loss to `session.battleResults`, and sets `battle_last_result`
 * as upstream's `combat/utils.set_var` does.
 */
class StartBattleAction implements EventAction {
  type = "start_battle";
  screen = "CombatState";
  done = false;

  isWatched: boolean;

  private npcSlug: string;

  constructor(private args: string[]) {
    // Tolerate both legacy 1-arg form (just the NPC slug) and the upstream
    // 2-arg form (<player>,<npc> in either order).
    const char1 = args[0] ?? "";
    const char2 = args[1] ?? "";
    this.isWatched = char2 !== "" && char1 !== "player" && char2 !== "player";
    if (char2 && char2 !== "player") {
      this.npcSlug = char2;
    } else if (char1 && char1 !== "player") {
      this.npcSlug = char1;
    } else {
      this.npcSlug = char1;
    }
  }

  start(ctx: EventContext): void {
    if (this.isWatched) {
      this.startWatched(ctx);
      return;
    }
    // Prefer the dynamic per-NPC party (e.g. Billie's slot set by
    // `add_monster billie_choice,5,spyder_billie,...`); fall back to the
    // static registry so trainers without a cutscene-driven party still work.
    const dynamicParty = ctx.session.npcParties.get(this.npcSlug);
    const partyDef = getNpcParty(this.npcSlug);

    let enemyParty: Monster[];

    if (dynamicParty && dynamicParty.length > 0) {
      enemyParty = dynamicParty;
    } else if (partyDef) {
      enemyParty = partyDef.monsters.map((e) => Monster.spawn(e.slug, e.level));
    } else {
      console.warn(`start_battle: no party for NPC "${this.npcSlug}"`);
      this.done = true;
      return;
    }

    // Display name resolution mirrors upstream: prefer the static
    // `NPC_PARTIES` entry (hand-written), fall back to the .po (`spyder_billie`
    // -> "Billie"), and only show the raw slug if neither has a translation —
    // in which case `t()` already title-cases as a last-ditch fallback.
    const trainerName = partyDef?.name ?? t(this.npcSlug);

    const lead = getLeadMonster(session.player.monsters);
    if (!lead) {
      console.warn("start_battle: player has no usable monsters");
      this.done = true;
      return;
    }

    const enemyLead = enemyParty[0];

    debugBridge.emit("trainer_battle_started", {
      npc: this.npcSlug,
      trainerName,
      enemyParty: enemyParty.map((m) => ({ slug: m.slug, level: m.level })),
    });

    ctx.scene.scene.pause();
    ctx.scene.scene.launch("CombatScene", {
      playerMonster: lead,
      enemyMonster: enemyLead,
      party: session.player.monsters,
      inventory: session.player.inventory,
      isWild: false,
      enemyParty,
      trainerName,
      trainerSlug: this.npcSlug,
      environment: battleEnvironment(session),
    });

    ctx.scene.scene.get("CombatScene").events.once("shutdown", () => {
      const combatScene = ctx.scene.scene.get("CombatScene");
      const outcome = combatScene?.data?.get("outcome") as string | undefined;

      if (outcome === "win" || outcome === "lose" || outcome === "draw") {
        const won = outcome === "win";
        const result = outcome === "draw" ? "draw" : won ? "won" : "lost";
        session.battleResults.push({
          opponent: this.npcSlug,
          outcome: result,
          location: session.mapKey,
          turns: combatScene.data.get("turns") as number,
          timestamp: Date.now() / 1000,
        });
        ctx.variables.set("battle_last_result", result);
        if (result !== "draw") {
          ctx.variables.set("battle_last_winner", won ? "player" : this.npcSlug);
          ctx.variables.set("battle_last_loser", won ? this.npcSlug : "player");
        }
        ctx.variables.set("battle_last_trainer", this.npcSlug);
      }

      // Clear the dynamic slot so a re-fight doesn't reuse stale state — the
      // cutscene that triggered the fight re-runs `add_monster` each time.
      ctx.session.npcParties.delete(this.npcSlug);

      this.done = true;
    });
  }

  private startWatched(ctx: EventContext): void {
    const [first, second] = this.args;
    const [party, enemyParty] = [first, second].map((slug) =>
      ctx.npcs.has(slug) ? (ctx.session.npcParties.get(slug) ?? []) : [],
    );
    const [playerMonster, enemyMonster] = [party, enemyParty].map(getLeadMonster);
    if (!playerMonster || !enemyMonster) {
      console.warn(`start_battle: ${first} or ${second} is not here or cannot fight`);
      this.done = true;
      return;
    }

    debugBridge.emit("watched_battle_started", { first, second });
    ctx.scene.scene.pause();
    ctx.scene.scene.launch("CombatScene", {
      playerMonster,
      enemyMonster,
      party,
      isWild: false,
      enemyParty,
      trainerName: t(second),
      watchedName: t(first),
      trainerSlug: second,
      watchedSlug: first,
      environment: battleEnvironment(session),
    });

    const combat = ctx.scene.scene.get("CombatScene");
    combat.events.once("shutdown", () => {
      const { variables } = ctx;
      const outcome = combat.data.get("outcome");
      if (outcome === "draw") {
        // Upstream stops the whole game here.
        variables.remove("battle_last_winner");
        variables.remove("battle_last_loser");
        for (const monster of [...party, ...enemyParty]) {
          monster.currentHp = monster.maxHp;
          monster.status = null;
        }
      } else {
        const [winner, loser] = outcome === "win" ? [first, second] : [second, first];
        variables.set("battle_last_winner", winner);
        variables.set("battle_last_loser", loser);
        variables.set("battle_last_trainer", loser);
      }
      this.done = true;
    });
  }

  update(): void {
    // Resolved by the shutdown listener.
  }

  cleanup(): void {}
}

registerAction("start_battle", (args) => new StartBattleAction(args));
