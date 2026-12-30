import { Scene } from "phaser";
import { playSound } from "../audio";
import type { DebugStateProvider } from "../debug";
import { MONSTERS } from "../data/monsters";
import type { TechniqueDef } from "../data/techniques";
import { hasText, t } from "../i18n";
import { formatText } from "../textFormatter";
import type { Monster } from "../model/Monster";
import { addElementIcon, preloadElementIcons } from "../ui/elementIcons";
import { onMenuKey, type MenuKey } from "../ui/keys";
import { addArrow, addLine, preloadPopupArt } from "../ui/popup";
import { announceScreen } from "../ui/screens";
import { addText, BODY_LIGHT, SMALL, withWrap } from "../ui/textStyle";
import type { MonsterPagesData } from "./PartyMonsterScene";

// The techniques of a monster in the party, as upstream/tuxemon/states/monster_moves.py. The places are in
// baseline/ui/monster-moves. The names use the small font, because the longest do not fit in the large one.

const RED = 0xa83030;
const PICTURE_BACK = 0xc8c8d8;
const GREEN = 0x389870;
const LIST_BACK = 0xd0d0b8;
const BLUE = 0x5878c0;
const FACTS_BACK = 0xd0d0d8;
const BAR = 0x38a850;

const LIST = { x: 92, right: 246 };
/** A monster learns four. More can only come from held items. */
const FOUR_LINES = { y: 20, pitch: 12 };
const SIX_LINES = { y: 16, pitch: 9 };
const FACTS_X = 14;
const BAR_W = 70;

export class TechniquesScene extends Scene implements DebugStateProvider {
  private monsters: Monster[] = [];
  private index = 0;
  private selected = 0;
  private page?: Phaser.GameObjects.Container;

  constructor() {
    super("TechniquesScene");
  }

  init({ monsters, index }: MonsterPagesData) {
    this.monsters = monsters;
    this.index = index;
    this.selected = 0;
    this.page = undefined;
  }

  preload() {
    preloadPopupArt(this);
    preloadElementIcons(this);
    for (const range of ["melee", "ranged"]) {
      this.load.image(`range-${range}`, `assets/ui/icons/range/${range}.png`);
    }
  }

  create() {
    announceScreen(this);
    const back = this.add.graphics();
    const area = (color: number, x: number, y: number, w: number, h: number) =>
      back.fillStyle(color).fillRect(x, y, w, h);
    area(RED, 0, 0, 256, 72);
    area(PICTURE_BACK, 5, 4, 64, 64);
    area(GREEN, 74, 0, 182, 11);
    area(LIST_BACK, 74, 12, 182, 56);
    area(BLUE, 0, 72, 256, 72);
    area(FACTS_BACK, 10, 72, 238, 72);
    this.draw();
    const stopKeys = onMenuKey(this, (key) => {
      if (key === "back") {
        stopKeys();
        this.scene.stop();
      } else if (key !== "confirm") {
        this.press(key);
      }
    });
  }

  private press(key: Exclude<MenuKey, "confirm" | "back">): void {
    const count = this.monsters.length;
    if (key === "left" || key === "right") {
      this.index = (this.index + (key === "left" ? count - 1 : 1)) % count;
      this.selected = 0;
    } else {
      const lines = this.monsters[this.index].techniques.length;
      if (lines < 2) return;
      this.selected = (this.selected + (key === "up" ? lines - 1 : 1)) % lines;
      playSound("sound_menu_select");
    }
    this.draw();
  }

  private draw(): void {
    this.page?.destroy();
    const { slug, name, techniques } = this.monsters[this.index];
    this.page = this.add.container(0, 0, [
      this.add.image(37, 36, `${slug}-battle`, 0),
      addText(this, 80, 1, `${MONSTERS[slug].txmnId}. ${name.toUpperCase()}`, BODY_LIGHT),
    ]);
    const lines = techniques.length > 4 ? SIX_LINES : FOUR_LINES;
    for (const [i, technique] of techniques.entries()) {
      const y = lines.y + i * lines.pitch;
      this.page.add([
        addLine(this, LIST.x, y, technique.name.toUpperCase()),
        addLine(this, LIST.right, y, `${technique.dpCost} DP`).setOrigin(1, 0),
      ]);
      if (i === this.selected) this.page.add(addArrow(this, LIST.x - 4, y + 2.5));
    }
    if (techniques[this.selected]) this.drawFacts(techniques[this.selected]);
  }

  private drawFacts(technique: TechniqueDef): void {
    const page = this.page!;
    page.add([
      addLine(this, FACTS_X, 79, t("technique_accuracy")),
      ...this.addBar(FACTS_X + 44, 77, technique.accuracy),
      addElementIcon(this, 176, 75, technique.element),
      addLine(this, 192, 79, t(technique.element)),
      this.add.image(FACTS_X, 88, `range-${technique.range}`).setOrigin(0),
    ]);
    let power = 0;
    let potency = 0;
    for (const effect of technique.effects) {
      if (effect.kind === "damage") power += effect.power;
      if (effect.kind === "applyStatus") potency = Math.max(potency, effect.chance);
    }
    if (power) page.add(addLine(this, FACTS_X + 40, 91, `Power ${Math.round(power * 100)}%`));
    if (potency) {
      page.add([addLine(this, 132, 91, t("technique_potency")), ...this.addBar(172, 89, potency)]);
    }
    const description = descriptionKey(technique);
    if (!hasText(description)) return;
    page.add(
      addText(this, FACTS_X, 97, formatText(t(description)), withWrap(SMALL, 228)).setLineSpacing(
        -2,
      ),
    );
  }

  private addBar(x: number, y: number, share: number): Phaser.GameObjects.GameObject[] {
    const rect = (left: number, top: number, w: number, h: number, color: number) =>
      this.add.rectangle(left, top, w, h, color).setOrigin(0);
    const filled = Math.round((BAR_W - 2) * Math.min(1, share));
    return [
      rect(x, y, BAR_W, 9, 0x000000),
      rect(x + 1, y + 1, BAR_W - 2, 7, 0xffffff),
      rect(x + 1, y + 1, filled, 7, BAR),
      addLine(this, x + BAR_W / 2, y + 2, `${Math.round(share * 100)}%`).setOrigin(0.5, 0),
    ];
  }

  getDebugState(): Record<string, unknown> {
    return { techniques: { index: this.index, selected: this.selected } };
  }
}

/** Our `leafStab` is `leaf_stab` in upstream's texts. */
function descriptionKey({ slug }: TechniqueDef): string {
  return `${slug.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`)}_description`;
}
