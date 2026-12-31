/**
 * LevelUpPopupScene — modal stat-change summary shown after a player monster
 * gains one or more levels in a battle. Mirrors upstream
 * `LevelUpSummaryState` (`upstream/tuxemon/states/level_up.py:19-90`):
 * monster name, `Lv.X → Lv.Y` subtitle, six stat rows of
 * `STATNAME: OLD → NEW (+DELTA)`, and an `► OK` affordance.
 *
 * Opens on top of CombatScene right after the experience text, once for each monster that gained a
 * level. The battle waits for it: `onDismiss` goes on.
 */

import { Scene } from "phaser";
import { debugBridge, type DebugStateProvider } from "../debug";
import type { MonsterStatsSnapshot } from "../model/Monster";
import { onMenuKey } from "../ui/keys";
import { addPurpleBox, BOX_TILE as TILE } from "../ui/purpleBox";
import { addText, NAME, SMALL, SMALL_HEADING } from "../ui/textStyle";

const CURSOR_CHAR = "▶";

/** Upstream's place and size, from baseline/ui/battle-screen B17. The battle's text stays in view below it. */
const BOX = { x: 58, y: 6, w: 140, h: 108 };
const CENTER_X = BOX.x + BOX.w / 2;
/** Two light rows of pixels after two white ones. They fade towards the bottom, from one color to the other. */
const LINE_COLORS = [
  [201, 234, 236],
  [252, 254, 254],
];
const LINE_PITCH = 4;
const ROW_PITCH = 9;

/** Display order + label mapping. Alphabetical per upstream screenshot. */
const STAT_ROWS: Array<{ key: keyof MonsterStatsSnapshot; label: string }> = [
  { key: "armor", label: "ARMOUR" },
  { key: "dodge", label: "DODGE" },
  { key: "maxHp", label: "HP" },
  { key: "melee", label: "MELEE" },
  { key: "ranged", label: "RANGED" },
  { key: "speed", label: "SPEED" },
];

export interface LevelUpPopupSceneData {
  monsterName: string;
  startLevel: number;
  endLevel: number;
  oldStats: MonsterStatsSnapshot;
  newStats: MonsterStatsSnapshot;
  onDismiss?: () => void;
}

export class LevelUpPopupScene extends Scene implements DebugStateProvider {
  private monsterName = "";
  private startLevel = 0;
  private endLevel = 0;
  private oldStats!: MonsterStatsSnapshot;
  private newStats!: MonsterStatsSnapshot;
  private onDismiss: (() => void) | null = null;
  private stopKeys: () => void = () => {};
  private previousScene: Phaser.Scene | null = null;

  constructor() {
    super("LevelUpPopupScene");
  }

  init(data: LevelUpPopupSceneData) {
    this.monsterName = data?.monsterName ?? "";
    this.startLevel = data?.startLevel ?? 0;
    this.endLevel = data?.endLevel ?? 0;
    this.oldStats = data?.oldStats ?? zeroStats();
    this.newStats = data?.newStats ?? zeroStats();
    this.onDismiss = data?.onDismiss ?? null;
  }

  create() {
    addPurpleBox(this, BOX.x, BOX.y, BOX.w, BOX.h);
    const inner = { x: BOX.x + TILE, w: BOX.w - 2 * TILE, bottom: BOX.y + BOX.h - TILE };
    const top = BOX.y + TILE + 2;
    for (let y = top; y < inner.bottom; y += LINE_PITCH) {
      const share = (y - top) / (inner.bottom - top);
      const [r, g, b] = LINE_COLORS[0].map((from, i) => from + (LINE_COLORS[1][i] - from) * share);
      const color = (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b);
      this.add.rectangle(inner.x, y, inner.w, 2, color).setOrigin(0);
    }

    const line = (y: number, text: string, style = SMALL) =>
      addText(this, CENTER_X, BOX.y + y, text, style).setOrigin(0.5, 0);
    line(11, this.monsterName.toUpperCase(), NAME);
    line(22, `Lv.${this.startLevel} → Lv.${this.endLevel}`, SMALL_HEADING);
    STAT_ROWS.forEach(({ key, label }, i) => {
      const [before, after] = [this.oldStats[key], this.newStats[key]];
      const sign = after > before ? "+" : "";
      line(34 + i * ROW_PITCH, `${label}: ${before} → ${after} (${sign}${after - before})`);
    });
    line(91, `${CURSOR_CHAR} OK`, SMALL_HEADING);

    this.stopKeys = onMenuKey(this, (key) => {
      if (key === "confirm" || key === "back") this.dismiss();
    });

    // Stash + restore the active scene the same way MonsterInfoScene does —
    // we're launched on top, so the parent won't re-register itself.
    this.previousScene = debugBridge.getActiveScene();
    debugBridge.setScene(this);
    debugBridge.emit("scene_started", {
      scene: "LevelUpPopupScene",
      monster: this.monsterName,
      startLevel: this.startLevel,
      endLevel: this.endLevel,
    });

    this.events.once("shutdown", () => {
      if (this.previousScene) debugBridge.setScene(this.previousScene);
      debugBridge.emit("scene_stopped", { scene: "LevelUpPopupScene" });
    });
  }

  getDebugState(): Record<string, unknown> {
    return {
      levelUpPopup: {
        monsterName: this.monsterName,
        startLevel: this.startLevel,
        endLevel: this.endLevel,
      },
    };
  }

  private dismiss() {
    this.stopKeys();
    const cb = this.onDismiss;
    this.onDismiss = null;
    this.scene.stop("LevelUpPopupScene");
    cb?.();
  }
}

function zeroStats(): MonsterStatsSnapshot {
  return { maxHp: 0, melee: 0, ranged: 0, armor: 0, dodge: 0, speed: 0 };
}
