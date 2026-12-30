import { Scene } from "phaser";
import { audioSettings, changeAudioSettings, playSound } from "../audio";
import { debugBridge, type DebugStateProvider } from "../debug";
import { t } from "../i18n";
import { getUnits, setUnits } from "../units";
import { onMenuKey, type MenuKey } from "../ui/keys";
import { addArrow, addLine, openWindow, preloadPopupArt } from "../ui/popup";
import { addText, MINIMAL } from "../ui/textStyle";

// The options, as upstream/tuxemon/states/control_state.py, but only those that work here.

const WINDOW = { x: 58, y: 35, w: 128, h: 74 };
const ROW_YS = [46, 60, 76, 92];
const LABEL_X = 74;
const LETTER_H = 5;

const SLIDER_X = 140;
const SLIDER_W = 30;
const LINE_COLOR = 0x000000;
const KNOB_COLOR = 0x808080;
const VOLUME_STEP = 10;

type Row = "mute" | "musicVolume" | "soundVolume" | "units";
const ROWS: Row[] = ["mute", "musicVolume", "soundVolume", "units"];

export interface OptionsData {
  /** The paused scene that opened this one. */
  opener: "PauseMenuScene" | "TitleScene";
}

export class OptionsScene extends Scene implements DebugStateProvider {
  private opener!: OptionsData["opener"];
  private selected = 0;
  private rows?: Phaser.GameObjects.Container;
  private stopKeys = () => {};

  constructor() {
    super("OptionsScene");
  }

  init({ opener }: OptionsData) {
    this.opener = opener;
    this.selected = 0;
    this.rows = undefined;
  }

  preload() {
    preloadPopupArt(this);
  }

  create() {
    const previous = debugBridge.getActiveScene();
    debugBridge.setScene(this);
    debugBridge.emit("scene_started", { scene: "OptionsScene" });
    this.events.once("shutdown", () => {
      if (previous) debugBridge.setScene(previous);
      debugBridge.emit("scene_stopped", { scene: "OptionsScene" });
    });
    openWindow(this, WINDOW, () => {
      this.drawRows();
      this.stopKeys = onMenuKey(this, (key) => this.press(key));
    });
  }

  private press(key: MenuKey): void {
    const row = ROWS[this.selected];
    switch (key) {
      case "up":
      case "down":
        this.selected = (this.selected + (key === "up" ? ROWS.length - 1 : 1)) % ROWS.length;
        playSound("sound_menu_select");
        break;
      case "left":
      case "right":
        if (row === "mute") return;
        if (row === "units") {
          setUnits(getUnits() === "metric" ? "imperial" : "metric");
          break;
        }
        changeAudioSettings({
          [row]: Math.min(
            100,
            Math.max(0, audioSettings[row] + (key === "left" ? -1 : 1) * VOLUME_STEP),
          ),
        });
        break;
      case "confirm":
        if (row !== "mute") return;
        changeAudioSettings({ musicMuted: !audioSettings.musicMuted });
        break;
      case "back":
        this.stopKeys();
        this.scene.stop();
        this.scene.resume(this.opener);
        return;
    }
    this.drawRows();
  }

  private drawRows(): void {
    this.rows?.destroy();
    const { musicMuted, musicVolume, soundVolume } = audioSettings;
    const mute = t(musicMuted ? "menu_unmute_music" : "menu_mute_music");
    this.rows = this.add.container(0, 0, [
      addLine(this, LABEL_X, ROW_YS[0], mute.toUpperCase()),
      addLine(this, LABEL_X, ROW_YS[1], t("menu_music_volume").toUpperCase()),
      ...this.addSlider(ROW_YS[1], musicVolume),
      addLine(this, LABEL_X, ROW_YS[2], t("menu_sound_volume").toUpperCase()),
      ...this.addSlider(ROW_YS[2], soundVolume),
      addLine(this, LABEL_X, ROW_YS[3], "UNIT"),
      addLine(this, SLIDER_X + SLIDER_W, ROW_YS[3], getUnits().toUpperCase()).setOrigin(1, 0),
      addArrow(this, LABEL_X - 3, ROW_YS[this.selected] + LETTER_H / 2),
    ]);
  }

  private addSlider(y: number, volume: number): Phaser.GameObjects.GameObject[] {
    const lineY = y + 2;
    const knobX = SLIDER_X + Math.round((SLIDER_W * volume) / 100);
    const bar = (x: number, top: number, w: number, h: number, color: number) =>
      this.add.rectangle(x, top, w, h, color).setOrigin(0);
    return [
      bar(SLIDER_X, lineY, SLIDER_W + 1, 1, LINE_COLOR),
      bar(SLIDER_X, lineY - 1, 1, 3, LINE_COLOR),
      bar(SLIDER_X + SLIDER_W, lineY - 1, 1, 3, LINE_COLOR),
      bar(knobX - 1, lineY - 1, 3, 3, KNOB_COLOR),
      addText(this, SLIDER_X + 1, lineY + 1, "0", MINIMAL).setOrigin(0.5, 0),
      addText(this, SLIDER_X + SLIDER_W, lineY + 1, "100", MINIMAL).setOrigin(0.5, 0),
    ];
  }

  getDebugState(): Record<string, unknown> {
    return { options: { selected: ROWS[this.selected], isOpen: !!this.rows } };
  }
}
