/**
 * The info page of one monster. The `open_journal <slug>` action opens it, for example at the bins in
 * Paper Town. B, X, ESC, BACKSPACE and SPACE close it.
 *
 * Places and fonts are upstream's (tuxemon/states/journal_info.py, baseline/ui/monster-info).
 */

import { Scene } from "phaser";
import { debugBridge, type DebugStateProvider } from "../debug";
import { MONSTERS, type MonsterDef } from "../data/monsters";
import { t } from "../i18n";
import { formatText } from "../textFormatter";
import { SCREEN_W, SCREEN_H } from "../screen";
import { addText, BODY, MINIMAL, SMALL, withWrap } from "../ui/textStyle";

const PICTURE = { x: 49, y: 8 };
const NUMBER = { x: 14, y: 68 };

/** The column to the right of the picture. */
const FACTS_X = 119;
const NAME_LINE_COLOR = 0x006994;

/** Icon and text of the type, or of both types. The second one stands lower and to the right. */
const ONE_TYPE = [{ iconX: FACTS_X, iconY: 48, textX: 132, textY: 51 }];
const TWO_TYPES = [
  { iconX: FACTS_X, iconY: 45, textX: 132, textY: 48 },
  { iconX: 150, iconY: 53, textX: 164, textY: 57 },
];

/** The lower panel, inside its borders. */
const PANEL = { left: 8, top: 85, right: 250, bottom: 143 };
const PANEL_GAP = 4;
const EVOLUTIONS_X = 22;
const EVOLUTIONS_Y = 128;

/** `lift` is the empty space that the browser leaves above the letters. Upstream leaves none. */
interface Font {
  style: Phaser.Types.GameObjects.Text.TextStyle;
  lift: number;
  lineSpacing: number;
}
const LARGE: Font = { style: BODY, lift: 0, lineSpacing: 2 };
const THIN: Font = { style: SMALL, lift: 3, lineSpacing: -2 };
const TINY: Font = { style: MINIMAL, lift: 3, lineSpacing: 0 };

/** Fonts of the description and the evolutions. The first pair that fits the panel is used. */
const PANEL_FONTS = [
  [LARGE, LARGE],
  [LARGE, THIN],
  [THIN, LARGE],
  [THIN, THIN],
] as const;

// Element-type icons are 12×12; loaded once per type slug as `elem-<slug>`.
const ELEMENT_ICONS = [
  "cosmic",
  "earth",
  "fire",
  "frost",
  "heroic",
  "lightning",
  "metal",
  "normal",
  "shadow",
  "sky",
  "venom",
  "water",
  "wood",
] as const;

const KEY_ESC = 27;
const KEY_X = 88;
const KEY_BACKSPACE = 8;
const KEY_B = 66;
const KEY_SPACE = 32;

export interface MonsterInfoSceneData {
  slug: string;
}

export class MonsterInfoScene extends Scene implements DebugStateProvider {
  private slug = "";
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private prevKeys: Record<string, boolean> = {};
  private previousScene: Phaser.Scene | null = null;

  constructor() {
    super("MonsterInfoScene");
  }

  preload() {
    if (!this.textures.exists("tux_info")) {
      this.load.image("tux_info", "assets/ui/background/tux_info.png");
    }
    for (const slug of ELEMENT_ICONS) {
      const key = `elem-${slug}`;
      if (!this.textures.exists(key)) {
        this.load.image(key, `assets/ui/icons/element/${slug}_type_small.png`);
      }
    }
  }

  init(data: MonsterInfoSceneData) {
    this.slug = data?.slug ?? "";
  }

  create() {
    this.prevKeys = {};

    this.add.image(SCREEN_W / 2, SCREEN_H / 2, "tux_info").setDepth(1);

    const def = MONSTERS[this.slug];
    if (def) {
      this.renderMonster(def);
    } else {
      // Unknown slug — render a placeholder rather than crashing.
      this.add
        .text(SCREEN_W / 2, SCREEN_H / 2, `Unknown monster: ${this.slug}`, BODY)
        .setOrigin(0.5)
        .setDepth(5);
    }

    this.keys = {
      back: this.input.keyboard!.addKey(KEY_ESC),
      backX: this.input.keyboard!.addKey(KEY_X),
      backB: this.input.keyboard!.addKey(KEY_B),
      backspace: this.input.keyboard!.addKey(KEY_BACKSPACE),
      backSpace: this.input.keyboard!.addKey(KEY_SPACE),
    };

    // Stash the previous DebugBridge scene so we can restore it on shutdown —
    // we're launched on top (not via pause/resume), so the parent scene won't
    // automatically re-register itself via its `resume` listener.
    this.previousScene = debugBridge.getActiveScene();
    debugBridge.setScene(this);
    debugBridge.emit("scene_started", { scene: "MonsterInfoScene", slug: this.slug });

    this.events.once("shutdown", () => {
      if (this.previousScene) debugBridge.setScene(this.previousScene);
      debugBridge.emit("scene_stopped", { scene: "MonsterInfoScene" });
    });
  }

  update() {
    if (this.isBackPressed()) {
      this.closeScreen();
      return;
    }
    for (const [name, key] of Object.entries(this.keys)) {
      this.prevKeys[name] = key.isDown;
    }
  }

  getDebugState(): Record<string, unknown> {
    return { monsterInfo: { slug: this.slug } };
  }

  // --- Rendering ---

  private renderMonster(def: MonsterDef) {
    const picture = `${def.slug}-battle`;
    if (this.textures.exists(picture)) {
      this.add.image(PICTURE.x, PICTURE.y, picture, 0).setOrigin(0, 0).setDepth(5);
    }
    this.addLabel(NUMBER.x, NUMBER.y, String(def.txmnId).padStart(3, "0"), TINY);

    const name = this.addLabel(FACTS_X, 8, def.name, LARGE);
    this.add.rectangle(FACTS_X, 17, name.width, 1, NAME_LINE_COLOR).setOrigin(0, 0).setDepth(5);
    const species = formatText(`${t(`cat_${def.species}`)} ${t("monster_menu_species")}`);
    this.addLabel(FACTS_X, 21, species, THIN);
    this.addLabel(FACTS_X, 32, `${t("weight")}: ${roundHalfToEven(def.weightKg)} kg`, TINY);
    this.addLabel(FACTS_X, 39, `${t("height")}: ${roundHalfToEven(def.heightCm)} cm`, TINY);

    const places = def.types.length > 1 ? TWO_TYPES : ONE_TYPE;
    def.types.forEach((type, i) => {
      const { iconX, iconY, textX, textY } = places[i];
      this.add.image(iconX, iconY, `elem-${type}`).setOrigin(0, 0).setDepth(5);
      this.addLabel(textX, textY, `${t(type)}${t("monster_menu_type_suffix")}`, TINY);
    });
    this.addLabel(FACTS_X, 66, `${t(def.shape)} ${t("monster_menu_shape_short")}`, THIN);

    this.renderPanel(formatText(t(def.descriptionKey)), evolutionText(def));
  }

  /** Long texts get the thin font, so that the evolutions stay clear of the description. */
  private renderPanel(description: string, evolutions: string) {
    const { left, top, right, bottom } = PANEL;
    for (const [upperFont, lowerFont] of PANEL_FONTS) {
      const upper = this.addLabel(left, top, description, upperFont, right - left);
      const lower = this.addLabel(
        EVOLUTIONS_X,
        EVOLUTIONS_Y,
        evolutions,
        lowerFont,
        right - EVOLUTIONS_X,
      );
      const upperEnd = upper.y + upper.height;
      const wantedY = Math.max(EVOLUTIONS_Y, upperEnd + PANEL_GAP) - lowerFont.lift;
      lower.y = Math.min(wantedY, bottom - Math.ceil(lower.height));

      const fits = upperEnd + PANEL_GAP <= lower.y + lowerFont.lift;
      if (fits || (upperFont === THIN && lowerFont === THIN)) return;
      upper.destroy();
      lower.destroy();
    }
  }

  /** `y` is where the letters begin. */
  private addLabel(x: number, y: number, text: string, font: Font, width?: number) {
    const style = width ? withWrap(font.style, width) : font.style;
    return addText(this, x, y - font.lift, text, style)
      .setLineSpacing(font.lineSpacing)
      .setDepth(5);
  }

  // --- Input ---

  private justPressed(name: string): boolean {
    return this.keys[name].isDown && !this.prevKeys[name];
  }

  private isBackPressed(): boolean {
    return (
      this.justPressed("back") ||
      this.justPressed("backX") ||
      this.justPressed("backB") ||
      this.justPressed("backspace") ||
      this.justPressed("backSpace")
    );
  }

  private closeScreen() {
    this.scene.stop("MonsterInfoScene");
  }
}

/** Python's rounding, which upstream uses: 0.5 gives 0, and 3.5 gives 4. */
function roundHalfToEven(value: number): number {
  return value % 1 === 0.5 ? 2 * Math.round(value / 2) : Math.round(value);
}

function evolutionText(def: MonsterDef): string {
  const names = [...new Set(def.evolutions.map((e) => e.species))].map(
    (slug) => MONSTERS[slug]?.name ?? t(slug),
  );
  if (names.length === 0) return t("no_evolution");
  const heading = t(def.evolutions.length === 1 ? "yes_evolution" : "yes_evolutions");
  return `${heading}: ${names.join(", ")}`;
}
