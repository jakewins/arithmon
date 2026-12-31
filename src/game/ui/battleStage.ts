import type { Scene } from "phaser";
import { ITEMS } from "../data/items";
import type { ArtFile } from "../event/characterArt";
import type { Monster } from "../model/Monster";
import { SCREEN_W } from "../screen";
import type { Side } from "./battlePlate";
import { itemTexture } from "./itemPicture";

/** Upstream's places, from combat_layouts.yaml and BattleLayout in environment.py. Feet are at a picture's bottom. */
export const STAGE = {
  opponent: { x: 188, feet: 64, island: 88, person: 76, islandFrame: 1, monsterFrame: 0, out: 1 },
  player: { x: 48, feet: 108, island: 132, person: 108, islandFrame: 0, monsterFrame: 1, out: -1 },
};
const SIDES = ["opponent", "player"] as const;

/** So far does somebody slide to be out of the picture. */
const LEAVE_BY = 150;
const LEAVE_MS = 600;

/** The opening has upstream's order, but fits into the time that its text stays. */
const ENTER_MS = 1000;
const PERSON_LEAVES_AT = 1300;
const PERSON_LEAVES_MS = 400;
const BALL_AT = 1700;
const BALL_FALLS_MS = 450;
const BALL_FALLS_BY = 60;
const BALL_SCALE = 0.4;
const GROW_MS = 300;

/** Battle pictures have the front as their second frame. Upstream has none from behind for most characters. */
const BATTLE_FRONT = 1;
/** Map sheets have a row for each facing. We show them twice as large. */
const MAP_FRAMES = { player: 10, opponent: 1 };

/** The islands with the people and the monsters on them. */
export class BattleStage {
  readonly monsters: Record<Side, Phaser.GameObjects.Image>;
  private islands: Record<Side, Phaser.GameObjects.Image>;
  private people: Partial<Record<Side, Phaser.GameObjects.Image>> = {};
  private balls: Partial<Record<Side, Phaser.GameObjects.Image>> = {};
  private timers: Phaser.Time.TimerEvent[] = [];
  private isOpening = false;

  constructor(
    private scene: Scene,
    islands: string,
    private fighting: Record<Side, Monster>,
    fighters: Partial<Record<Side, ArtFile>>,
  ) {
    const both = (add: (side: Side) => Phaser.GameObjects.Image) => ({
      opponent: add("opponent"),
      player: add("player"),
    });
    this.islands = both((side) => {
      const { x, island, islandFrame } = STAGE[side];
      return this.add(x, island, islands, islandFrame).setDepth(1);
    });
    this.monsters = both((side) => {
      const { x, feet, monsterFrame } = STAGE[side];
      return this.add(x, feet, `${fighting[side].slug}-battle`, monsterFrame).setDepth(2);
    });
    for (const side of SIDES) this.people[side] = this.addPerson(side, fighters[side]);
  }

  private add(x: number, feet: number, texture: string, frame: number) {
    return this.scene.add.image(x, feet, texture, frame).setOrigin(0.5, 1);
  }

  private addPerson(side: Side, art?: ArtFile): Phaser.GameObjects.Image | undefined {
    if (!art || !this.scene.textures.exists(art.texture)) return undefined;
    const isFromMap = art.frame?.frameWidth === 16;
    const { x, person } = STAGE[side];
    const image = this.add(x, person, art.texture, isFromMap ? MAP_FRAMES[side] : BATTLE_FRONT);
    return image.setDepth(2).setScale(isFromMap ? 2 : 1);
  }

  /** The islands slide in, the people leave, and monsters come out of balls. */
  open(): void {
    this.isOpening = true;
    for (const side of SIDES) {
      const { x, out } = STAGE[side];
      const person = this.people[side];
      const riders = [this.islands[side], person ?? this.monsters[side]];
      const from = side === "opponent" ? -48 : SCREEN_W + 48;
      for (const rider of riders) rider.setX(from);
      this.scene.tweens.add({ targets: riders, x, duration: ENTER_MS, ease: "Quad.easeOut" });
      if (!person) continue;

      this.monsters[side].setScale(0);
      // As upstream, people look the other way for the first half.
      person.setFlipX(true);
      this.after(ENTER_MS / 2, () => person.setFlipX(false));
      this.scene.tweens.add({
        targets: person,
        x: x + out * LEAVE_BY,
        delay: PERSON_LEAVES_AT,
        duration: PERSON_LEAVES_MS,
        ease: "Quad.easeIn",
      });
      this.after(BALL_AT, () => this.release(side));
    }
  }

  /** Everybody is in place at once, for a turn that starts early. */
  endOpening(): void {
    if (!this.isOpening) return;
    this.isOpening = false;
    for (const timer of this.timers) timer.remove();
    for (const side of SIDES) {
      this.scene.tweens.killTweensOf(this.islands[side]);
      this.islands[side].setX(STAGE[side].x);
      this.people[side]?.destroy();
      this.stand(side);
    }
  }

  private after(ms: number, run: () => void): void {
    this.timers.push(this.scene.time.delayedCall(ms, run));
  }

  /** Puts the monster in its place, whatever it did. */
  private stand(side: Side): void {
    const { x, feet } = STAGE[side];
    this.scene.tweens.killTweensOf(this.monsters[side]);
    this.balls[side]?.destroy();
    this.balls[side] = undefined;
    this.monsters[side].setPosition(x, feet).setScale(1).setAlpha(1);
  }

  /** Another monster takes the place, out of a ball. */
  sendOut(side: Side, monster: Monster): void {
    this.fighting[side] = monster;
    this.stand(side);
    this.monsters[side].setTexture(`${monster.slug}-battle`, STAGE[side].monsterFrame).setScale(0);
    this.release(side);
  }

  private release(side: Side): void {
    const { x, feet } = STAGE[side];
    const { tweens } = this.scene;
    const texture = itemTexture(ITEMS[this.fighting[side].ball] ?? ITEMS.tuxeball);
    const known = this.scene.textures.exists(texture) ? texture : itemTexture(ITEMS.tuxeball);
    const ball = this.scene.add.image(x, feet - BALL_FALLS_BY, known).setScale(BALL_SCALE);
    ball.setDepth(2);
    this.balls[side] = ball;
    tweens.add({
      targets: ball,
      y: feet - 6,
      angle: 360,
      duration: BALL_FALLS_MS,
      ease: "Quad.easeIn",
      onComplete: () => {
        tweens.add({
          targets: ball,
          alpha: 0,
          duration: GROW_MS,
          onComplete: () => ball.destroy(),
        });
        tweens.add({
          targets: this.monsters[side],
          scale: 1,
          duration: GROW_MS,
          ease: "Quad.easeOut",
        });
      },
    });
  }

  leave(side: Side): void {
    const monster = this.monsters[side];
    this.scene.tweens.add({
      targets: monster,
      x: monster.x + STAGE[side].out * LEAVE_BY,
      duration: LEAVE_MS,
      ease: "Quad.easeIn",
    });
  }
}
