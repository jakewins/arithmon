/**
 * The info page of one monster. The `open_journal <slug>` action opens it, for example at the bins in
 * Paper Town. Each confirm and cancel key closes it.
 *
 * Places and fonts are upstream's (tuxemon/states/journal_info.py, baseline/ui/monster-info).
 */

import { Scene } from "phaser";
import { debugBridge, type DebugStateProvider } from "../debug";
import { MONSTERS, type MonsterDef } from "../data/monsters";
import { t } from "../i18n";
import { formatText } from "../textFormatter";
import { SCREEN_W, SCREEN_H } from "../screen";
import { heightText, weightText } from "../units";
import { addElementIcon, preloadElementIcons } from "../ui/elementIcons";
import { onMenuKey, type MenuKey } from "../ui/keys";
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

export interface MonsterInfoSceneData {
  slug: string;
  /** From the tuxepedia: every monster that the player knows. The arrow keys go through them. */
  known?: { slug: string; isCaught: boolean }[];
}

/** Stands for a fact about a monster that the player has only seen. */
const UNKNOWN = "-----";

export class MonsterInfoScene extends Scene implements DebugStateProvider {
  private slug = "";
  private known: NonNullable<MonsterInfoSceneData["known"]> = [];
  private page?: Phaser.GameObjects.Container;
  private previousScene: Phaser.Scene | null = null;

  constructor() {
    super("MonsterInfoScene");
  }

  preload() {
    if (!this.textures.exists("tux_info")) {
      this.load.image("tux_info", "assets/ui/background/tux_info.png");
    }
    preloadElementIcons(this);
  }

  init(data: MonsterInfoSceneData) {
    this.slug = data?.slug ?? "";
    this.known = data?.known ?? [];
    this.page = undefined;
  }

  create() {
    this.add.image(SCREEN_W / 2, SCREEN_H / 2, "tux_info").setDepth(1);

    if (MONSTERS[this.slug]) {
      this.draw();
    } else {
      // Unknown slug — render a placeholder rather than crashing.
      this.add
        .text(SCREEN_W / 2, SCREEN_H / 2, `Unknown monster: ${this.slug}`, BODY)
        .setOrigin(0.5)
        .setDepth(5);
    }

    const stopListening = onMenuKey(this, (key) => {
      if (key !== "confirm" && key !== "back") return this.turn(key);
      stopListening();
      this.scene.stop();
    });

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

  getDebugState(): Record<string, unknown> {
    return { monsterInfo: { slug: this.slug } };
  }

  // --- Rendering ---

  private turn(key: MenuKey) {
    const count = this.known.length;
    if (count < 2) return;
    const at = this.known.findIndex(({ slug }) => slug === this.slug);
    const step = key === "up" || key === "left" ? count - 1 : 1;
    this.slug = this.known[(at + step) % count].slug;
    this.draw();
  }

  private draw() {
    this.page?.destroy();
    this.page = this.add.container(0, 0).setDepth(5);
    const entry = this.known.find(({ slug }) => slug === this.slug);
    this.renderMonster(MONSTERS[this.slug], entry?.isCaught ?? true);
  }

  private renderMonster(def: MonsterDef, isCaught: boolean) {
    const picture = `${def.slug}-battle`;
    if (this.textures.exists(picture)) {
      this.page!.add(this.add.image(PICTURE.x, PICTURE.y, picture, 0).setOrigin(0, 0));
    }
    this.addLabel(NUMBER.x, NUMBER.y, String(def.txmnId).padStart(3, "0"), TINY);

    const name = this.addLabel(FACTS_X, 8, def.name, LARGE);
    this.page!.add(this.add.rectangle(FACTS_X, 17, name.width, 1, NAME_LINE_COLOR).setOrigin(0, 0));
    const species = formatText(
      `${isCaught ? t(`cat_${def.species}`) : UNKNOWN} ${t("monster_menu_species")}`,
    );
    this.addLabel(FACTS_X, 21, species, THIN);
    const weight = weightText(def.weightKg);
    const height = heightText(def.heightCm);
    this.addLabel(FACTS_X, 32, `${t("weight")}: ${weight.value} ${weight.unit}`, TINY);
    this.addLabel(FACTS_X, 39, `${t("height")}: ${height.value} ${height.unit}`, TINY);

    const places = def.types.length > 1 ? TWO_TYPES : ONE_TYPE;
    if (!isCaught) {
      this.addLabel(
        places[0].textX,
        51,
        `${UNKNOWN}${t("monster_menu_type_suffix").slice(1)}`,
        TINY,
      );
    }
    (isCaught ? def.types : []).forEach((type, i) => {
      const { iconX, iconY, textX, textY } = places[i];
      this.page!.add(addElementIcon(this, iconX, iconY, type));
      this.addLabel(textX, textY, `${t(type)}${t("monster_menu_type_suffix")}`, TINY);
    });
    this.addLabel(FACTS_X, 66, `${t(def.shape)} ${t("monster_menu_shape_short")}`, THIN);

    if (isCaught) this.renderPanel(formatText(t(def.descriptionKey)), evolutionText(def));
    else this.renderPanel(UNKNOWN, UNKNOWN);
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
    const label = addText(this, x, y - font.lift, text, style).setLineSpacing(font.lineSpacing);
    this.page!.add(label);
    return label;
  }
}

function evolutionText(def: MonsterDef): string {
  const names = [...new Set(def.evolutions.map((e) => e.species))].map(
    (slug) => MONSTERS[slug]?.name ?? t(slug),
  );
  if (names.length === 0) return t("no_evolution");
  const heading = t(def.evolutions.length === 1 ? "yes_evolution" : "yes_evolutions");
  return `${heading}: ${names.join(", ")}`;
}
