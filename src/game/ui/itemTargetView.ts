import type { Scene } from "phaser";
import { PARTY_LIMIT, type Monster } from "../model/Monster";
import { addText, SMALL } from "./textStyle";

const DEPTH = 40;
const SLOT = { x: 114, y: 12, width: 128, height: 16, pitch: 20 };
const BAR = { width: 42, height: 8, left: 9, inset: 2 };
const ICON_X = 249;
const ICON_SIZE = 24;
const STATS = { x: 25, y: 78, lineHeight: 8 };
const SLOT_STATES = ["active", "filled", "empty"] as const;
type SlotState = (typeof SLOT_STATES)[number];

export function loadItemTargetView(scene: Scene): void {
  const names = SLOT_STATES.flatMap((s) => [`${s}_monster_slot_bg`, `${s}_monster_slot_border`]);
  for (const name of [...names, "monster_menu_bg", "hp_bar"]) {
    if (!scene.textures.exists(name)) scene.load.image(name, `assets/ui/monster/${name}.png`);
  }
}

/** The monster screen that asks who gets the item. The cursor skips those it cannot help. */
export class ItemTargetView {
  /** Index in the party. */
  selected: number;
  private content: Phaser.GameObjects.Container;

  constructor(
    private scene: Scene,
    private party: Monster[],
    private canSelect: (monster: Monster) => boolean,
  ) {
    this.content = scene.add.container(0, 0).setDepth(DEPTH);
    this.selected = party.findIndex(canSelect);
    this.draw();
  }

  /** False if there is nobody else to move to. */
  move(step: 1 | -1): boolean {
    const count = this.party.length;
    const previous = this.selected;
    do {
      this.selected = (this.selected + step + count) % count;
    } while (!this.canSelect(this.party[this.selected]));
    this.draw();
    return this.selected !== previous;
  }

  /** False if the item cannot help that monster. */
  select(index: number): boolean {
    const monster = this.party[index];
    if (!monster || !this.canSelect(monster)) return false;
    this.selected = index;
    this.draw();
    return true;
  }

  destroy(): void {
    this.content.destroy();
  }

  private draw(): void {
    this.content.removeAll(true);
    this.content.add(this.scene.add.image(0, 0, "monster_menu_bg").setOrigin(0));
    for (let i = 0; i < PARTY_LIMIT; i++) this.drawSlot(i);
    const monster = this.party[this.selected];
    this.content.add(this.scene.add.image(64, 39, `${monster.slug}-battle`, 0));
    this.drawStats(monster);
  }

  private drawSlot(index: number): void {
    const { x, width, height } = SLOT;
    const y = SLOT.y + index * SLOT.pitch;
    const monster = this.party[index];
    const isSelected = index === this.selected;
    const state: SlotState = isSelected ? "active" : monster ? "filled" : "empty";
    this.content.add([
      this.scene.add
        .image(x, y, `${state}_monster_slot_bg`)
        .setOrigin(0)
        .setDisplaySize(width, height),
      this.scene.add
        .nineslice(x, y, `${state}_monster_slot_border`, undefined, width, height, 2, 2, 2, 2)
        .setOrigin(0),
    ]);
    if (!monster) return;

    this.content.add([
      addText(this.scene, x + 4, y - 1, monster.name, SMALL),
      addText(this.scene, x + 1, y + 6, `  Lv ${monster.level}`, SMALL),
      this.scene.add.image(ICON_X, y + 5, menuIcon(this.scene, monster), "menu").setScale(0.5),
    ]);
    this.drawHpBar(monster, x + width - 3 - BAR.width, y + (height - BAR.height) / 2);
    if (isSelected) this.content.add(addText(this.scene, x - 6, y + 1, "\u25b6", SMALL));
  }

  private drawHpBar(monster: Monster, x: number, y: number): void {
    const { width, height, left, inset } = BAR;
    const innerWidth = width - left - inset;
    const innerHeight = height - inset * 2;
    const filled = Math.floor((innerWidth * monster.currentHp) / monster.maxHp);
    const bar = (w: number, color: number) =>
      this.scene.add.rectangle(x + left, y + inset, w, innerHeight, color).setOrigin(0);
    this.content.add(bar(innerWidth, 0xf50a19));
    if (filled > 0) this.content.add(bar(filled, 0x0af019));
    this.content.add(
      this.scene.add.nineslice(x, y, "hp_bar", undefined, width, height, 10, 4, 3, 3).setOrigin(0),
    );
  }

  private drawStats(m: Monster): void {
    const rows = [
      ["HP", `${m.currentHp}/${m.maxHp}`],
      ["Armor", m.armor],
      ["Dodge", m.dodge],
      ["Melee", m.melee],
      ["Ranged", m.ranged],
      ["Speed", m.speed],
    ];
    const { x, y, lineHeight } = STATS;
    rows.forEach(([label, value], i) => {
      this.content.add([
        addText(this.scene, x, y + i * lineHeight, `${label}`, SMALL),
        addText(this.scene, x + 34, y + i * lineHeight, `: ${value}`, SMALL),
      ]);
    });
  }
}

/** The small face in the last row of the battle sheet, as a frame of its own. */
function menuIcon(scene: Scene, monster: Monster): string {
  const key = `${monster.slug}-battle`;
  const texture = scene.textures.get(key);
  if (!texture.has("menu")) texture.add("menu", 0, 0, 64, ICON_SIZE, ICON_SIZE);
  return key;
}
