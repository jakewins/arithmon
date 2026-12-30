import { Scene } from "phaser";
import type { DebugStateProvider } from "../debug";
import { MONSTERS } from "../data/monsters";
import { t } from "../i18n";
import type { Monster } from "../model/Monster";
import { getUnits, heightText, weightText } from "../units";
import { addElementIcon, preloadElementIcons } from "../ui/elementIcons";
import { onMenuKey } from "../ui/keys";
import { addLine } from "../ui/popup";
import { announceScreen } from "../ui/screens";
import { addText, BODY, withColor } from "../ui/textStyle";

// The page of a monster in the party, as upstream/tuxemon/states/monster_info.py. The places are in
// baseline/ui/monster-info, B8 to B16. Gender, tastes, bond and origin come with STORY-0246.

const DARK = "#553b00";
const LIGHT = "#80672b";
const FRAME = 0xa8a088;
const PAPER = 0xf8f8d8;
const FIELD = 0xe0f0d0;
const LINE = 0xb8d0a0;

const LABEL_X = 84;
const WEIGHT_X = 126;
const STAT_X = 170;
const STAT_RIGHT = 228;
const STAT_TOP = 35;
const STAT_H = 13;

export interface MonsterPagesData {
  /** The arrow keys go through these: the party, or a box of the storage. */
  monsters: Monster[];
  /** The monster to begin with. */
  index: number;
}

export class PartyMonsterScene extends Scene implements DebugStateProvider {
  private monsters: Monster[] = [];
  private index = 0;
  private page?: Phaser.GameObjects.Container;

  constructor() {
    super("PartyMonsterScene");
  }

  init({ monsters, index }: MonsterPagesData) {
    this.monsters = monsters;
    this.index = index;
    this.page = undefined;
  }

  preload() {
    preloadElementIcons(this);
  }

  create() {
    announceScreen(this);
    this.drawPaper();
    this.draw();
    const count = this.monsters.length;
    const stopKeys = onMenuKey(this, (key) => {
      if (key === "confirm" || key === "back") {
        stopKeys();
        this.scene.stop();
      } else if (key === "left" || key === "right") {
        this.index = (this.index + (key === "left" ? count - 1 : 1)) % count;
        this.draw();
      }
    });
  }

  private drawPaper(): void {
    const paper = this.add.graphics();
    paper.fillStyle(FRAME).fillRect(0, 0, 256, 144);
    paper.fillStyle(PAPER).fillRoundedRect(8, -8, 238, 143, 6);
    paper
      .fillStyle(FIELD)
      .fillRect(12, 25, 70, 70)
      .fillRect(LABEL_X - 2, 25, 82, 88);
    paper.fillStyle(FIELD).fillRect(STAT_X - 3, 31, 66, 82);
    paper.lineStyle(1, LINE).strokeRect(12.5, 25.5, 69, 69);
  }

  private draw(): void {
    this.page?.destroy();
    const monster = this.monsters[this.index];
    const def = MONSTERS[monster.slug];
    const value = (x: number, y: number, text: string | number, isRight = false) =>
      addText(this, x, y, String(text), withColor(BODY, DARK)).setOrigin(isRight ? 1 : 0, 0);
    // The small font keeps "20.4m" and "50.0t" apart.
    const size = (x: number, text: string) => addLine(this, x, 38, text).setColor(DARK);
    const label = (x: number, y: number, key: string) =>
      addLine(this, x, y, t(key)).setColor(LIGHT);

    const { earned, needed } = monster.levelXp;
    this.page = this.add.container(0, 0, [
      this.add.image(47, 60, `${monster.slug}-battle`, 0),
      value(37, 10, monster.name.toUpperCase()),
      value(169, 10, `Lv. ${monster.level}`),
      label(LABEL_X, 28, "height"),
      size(LABEL_X, ownHeight(def.heightCm)),
      label(WEIGHT_X, 28, "weight"),
      size(WEIGHT_X, ownWeight(def.weightKg)),
      label(LABEL_X, 81, "exp_to_next_level"),
      value(LABEL_X, 90, `${earned.toLocaleString("en")}/`),
      value(LABEL_X + 8, 100, needed.toLocaleString("en")),
    ]);
    const stats = [
      ["short_hp", monster.maxHp],
      ["armour", monster.armor],
      ["dodge", monster.dodge],
      ["melee", monster.melee],
      ["ranged", monster.ranged],
      ["speed", monster.speed],
    ] as const;
    for (const [i, [key, amount]] of stats.entries()) {
      const y = STAT_TOP + i * STAT_H;
      this.page.add([label(STAT_X, y + 1, key), value(STAT_RIGHT, y, amount, true)]);
    }
    for (const [i, type] of def.types.entries()) {
      const y = 50 + i * 14;
      this.page.add([
        addElementIcon(this, LABEL_X, y, type),
        addLine(this, LABEL_X + 16, y + 4, t(type)).setColor(DARK),
      ]);
    }
  }

  getDebugState(): Record<string, unknown> {
    return { partyMonster: { index: this.index } };
  }
}

function ownHeight(cm: number): string {
  if (getUnits() === "metric" && cm >= 100) return `${(cm / 100).toFixed(1)}m`;
  const { value, unit } = heightText(cm);
  return `${value}${unit}`;
}

function ownWeight(kg: number): string {
  if (getUnits() === "metric" && kg >= 1000) return `${(kg / 1000).toFixed(1)}t`;
  const { value, unit } = weightText(kg);
  return `${value}${unit}`;
}
