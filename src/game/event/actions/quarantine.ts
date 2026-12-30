import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import type { GameSession } from "../../session";
import { createKennel, isKennelFull } from "../../model/kennels";
import { PARTY_LIMIT } from "../../model/Monster";
import { isInfected } from "../../model/plague";

/** The enforcers' box. The PC lists it after the cure. */
const BOX = "quarantine";

/**
 * `quarantine player,spyderbite,in`: the infected monsters of the party go to the box, immune from then on.
 * `quarantine player,spyderbite,out[,amount]`: all come back, or some by chance. Who finds no room stays.
 */
class QuarantineAction implements EventAction {
  type = "quarantine";
  done = false;
  private direction: string;
  private amount: number;

  constructor(args: string[]) {
    this.direction = args[2];
    this.amount = args[3] ? Number(args[3]) : Infinity;
    if (this.direction !== "in" && this.direction !== "out") {
      throw new Error(`quarantine: no direction "${this.direction}"`);
    }
  }

  start({ session }: EventContext): void {
    createKennel(session.kennels, BOX, false);
    if (this.direction === "in") takeAway(session);
    else giveBack(session, this.amount);
    this.done = true;
  }

  update(): void {}
  cleanup(): void {}
}

function takeAway({ player, kennels }: GameSession): void {
  const box = kennels[BOX];
  for (const monster of player.monsters.filter(isInfected)) {
    monster.plague = "inoculated";
    if (isKennelFull(box)) continue;
    player.monsters.splice(player.monsters.indexOf(monster), 1);
    box.monsters.push(monster);
  }
}

function giveBack({ player, kennels }: GameSession, amount: number): void {
  const { monsters } = kennels[BOX];
  for (let i = 0; i < amount && monsters.length > 0; i++) {
    if (player.monsters.length >= PARTY_LIMIT) return;
    const [monster] = monsters.splice(Math.floor(Math.random() * monsters.length), 1);
    player.monsters.push(monster);
  }
}

registerAction("quarantine", (args) => new QuarantineAction(args));
