import { Scene } from "phaser";
import { playSound } from "../audio";
import type { DebugStateProvider } from "../debug";
import { MONSTERS } from "../data/monsters";
import type { TechniqueDef } from "../data/techniques";
import { fill, hasText, t } from "../i18n";
import { formatText } from "../textFormatter";
import type { Monster } from "../model/Monster";
import { addElementIcon, preloadElementIcons } from "../ui/elementIcons";
import { onMenuKey, type MenuKey } from "../ui/keys";
import { addArrow, addLine, askYesNo, preloadPopupArt, showMessage } from "../ui/popup";
import { announceScreen } from "../ui/screens";
import { addRangeLabel, addSpeedIcon, shownPower } from "../ui/techniqueIcons";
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
/** A monster keeps four. More are there only until the player has chosen. */
const FOUR_LINES = { y: 20, pitch: 12 };
const SIX_LINES = { y: 16, pitch: 9 };
const MAX_LINES = 6;
const FACTS_X = 14;
const BAR_W = 70;

export interface TechniquesSceneData extends MonsterPagesData {
  /** The player must choose a technique that the monster forgets. The last one is new. */
  onForget?: (technique: TechniqueDef) => void;
  /** The player chooses one to forget and then one to learn in its place, or goes back and changes nothing. */
  onExchange?: (old: TechniqueDef, learned: TechniqueDef) => void;
}

export class TechniquesScene extends Scene implements DebugStateProvider {
  private monsters: Monster[] = [];
  private index = 0;
  private selected = 0;
  private onForget?: TechniquesSceneData["onForget"];
  private onExchange?: TechniquesSceneData["onExchange"];
  /** Chosen for `onExchange`. The list then shows what can be learned instead. */
  private toForget?: TechniqueDef;
  private onKey: (key: MenuKey) => void = () => {};
  private stopKeys = () => {};
  private page?: Phaser.GameObjects.Container;

  constructor() {
    super("TechniquesScene");
  }

  init({ monsters, index, onForget, onExchange }: TechniquesSceneData) {
    this.onForget = onForget;
    this.onExchange = onExchange;
    this.toForget = undefined;
    this.monsters = monsters;
    this.index = index;
    this.selected = 0;
    this.page = undefined;
  }

  preload() {
    preloadPopupArt(this);
    preloadElementIcons(this);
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
    this.onKey = (key) => this.press(key);
    this.stopKeys = onMenuKey(this, (key) => this.onKey(key));
  }

  private get techniques(): TechniqueDef[] {
    const monster = this.monsters[this.index];
    if (!this.toForget) return monster.techniques;
    // The one that goes can be learned again, as upstream.
    return monster.learnable(monster.techniques.filter((known) => known !== this.toForget));
  }

  private press(key: MenuKey): void {
    if (key === "up" || key === "down") return this.select(key);
    if (this.onForget) {
      const { techniques } = this.monsters[this.index];
      if (key === "confirm") this.askToForget(techniques[this.selected]);
      // The way out: the monster stays as it was.
      if (key === "back") this.askToForget(techniques[techniques.length - 1]);
    } else if (key === "back") {
      this.close();
    } else if (this.onExchange) {
      if (key === "confirm") this.exchange(this.techniques[this.selected]);
    } else if (key !== "confirm") {
      this.turnPage(key);
    }
  }

  private exchange(technique: TechniqueDef): void {
    if (!this.toForget) {
      this.toForget = technique;
      this.selected = 0;
      playSound("sound_menu_select");
      this.draw();
      return;
    }
    const old = this.toForget;
    const question = `Forget ${old.name} and learn ${technique.name}?`;
    this.onKey = askYesNo(this, question, (isYes) => {
      this.onKey = (key) => this.press(key);
      if (!isYes) return;
      this.onExchange!(old, technique);
      this.close();
    });
  }

  /** NO goes back to the list, so mashed keys never drop a technique. */
  private askToForget(technique: TechniqueDef): void {
    const { techniques } = this.monsters[this.index];
    const newest = techniques[techniques.length - 1];
    const [old, tech] = [technique.name, newest.name];
    const isNewest = technique === newest;
    const question = isNewest ? `Forget the new ${tech}?` : `Forget ${old} and learn ${tech}?`;
    this.onKey = askYesNo(this, question, (isYes) => {
      if (!isYes) {
        this.onKey = (key) => this.press(key);
        return;
      }
      this.onForget!(technique);
      const text = isNewest
        ? fill("tech_no_learn", { tech })
        : fill("tech_replaced", { old, new: tech });
      this.onKey = showMessage(this, text, () => this.close());
    });
  }

  private close(): void {
    this.stopKeys();
    this.scene.stop();
  }

  private turnPage(key: "left" | "right"): void {
    const count = this.monsters.length;
    this.index = (this.index + (key === "left" ? count - 1 : 1)) % count;
    this.selected = 0;
    this.draw();
  }

  private select(key: "up" | "down"): void {
    const lines = this.techniques.length;
    if (lines < 2) return;
    this.selected = (this.selected + (key === "up" ? lines - 1 : 1)) % lines;
    playSound("sound_menu_select");
    this.draw();
  }

  private draw(): void {
    this.page?.destroy();
    const { slug, name } = this.monsters[this.index];
    const { techniques } = this;
    const heading = !this.onExchange
      ? `${MONSTERS[slug].txmnId}. ${name.toUpperCase()}`
      : this.toForget
        ? "LEARN WHICH?"
        : "FORGET WHICH?";
    this.page = this.add.container(0, 0, [
      this.add.image(37, 36, `${slug}-battle`, 0),
      addText(this, 80, 1, heading, BODY_LIGHT),
    ]);
    const lines = techniques.length > 4 ? SIX_LINES : FOUR_LINES;
    if (techniques.length > MAX_LINES) {
      const place = `${this.selected + 1}/${techniques.length}`;
      this.page.add(addText(this, LIST.right, 1, place, BODY_LIGHT).setOrigin(1, 0));
    }
    const first = Math.max(0, this.selected + 1 - MAX_LINES);
    for (const [row, technique] of techniques.slice(first, first + MAX_LINES).entries()) {
      const i = first + row;
      const y = lines.y + row * lines.pitch;
      this.page.add([
        addLine(this, LIST.x, y, technique.name.toUpperCase()),
        addLine(this, LIST.right, y, `${technique.dpCost} DP`).setOrigin(1, 0),
      ]);
      const isNew = this.onForget && i === techniques.length - 1;
      if (isNew) this.page.add(addLine(this, LIST.right - 34, y, "NEW").setOrigin(1, 0));
      if (i === this.selected) this.page.add(addArrow(this, LIST.x - 4, y + 2.5));
    }
    if (techniques[this.selected]) this.drawFacts(techniques[this.selected]);
  }

  private drawFacts(technique: TechniqueDef): void {
    const page = this.page!;
    page.add([
      addLine(this, FACTS_X, 79, t("technique_accuracy")),
      ...this.addBar(FACTS_X + 44, 77, technique.accuracy),
      addSpeedIcon(this, 146, 77, technique.speed),
      ...technique.types.map((type, i) => addElementIcon(this, 176 + 16 * i, 75, type)),
      addRangeLabel(this, FACTS_X, 88, technique.range),
    ]);
    // Two names do not fit.
    if (technique.types.length === 1) page.add(addLine(this, 192, 79, t(technique.types[0])));
    const power = shownPower(technique);
    const { potency } = technique;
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
