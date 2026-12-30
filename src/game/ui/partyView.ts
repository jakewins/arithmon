import type { Scene } from "phaser";
import { PARTY_LIMIT, type Monster } from "../model/Monster";
import { addStatusIcon } from "./statusIcons";
import { addText, SMALL } from "./textStyle";

/** Four pixels taller than upstream's, so that the tail of a "g" ends above the level. */
const SLOT = { x: 114, y: 9, width: 128, height: 20, pitch: 21 };
const BAR = { width: 42, height: 8, left: 9, inset: 2 };
const ICON_X = 249;
const ICON_SIZE = 24;
const ICON_FRAME_MS = 250;
const STATS = { x: 25, y: 78, lineHeight: 8 };
const SLOT_STATES = ["active", "filled", "empty"] as const;
type SlotState = (typeof SLOT_STATES)[number];

export function loadPartyView(scene: Scene): void {
  const names = SLOT_STATES.flatMap((s) => [`${s}_monster_slot_bg`, `${s}_monster_slot_border`]);
  for (const name of [...names, "monster_menu_bg", "hp_bar"]) {
    if (!scene.textures.exists(name)) scene.load.image(name, `assets/ui/monster/${name}.png`);
  }
}

/** The picture of the party: six slots, and the values of the chosen monster. */
export class PartyView {
  /** Put this where it belongs, or in front of other things. */
  readonly content: Phaser.GameObjects.Container;
  /** The chosen monster. */
  picture!: Phaser.GameObjects.Image;

  constructor(
    private scene: Scene,
    private party: Monster[],
  ) {
    this.content = scene.add.container(0, 0);
  }

  draw(selected: number): void {
    this.content.removeAll(true);
    this.content.add(this.scene.add.image(0, 0, "monster_menu_bg").setOrigin(0));
    for (let i = 0; i < PARTY_LIMIT; i++) this.drawSlot(i, i === selected);
    const monster = this.party[selected];
    this.picture = this.scene.add.image(64, 39, `${monster.slug}-battle`, 0);
    this.content.add(this.picture);
    this.drawStats(monster);
  }

  private drawSlot(index: number, isSelected: boolean): void {
    const { x, width, height } = SLOT;
    const y = SLOT.y + index * SLOT.pitch;
    const monster = this.party[index];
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
      addText(this.scene, x + 4, y - 1, monster.nameWithSign, SMALL),
      addText(this.scene, x + 1, y + 8, `  Lv ${monster.level}`, SMALL),
      this.scene.add
        .sprite(ICON_X, y + 7, `${monster.slug}-battle`)
        .setScale(0.5)
        .play({ key: menuIcon(this.scene, monster), startFrame: this.iconFrame() }),
    ]);
    if (monster.status) {
      this.content.add(addStatusIcon(this.scene, x + 60, y + 9, monster.status.slug));
    }
    this.drawHpBar(monster, x + width - 3 - BAR.width, y + (height - BAR.height) / 2);
    if (isSelected) this.content.add(addText(this.scene, x - 6, y + 3, "\u25b6", SMALL));
  }

  /** A redraw goes on with the frame that was shown, so holding a key does not freeze the icons. */
  private iconFrame(): number {
    return Math.floor(this.scene.time.now / ICON_FRAME_MS) % 2;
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

/** The animation of the two small faces in the last row of the battle sheet. */
function menuIcon(scene: Scene, monster: Monster): string {
  const sheet = `${monster.slug}-battle`;
  const key = `${sheet}-menu`;
  if (scene.anims.exists(key)) return key;
  const texture = scene.textures.get(sheet);
  const frames = [0, 1].map((i) => {
    const frame = `menu${i}`;
    if (!texture.has(frame)) texture.add(frame, 0, i * ICON_SIZE, 64, ICON_SIZE, ICON_SIZE);
    return { key: sheet, frame };
  });
  scene.anims.create({ key, frames, frameRate: 1000 / ICON_FRAME_MS, repeat: -1 });
  return key;
}
