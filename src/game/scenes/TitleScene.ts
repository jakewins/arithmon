import { Scene } from "phaser";
import { playMusic, playSound } from "../audio";
import { debugBridge, type DebugCommandHandler, type DebugStateProvider } from "../debug";
import { preloadWindowArt } from "../event/ui/window";
import {
  AUTOSAVE_SLOT,
  CANNOT_OPEN_GAME,
  loadGame,
  readSlot,
  resetGame,
  SAVE_SLOTS,
} from "../save";
import { PLAYER_SPRITE_TEMPLATES } from "../data/npcs";
import { createGradientBlue } from "../event/actions/changeBgShared";
import { loadPO, t } from "../i18n";
import { onSceneEvent } from "../sceneEvents";
import { SCREEN_W } from "../screen";
import { onMenuKey, type MenuKey } from "../ui/keys";
import { addArrow, showMessage } from "../ui/popup";
import { addText, BODY, SMALL } from "../ui/textStyle";
import { addName } from "./IntroScene";
import type { OptionsData } from "./OptionsScene";
import type { SaveSlotsData } from "./SaveSlotsScene";

// The menu after the intro, as upstream/tuxemon/states/start.py. baseline/ui/title has the places.
// Upstream shows no name here. The name of our game and of the campaign are our own.
//
// "New Game" hands off to CutsceneScene running start_tuxemon.yaml, which
// asks the player for gender/race and then transition_teleports
// into spyder_bedroom — matching upstream's flow byte-for-byte.

const CAMPAIGN_Y = 40;
const FIRST_OPTION_Y = 68;
const OPTION_H = 14;

/** After this time without a key the intro comes back. */
const IDLE_MS = 15_000;

interface MenuOption {
  id: "new_game" | "load_game" | "autosave" | "options";
  label: string;
  action: () => void;
}

export class TitleScene extends Scene implements DebugStateProvider, DebugCommandHandler {
  private options: MenuOption[] = [];
  private labels: Phaser.GameObjects.Text[] = [];
  private texts!: Phaser.GameObjects.Layer;
  private arrow!: Phaser.GameObjects.Image;
  private selected = 0;
  private stopKeys = () => {};
  /** Gets the keys while a text is open. */
  private message: ((key: MenuKey) => void) | null = null;
  private idleTimer?: Phaser.Time.TimerEvent;

  constructor() {
    super("TitleScene");
  }

  preload() {
    // TitleScene boots before any other scene runs its preload, so we have to
    // load any assets the New Game cutscene (start_tuxemon.yaml) needs ahead
    // of CutsceneScene starting. OverworldScene preloads its own copies on
    // first start; Phaser dedupes by key so the second load is a no-op.
    this.load.image("dialog-border", "assets/ui/dialog-border.png");
    preloadWindowArt(this);
    this.load.image("choice_gender", "assets/ui/background/choice_gender.png");
    createGradientBlue(this);
    this.load.text("start-tuxemon", "assets/events/start_tuxemon.yaml");
    this.load.text("i18n-en", "assets/l10n/en_US.po");
    // Player sprites — set_template applied during character creation needs
    // these resolvable when OverworldScene mounts the player after teleport.
    for (const template of PLAYER_SPRITE_TEMPLATES) {
      this.load.spritesheet(template, `assets/sprites/${template}.png`, {
        frameWidth: 16,
        frameHeight: 32,
      });
    }
  }

  create() {
    playMusic("music_main_theme");
    this.selected = 0;
    this.message = null;
    this.labels = [];

    this.add.image(0, 0, "gradient_blue").setOrigin(0);
    const poText = this.cache.text.get("i18n-en") as string | undefined;
    if (poText) loadPO(poText);
    const centerX = SCREEN_W / 2;
    this.texts = this.add.layer([
      addName(this),
      addText(this, centerX, CAMPAIGN_Y, t("spyder_campaign"), SMALL).setOrigin(0.5, 0),
    ]);

    // Build menu options. As upstream, an autosave alone gives neither "Load" nor "Autosave".
    this.options = [];
    if (SAVE_SLOTS.some((slot) => readSlot(slot).state !== "empty")) {
      this.options.push({
        id: "load_game",
        label: "Load",
        action: () => this.onLoadGame(),
      });
      if (readSlot(AUTOSAVE_SLOT).state !== "empty") {
        this.options.push({
          id: "autosave",
          label: "Autosave",
          action: () => this.onAutosave(),
        });
      }
    }
    this.options.push({
      id: "new_game",
      label: "New Game",
      action: () => this.onNewGame(),
    });

    this.options.push({
      id: "options",
      label: "Options",
      action: () => this.openAbove("OptionsScene", { opener: "TitleScene" } satisfies OptionsData),
    });

    for (const [i, { label }] of this.options.entries()) {
      const y = FIRST_OPTION_Y + i * OPTION_H;
      this.labels.push(addText(this, centerX, y, label, BODY).setOrigin(0.5, 0));
    }
    this.arrow = addArrow(this, 0, 0);
    this.texts.add([...this.labels, this.arrow]);
    this.updateCursor();

    this.takeKeys();
    // The screen above has closed.
    onSceneEvent(this, "resume", () => {
      this.showTexts(true);
      this.takeKeys();
    });

    debugBridge.setScene(this);
    debugBridge.emit("scene_started", { scene: "TitleScene" });

    this.events.once("shutdown", () => {
      debugBridge.emit("scene_stopped", { scene: "TitleScene" });
    });
  }

  private takeKeys(): void {
    this.stopKeys();
    const stop = onMenuKey(this, (key) => this.press(key));
    // Any key counts, also one that does nothing here.
    const waitAgain = () => {
      this.idleTimer?.remove();
      this.idleTimer = this.time.delayedCall(IDLE_MS, () => {
        this.stopKeys();
        this.scene.start("IntroScene");
      });
    };
    waitAgain();
    const keyboard = this.input.keyboard!;
    keyboard.on("keydown", waitAgain);
    this.stopKeys = () => {
      stop();
      keyboard.off("keydown", waitAgain);
      this.idleTimer?.remove();
    };
  }

  private press(key: MenuKey): void {
    if (this.message) return this.message(key);
    if (key === "up" || key === "down") {
      const count = this.options.length;
      this.selected = (this.selected + (key === "up" ? count - 1 : 1)) % count;
      playSound("sound_menu_select");
      this.updateCursor();
    } else if (key === "confirm") {
      this.choose();
    }
  }

  /** Stops listening first, so that keys in the same slow frame do not choose again. */
  private choose(): void {
    this.stopKeys();
    this.options[this.selected].action();
  }

  private updateCursor() {
    const label = this.labels[this.selected];
    this.arrow.setPosition(label.x - label.width / 2 - 4, label.y + label.height / 2);
  }

  private showTexts(isShown: boolean): void {
    this.texts.setVisible(isShown);
  }

  /** As upstream, no text shows behind the screen that it opens. */
  private openAbove(scene: string, data: object): void {
    this.showTexts(false);
    this.scene.pause();
    this.scene.launch(scene, data);
  }

  private onNewGame() {
    debugBridge.emit("title_menu_selected", { option: "new_game" });
    // Start from a clean slate. The saves stay, as upstream.
    resetGame();

    // Hand off to start_tuxemon.yaml. It runs the two dialog choices
    // (gender → race), applies set_template + set_char_attribute,
    // then transition_teleports into spyder_bedroom — at which point
    // CutsceneScene starts OverworldScene for us.
    this.scene.start("CutsceneScene", { yamlKey: "start-tuxemon" });
  }

  private onLoadGame() {
    debugBridge.emit("title_menu_selected", { option: "load_game" });
    this.openAbove("SaveSlotsScene", {
      mode: "load",
      opener: "TitleScene",
    } satisfies SaveSlotsData);
  }

  private onAutosave() {
    debugBridge.emit("title_menu_selected", { option: "autosave" });
    if (loadGame(AUTOSAVE_SLOT)) {
      this.scene.start("OverworldScene", {});
      return;
    }
    this.takeKeys();
    this.message = showMessage(this, CANNOT_OPEN_GAME, () => (this.message = null));
  }

  getDebugState(): Record<string, unknown> {
    return {
      title: {
        selected: this.selected,
        selectedOption: this.options[this.selected]?.id ?? null,
        options: this.options.map((o) => o.id),
      },
    };
  }

  // --- DebugCommandHandler ---

  debugSetInteract(): void {
    this.choose();
  }

  debugSelectChoice(index: number): void {
    if (index >= 0 && index < this.options.length) {
      this.selected = index;
      this.updateCursor();
    }
  }

  debugIsBlocking(): boolean {
    return false;
  }
}
