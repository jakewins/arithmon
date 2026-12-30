import { Scene } from "phaser";
import { audioSettings, changeAudioSettings, playMenuMoveSound } from "../audio";
import { debugBridge } from "../debug";
import { session } from "../session";
import type { OverworldScene } from "./OverworldScene";
import { SCREEN_W, SCREEN_H } from "../screen";
import { addText, BODY } from "../ui/textStyle";

const WIDTH = SCREEN_W;
const HEIGHT = SCREEN_H;
const BORDER_TEXTURE = "dialog-border";
const BORDER_SLICE = 3;

// Narrow side panel anchored to the right edge — six options of ~12 px each.
// PressStart2P widens labels: "Tuxemon"/"Journal" (7 chars × 8 = 56 px) need
// the label inset + a right margin, so 80 px panel with 8 px left padding +
// 8 px cursor + 56 px label leaves 8 px breathing room before the border.
const PANEL_W = 80;
// Room for "Music Volume 100".
const OPTIONS_PANEL_W = 152;
const PAD_X = 6;
const PAD_Y = 6;
const OPTION_H = 12;
const CURSOR_CHAR = "\u25b6";

// Key codes
const KEY_UP = 38;
const KEY_DOWN = 40;
const KEY_LEFT = 37;
const KEY_RIGHT = 39;
const KEY_SPACE = 32;
const KEY_Z = 90;
const KEY_ENTER = 13;
const KEY_ESC = 27;

const VOLUME_STEP = 10;

interface MenuOption {
  label: string;
  visible: () => boolean;
  action: () => void;
  /** For left (-1) and right (1). */
  adjust?: (direction: number) => void;
}

export class PauseMenuScene extends Scene {
  private overlay!: Phaser.GameObjects.Rectangle;
  private panel?: Phaser.GameObjects.NineSlice;
  private labels: Phaser.GameObjects.Text[] = [];
  private cursor?: Phaser.GameObjects.Text;
  private selected = 0;
  private isInOptions = false;
  private visibleOptions: MenuOption[] = [];

  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private prevKeys: Record<string, boolean> = {};

  private stubMessage: Phaser.GameObjects.Text | null = null;
  private stubTimer: Phaser.Time.TimerEvent | null = null;

  constructor() {
    super("PauseMenuScene");
  }

  create() {
    this.panel = undefined;
    this.cursor = undefined;
    this.labels = [];
    this.stubMessage = null;
    this.stubTimer = null;

    // Semi-transparent overlay covering the full screen
    this.overlay = this.add.rectangle(WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT, 0x000000, 0.4);
    this.overlay.setDepth(200);

    this.showMainMenu();

    // Keys
    this.keys = {
      up: this.input.keyboard!.addKey(KEY_UP),
      down: this.input.keyboard!.addKey(KEY_DOWN),
      left: this.input.keyboard!.addKey(KEY_LEFT),
      right: this.input.keyboard!.addKey(KEY_RIGHT),
      confirm: this.input.keyboard!.addKey(KEY_SPACE),
      confirmZ: this.input.keyboard!.addKey(KEY_Z),
      confirmEnter: this.input.keyboard!.addKey(KEY_ENTER),
      back: this.input.keyboard!.addKey(KEY_ESC),
    };
    this.prevKeys = {};

    debugBridge.emit("pause_menu_opened", {});
  }

  private showMainMenu(selectedLabel = "") {
    this.isInOptions = false;
    const options: MenuOption[] = [
      {
        label: "Tuxemon",
        visible: () => session.player.monsters.length > 0,
        action: () => this.openPartyScreen(),
      },
      {
        label: "Journal",
        visible: () => true,
        action: () => this.openJournal(),
      },
      {
        label: "Bag",
        visible: () => true,
        action: () => this.openBag(),
      },
      {
        label: "Save",
        visible: () => true,
        action: () => this.save(),
      },
      {
        label: "Options",
        visible: () => true,
        action: () => {
          debugBridge.emit("menu_option_selected", { option: "Options" });
          this.selected = 0;
          this.showOptions();
        },
      },
      {
        label: "Close",
        visible: () => true,
        action: () => this.closeMenu(),
      },
    ];

    this.buildPanel(options, PANEL_W);
    this.selected = Math.max(
      0,
      this.visibleOptions.findIndex((o) => o.label === selectedLabel),
    );
    this.updateCursor();
  }

  /** The sound settings of upstream's Options. Left and right change a volume. */
  private showOptions() {
    this.isInOptions = true;
    const { musicVolume, soundVolume, musicMuted } = audioSettings;
    const visible = () => true;
    const change = (settings: Parameters<typeof changeAudioSettings>[0]) => {
      changeAudioSettings(settings);
      this.showOptions();
    };
    const step = (volume: number, direction: number) =>
      Math.min(100, Math.max(0, volume + direction * VOLUME_STEP));
    this.buildPanel(
      [
        {
          label: musicMuted ? "Unmute Music" : "Mute Music",
          visible,
          action: () => change({ musicMuted: !musicMuted }),
        },
        {
          label: `Music Volume ${musicVolume}`,
          visible,
          action: () => {},
          adjust: (direction) => change({ musicVolume: step(musicVolume, direction) }),
        },
        {
          label: `Sound Volume ${soundVolume}`,
          visible,
          action: () => {},
          adjust: (direction) => change({ soundVolume: step(soundVolume, direction) }),
        },
        { label: "Back", visible, action: () => this.showMainMenu("Options") },
      ],
      OPTIONS_PANEL_W,
    );
  }

  private buildPanel(options: MenuOption[], panelW: number) {
    this.panel?.destroy();
    this.cursor?.destroy();
    for (const label of this.labels) label.destroy();
    this.labels = [];
    this.visibleOptions = options.filter((o) => o.visible());
    const panelX = WIDTH - panelW;

    // Panel height sized to visible options
    const panelH = this.visibleOptions.length * OPTION_H + PAD_Y * 2;
    const panelCenterX = panelX + panelW / 2;
    const panelCenterY = PAD_Y + panelH / 2;

    this.panel = this.add.nineslice(
      panelCenterX,
      panelCenterY,
      BORDER_TEXTURE,
      undefined,
      panelW,
      panelH,
      BORDER_SLICE,
      BORDER_SLICE,
      BORDER_SLICE,
      BORDER_SLICE,
    );
    this.panel.setDepth(201);

    // Option labels
    for (let i = 0; i < this.visibleOptions.length; i++) {
      const label = addText(
        this,
        panelX + PAD_X + 8,
        PAD_Y + PAD_Y + i * OPTION_H,
        this.visibleOptions[i].label,
        BODY,
      );
      label.setDepth(202);
      this.labels.push(label);
    }

    // Cursor
    this.cursor = addText(this, panelX + PAD_X, PAD_Y + PAD_Y, CURSOR_CHAR, BODY);
    this.cursor.setDepth(202);
    this.updateCursor();
  }

  update() {
    const justPressed = (name: string): boolean => {
      return this.keys[name].isDown && !this.prevKeys[name];
    };

    playMenuMoveSound(this.keys, this.prevKeys);

    if (justPressed("up")) {
      this.selected = (this.selected - 1 + this.visibleOptions.length) % this.visibleOptions.length;
      this.updateCursor();
    }

    if (justPressed("down")) {
      this.selected = (this.selected + 1) % this.visibleOptions.length;
      this.updateCursor();
    }

    const direction = Number(justPressed("right")) - Number(justPressed("left"));
    if (direction !== 0) this.visibleOptions[this.selected].adjust?.(direction);

    if (justPressed("confirm") || justPressed("confirmZ") || justPressed("confirmEnter")) {
      this.visibleOptions[this.selected].action();
    }

    if (justPressed("back")) {
      if (this.isInOptions) this.showMainMenu("Options");
      else this.closeMenu();
    }

    // Update prev key state
    for (const [name, key] of Object.entries(this.keys)) {
      this.prevKeys[name] = key.isDown;
    }
  }

  private updateCursor() {
    this.cursor?.setY(PAD_Y + PAD_Y + this.selected * OPTION_H);
  }

  private showStub(message: string) {
    // Clear any existing stub
    if (this.stubMessage) {
      this.stubMessage.destroy();
      this.stubMessage = null;
    }
    if (this.stubTimer) {
      this.stubTimer.destroy();
      this.stubTimer = null;
    }

    this.stubMessage = addText(this, 4, HEIGHT - 18, message, {
      ...BODY,
      backgroundColor: "#ffffff",
      padding: { x: 3, y: 2 },
    });
    this.stubMessage.setDepth(203);

    debugBridge.emit("menu_option_selected", { option: this.visibleOptions[this.selected].label });

    this.stubTimer = this.time.delayedCall(1500, () => {
      if (this.stubMessage) {
        this.stubMessage.destroy();
        this.stubMessage = null;
      }
    });
  }

  private save() {
    const saved = (this.scene.get("OverworldScene") as OverworldScene).saveHere();
    this.showStub(saved ? "Saved!" : "Could not save!");
  }

  private openBag() {
    debugBridge.emit("menu_option_selected", { option: "Bag" });
    this.scene.pause();
    this.scene.launch("BagScene");
  }

  private openJournal() {
    debugBridge.emit("menu_option_selected", { option: "Journal" });
    this.scene.pause();
    this.scene.launch("JournalScene");
  }

  private openPartyScreen() {
    debugBridge.emit("menu_option_selected", { option: "Tuxemon" });
    this.scene.pause();
    this.scene.launch("PartyScreen");
  }

  private closeMenu() {
    debugBridge.emit("pause_menu_closed", {});
    this.scene.stop("PauseMenuScene");
    this.scene.resume("OverworldScene");
  }
}
