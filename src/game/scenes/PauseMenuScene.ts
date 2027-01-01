import { Scene } from "phaser";
import { playSound } from "../audio";
import { debugBridge } from "../debug";
import { getItemCount } from "../item/inventory";
import { openMissions } from "../mission";
import { onSceneEvent } from "../sceneEvents";
import { SCREEN_H, SCREEN_W } from "../screen";
import { session } from "../session";
import { onMenuKey, type MenuKey } from "../ui/keys";
import { addArrow, addLine, addWindow, askYesNo, BORDER, preloadPopupArt } from "../ui/popup";
import type { OptionsData } from "./OptionsScene";
import type { OverworldScene } from "./OverworldScene";
import { takeScreenshot, type SaveSlotsData } from "./SaveSlotsScene";

// The menu over the map, as upstream/tuxemon/states/world_menus.py. baseline/ui/pause-menu has the places.

/** The space that a line takes. The rest of the height is shared out evenly between the lines. */
const LINE_H = 8;
const LETTER_H = 5;
const TEXT_X = 16;
const MIN_W = 61;
const SLIDE_MS = 80;
/** The phone is always the fourth line, below or above PLAYER, as upstream. */
const PHONE_LINE = 3;
/** Beside the menu, so that it covers no entry. */
const EXIT_QUESTION = { x: 4, y: 104, w: 182, h: 36 };

interface Entry {
  label: string;
  open: () => void;
}

export class PauseMenuScene extends Scene {
  private entries: Entry[] = [];
  private selected = 0;
  private column!: Phaser.GameObjects.Container;
  private arrow!: Phaser.GameObjects.Image;
  private stopKeys = () => {};
  /** For QA: the question of EXIT is open. */
  isAsking = false;
  /** The map without this menu, for a save. */
  private screenshot?: string;

  constructor() {
    super("PauseMenuScene");
  }

  preload() {
    preloadPopupArt(this);
  }

  create() {
    this.screenshot = undefined;
    this.isAsking = false;
    takeScreenshot(this, (dataUrl) => (this.screenshot = dataUrl));

    this.entries = this.listEntries();
    this.selected = 0;
    this.drawColumn();
    this.takeKeys();
    const tellEvents = () =>
      (this.scene.get("OverworldScene") as OverworldScene).onStateOnTop("WorldMenuState");
    tellEvents();
    // A screen that was opened from here has closed.
    onSceneEvent(this, "resume", () => {
      tellEvents();
      this.refresh();
      this.takeKeys();
    });
    debugBridge.emit("pause_menu_opened", { options: this.entries.map(({ label }) => label) });
  }

  /** Upstream's order. */
  private listEntries(): Entry[] {
    const { inventory, monsters } = session.player;
    const entries: (Entry | false)[] = [
      getItemCount(inventory, "app_tuxepedia") > 0 && {
        label: "ARITHPEDIA",
        open: () => this.openScreen("JournalScene"),
      },
      monsters.length > 0 && { label: "ARITHMON", open: () => this.openScreen("PartyScreen") },
      inventory.size > 0 && { label: "BAG", open: () => this.openScreen("BagScene") },
      { label: "PLAYER", open: () => this.openScreen("PlayerCardScene") },
      openMissions(session).length > 0 && {
        label: "MISSIONS",
        open: () => this.openScreen("MissionScene"),
      },
      { label: "SAVE", open: () => this.openSlots("save") },
      { label: "LOAD", open: () => this.openSlots("load") },
      // Ours. So far down that upstream's lines keep their places at the top.
      { label: "SKILLS", open: () => this.openScreen("SkillTreeScene") },
      {
        label: "OPTIONS",
        open: () =>
          this.openScreen("OptionsScene", { opener: "PauseMenuScene" } satisfies OptionsData),
      },
      { label: "EXIT", open: () => this.askToExit() },
    ];
    const shown = entries.filter((entry) => entry !== false);
    if (getItemCount(inventory, "nu_phone") > 0) {
      shown.splice(PHONE_LINE, 0, { label: "NU PHONE", open: () => this.openScreen("PhoneScene") });
    }
    return shown;
  }

  /** An entry can come or go while another screen is open, such as BAG with the last item. */
  private refresh(): void {
    const { label } = this.entries[this.selected];
    this.entries = this.listEntries();
    this.selected = Math.max(
      0,
      this.entries.findIndex((entry) => entry.label === label),
    );
    this.column.destroy();
    this.drawColumn(false);
  }

  private drawColumn(slides = true): void {
    const lines = this.entries.map(({ label }) => addLine(this, 0, 0, label));
    const widest = Math.max(...lines.map(({ width }) => width));
    const w = Math.max(MIN_W, Math.ceil(TEXT_X + widest + BORDER + 2));
    const { background, border } = addWindow(this, { x: 0, y: 0, w, h: SCREEN_H });
    for (const [i, line] of lines.entries()) line.setPosition(TEXT_X, this.lineTop(i) - 4);
    this.arrow = addArrow(this, TEXT_X - 2, 0);
    this.moveArrow();
    const x = SCREEN_W - w;
    this.column = this.add.container(x, 0, [background, border, ...lines, this.arrow]);
    if (slides)
      this.tweens.add({ targets: this.column, x: { from: SCREEN_W, to: x }, duration: SLIDE_MS });
  }

  /** The gaps above, between and below the lines are equal. */
  private lineTop(index: number): number {
    const count = this.entries.length;
    const gap = (SCREEN_H - 2 * BORDER - count * LINE_H) / (count + 1);
    return Math.round(BORDER + gap + index * (LINE_H + gap) + (LINE_H - LETTER_H) / 2);
  }

  private moveArrow(): void {
    this.arrow.setY(this.lineTop(this.selected) + LETTER_H / 2);
  }

  private takeKeys(): void {
    this.stopKeys();
    this.stopKeys = onMenuKey(this, (key) => this.press(key));
  }

  private press(key: MenuKey): void {
    switch (key) {
      case "up":
      case "down": {
        const count = this.entries.length;
        this.selected = (this.selected + (key === "up" ? count - 1 : 1)) % count;
        playSound("sound_menu_select");
        this.moveArrow();
        return;
      }
      case "confirm": {
        const { label, open } = this.entries[this.selected];
        this.stopKeys();
        debugBridge.emit("menu_option_selected", { option: label });
        open();
        return;
      }
      case "back":
        this.stopKeys();
        debugBridge.emit("pause_menu_closed", {});
        this.scene.stop();
        this.scene.resume("OverworldScene");
    }
  }

  private openScreen(key: string, data?: object): void {
    this.scene.pause();
    this.scene.launch(key, data);
  }

  private openSlots(mode: SaveSlotsData["mode"]): void {
    const data: SaveSlotsData = { mode, opener: "PauseMenuScene", screenshot: this.screenshot };
    // Its window would cut through the first and the last entry.
    this.column.setVisible(false);
    this.openScreen("SaveSlotsScene", data);
  }

  /** Upstream does not ask. Here one wrong key would lose what is not saved. */
  private askToExit(): void {
    this.isAsking = true;
    const onAnswer = (isYes: boolean) => {
      this.isAsking = false;
      if (!isYes) return this.takeKeys();
      this.stopKeys();
      this.scene.stop("OverworldScene");
      this.scene.start("TitleScene");
    };
    const question = "Go to the title? You lose what you did not save.";
    const answer = askYesNo(this, question, onAnswer, EXIT_QUESTION);
    this.stopKeys = onMenuKey(this, answer);
  }
}
