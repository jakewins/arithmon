import type { Scene } from "phaser";
import { PARTY_LIMIT, type Monster } from "../model/Monster";
import { addStatusIcon } from "./statusIcons";
import { addText, SMALL } from "./textStyle";

// Places and colors are upstream's: combat_layouts.yaml, BattleHudModel in db.py, menu/interface.py.

export type Side = "player" | "opponent";

interface Layout {
  texture: string;
  x: number;
  y: number;
  name: { x: number; y: number };
  hp: { x: number; y: number };
  status: { x: number; y: number };
  /** From the end of the name to the end of the plate. */
  edge: number;
}

const LAYOUTS: Record<Side, Layout> = {
  opponent: {
    texture: "hud-opponent",
    x: 3,
    y: 0,
    name: { x: 5, y: 2 },
    hp: { x: 22, y: 12 },
    status: { x: 11, y: 11 },
    edge: 8,
  },
  player: {
    texture: "hud-player",
    x: 145,
    y: 45,
    name: { x: 12, y: 8 },
    hp: { x: 26, y: 18 },
    status: { x: 15, y: 17 },
    edge: 5,
  },
};

const HP = { width: 70, height: 8, left: 9, inset: 2, color: 0x0af019, rest: 0xf50a19 };
const EXP = {
  x: 34,
  y: 32,
  width: 61,
  height: 4,
  color: 0x1fefff,
  rest: 0x303030,
  frame: 0xd8d0c0,
};
const HP_MS = 700;
const EXP_MS = 700;
const EXP_FULL_MS = 300;
const SLIDE_BY = 115;
const SLIDE_MS = 700;

export function loadBattlePlates(scene: Scene): void {
  const pictures = {
    "hud-opponent": "combat/hp_opponent_nohp",
    "hud-player": "combat/hp_player_nohp",
    hp_bar: "monster/hp_bar",
    "party-alive": "icons/party/party_icon01",
    "party-faint": "icons/party/party_icon03",
    "party-empty": "icons/party/party_empty",
  };
  for (const [key, path] of Object.entries(pictures)) {
    if (!scene.textures.exists(key)) scene.load.image(key, `assets/ui/${path}.png`);
  }
}

/** The name, the level, the status and the bars of the monster in battle. */
export class BattlePlate {
  readonly content: Phaser.GameObjects.Container;
  private panel: Phaser.GameObjects.NineSlice;
  private name: Phaser.GameObjects.Text;
  private hp: Phaser.GameObjects.Rectangle;
  private exp?: Phaser.GameObjects.Rectangle;
  private expBox?: Phaser.GameObjects.Container;
  private status?: Phaser.GameObjects.Graphics;
  private level = 0;

  constructor(
    private scene: Scene,
    side: Side,
  ) {
    const layout = LAYOUTS[side];
    this.layout = layout;
    this.content = scene.add.container(layout.x, layout.y).setDepth(3);

    // It can grow at column 18, where all its columns are the same.
    const { width, height } = scene.textures.getFrame(layout.texture);
    this.panel = scene.add
      .nineslice(0, 0, layout.texture, undefined, width, height, 18, width - 20)
      .setOrigin(0);
    this.name = addText(scene, layout.name.x, layout.name.y, "", SMALL);

    const { x, y } = layout.hp;
    const inner = HP.width - HP.left - HP.inset;
    const bar = (color: number) =>
      scene.add
        .rectangle(x + HP.left, y + HP.inset, inner, HP.height - 2 * HP.inset, color)
        .setOrigin(0);
    this.hp = bar(HP.color);
    const frame = scene.add
      .nineslice(x, y, "hp_bar", undefined, HP.width, HP.height, 10, 4, 3, 3)
      .setOrigin(0);
    this.content.add([this.panel, this.name, bar(HP.rest), this.hp, frame]);
    if (side === "player") this.addExp();
  }

  private layout: Layout;

  private addExp(): void {
    const { x, y, width, height, color, rest, frame } = EXP;
    const box = this.scene.add.rectangle(x, y, width, height, frame).setOrigin(0);
    const line = (fill: number) =>
      this.scene.add.rectangle(x + 1, y + 1, width - 2, height - 2, fill).setOrigin(0);
    this.exp = line(color);
    this.expBox = this.scene.add.container(0, 0, [box, line(rest), this.exp]);
    this.content.add(this.expBox);
  }

  /** Shows a monster that comes out. */
  show(monster: Monster): void {
    this.scene.tweens.killTweensOf([this.hp, this.exp]);
    this.updateName(monster);
    this.hp.scaleX = hpShare(monster);
    if (this.exp) this.exp.scaleX = monster.xpProgress;
    this.level = monster.level;
    this.updateStatus(monster);
    this.content.setVisible(true);
  }

  /** From its side of the screen. */
  slideIn(delay: number): void {
    const { x } = this.layout;
    this.content.x = x + (this.exp ? 1 : -1) * SLIDE_BY;
    const slide = { targets: this.content, x, delay, duration: SLIDE_MS, ease: "Quad.easeOut" };
    this.scene.tweens.add(slide);
  }

  endSlide(): void {
    this.scene.tweens.killTweensOf(this.content);
    this.content.x = this.layout.x;
  }

  hide(): void {
    this.content.setVisible(false);
  }

  /** The bars go to the values of now. A new level fills the bar of the last one first. */
  follow(monster: Monster): void {
    const { tweens } = this.scene;
    tweens.killTweensOf(this.hp);
    const ease = "Quint.easeOut";
    tweens.add({ targets: this.hp, scaleX: hpShare(monster), duration: HP_MS, ease });
    this.updateStatus(monster);

    const { exp } = this;
    const isNewLevel = monster.level > this.level;
    this.level = monster.level;
    this.updateName(monster);
    if (!exp || (!isNewLevel && tweens.isTweening(exp))) return;
    tweens.killTweensOf(exp);
    const fill = () =>
      tweens.add({ targets: exp, scaleX: monster.xpProgress, duration: EXP_MS, ease });
    if (!isNewLevel) return void fill();
    const onComplete = () => {
      exp.scaleX = 0;
      fill();
    };
    tweens.add({ targets: exp, scaleX: 1, duration: EXP_FULL_MS, onComplete });
  }

  private updateName(monster: Monster): void {
    this.name.setText(`${monster.nameWithSign} Lv${monster.level}`);
    const needed = Math.ceil(this.name.x + this.name.width) + this.layout.edge;
    const width = Math.max(this.panel.frame.width, needed);
    this.panel.setSize(width, this.panel.height);
    // The letters "XP" of the panel move as it grows.
    if (this.expBox) this.expBox.x = width - this.panel.frame.width;
  }

  private updateStatus({ status }: Monster): void {
    this.status?.destroy();
    this.status = undefined;
    if (!status) return;
    const { x, y } = this.layout.status;
    this.status = addStatusIcon(this.scene, x, y, status.slug);
    this.content.add(this.status);
  }
}

function hpShare({ currentHp, maxHp }: Monster): number {
  return Math.max(0, currentHp / maxHp);
}

const ICON_PITCH = 8;
/** Center of the first icon, and the line below them. An opponent's icons go from right to left. */
const TRAYS = {
  player: { x: 158, y: 97, step: ICON_PITCH, line: { x: 147, y: 105 } },
  opponent: { x: 90, y: 32, step: -ICON_PITCH, line: { x: 0, y: 40 } },
};
const LINE = { width: 100, color: 0x4a4a55 };

/** One small ball for each monster of a party. */
export class PartyTray {
  private icons: Phaser.GameObjects.Image[];

  constructor(
    scene: Scene,
    side: Side,
    private party: Monster[],
  ) {
    const { x, y, step, line } = TRAYS[side];
    scene.add.rectangle(line.x, line.y, LINE.width, 1, LINE.color, 0.7).setOrigin(0).setDepth(3);
    this.icons = Array.from({ length: PARTY_LIMIT }, (_, i) => {
      // The first monster of an opponent is the last from the right.
      const place = side === "opponent" && i < party.length ? party.length - 1 - i : i;
      return scene.add
        .image(x + place * step, y, "party-empty")
        .setOrigin(0.5, 0)
        .setDepth(4);
    });
    this.update();
  }

  update(): void {
    this.icons.forEach((icon, i) => {
      const monster = this.party[i];
      icon.setTexture(!monster ? "party-empty" : monster.fainted ? "party-faint" : "party-alive");
    });
  }
}
