import type { Scene } from "phaser";
import { playSound } from "../audio";
import { stationSignal } from "../data/radio";
import { LETTER } from "../event/ui/window";
import { t } from "../i18n";
import { SCREEN_W } from "../screen";
import type { ArrowKey } from "./keys";
import { BLACK, HEADING_LETTER, MOVE_SOUND, PcScreen, SCREEN, SMALL_LETTER } from "./pcScreens";

/** Frequencies are in tenths of a MHz, which add up without errors. */
const LOWEST = 880;
const HIGHEST = 1080;
const STRONG = 80;

const MIDDLE = SCREEN_W / 2;
const STATION_Y = 30;
const HINT_Y = 41;
const TUNER_Y = 60;
const SIGNAL_Y = 82;
const PLAY_Y = 97;
const LEFT = 60;
const SLIDER = { x: 104, w: 96, knob: 4 };
const BAR = { x: 144, w: 56, h: 6 };

/** A radio in a room. From baseline/ui/radio and baseline/map/spyder_paper_rival_bedroom. */
export class RadioTuner extends PcScreen {
  result?: "play" | "static" | "back";
  private line: "tuner" | "play" = "tuner";
  private wasHeard = false;

  constructor(
    scene: Scene,
    private frequency: number,
  ) {
    super(scene);
  }

  protected finish(key: "confirm" | "back"): void {
    if (key === "back") {
      this.result ??= "back";
    } else if (this.line === "play") {
      this.wasHeard = (stationSignal(this.frequency) ?? 0) >= STRONG;
      this.result ??= this.wasHeard ? "play" : "static";
    }
  }

  protected move(arrow: ArrowKey): void {
    if (arrow === "up" || arrow === "down") {
      this.line = this.line === "tuner" ? "play" : "tuner";
      playSound(MOVE_SOUND);
    } else if (this.line === "tuner") {
      this.turn(arrow === "left" ? -1 : 1);
    }
  }

  /** The first time that a station is found, it plays by itself. */
  private turn(step: 1 | -1): void {
    this.frequency = Math.min(HIGHEST, Math.max(LOWEST, this.frequency + step));
    if (this.wasHeard || (stationSignal(this.frequency) ?? 0) < STRONG) return;
    this.wasHeard = true;
    this.result ??= "play";
  }

  protected paint(): void {
    this.canvas.paint(`${this.line} ${this.frequency}`, (zoom) => this.draw(zoom));
  }

  private draw(zoom: number): void {
    const px = (length: number) => Math.round(length * zoom);
    this.background(SCREEN, zoom);
    this.text(t("app_radio_tuner"), 1, 1, HEADING_LETTER, zoom);
    const signal = stationSignal(this.frequency);
    const station =
      signal === undefined ? t("radio_tuning_static") : `Tuning: ${t("station_route_rhythms")}`;
    this.centered(station, MIDDLE, STATION_Y, LETTER, zoom);
    this.centered(t("radio_tuner_hint"), MIDDLE, HINT_Y, SMALL_LETTER, zoom);

    this.text(t("radio_tuner"), LEFT, TUNER_Y, LETTER, zoom);
    const share = (this.frequency - LOWEST) / (HIGHEST - LOWEST);
    const knob = SLIDER.x + share * SLIDER.w;
    this.canvas.fill(BLACK, {
      x: px(SLIDER.x),
      y: px(TUNER_Y + 2),
      w: px(SLIDER.w),
      h: px(1),
    });
    this.canvas.fill("#707070", {
      x: px(knob - SLIDER.knob / 2),
      y: px(TUNER_Y),
      w: px(SLIDER.knob),
      h: px(5),
    });
    this.centered(megahertz(this.frequency), knob, TUNER_Y - 8, SMALL_LETTER, zoom);
    this.centered(megahertz(LOWEST), SLIDER.x, TUNER_Y + 9, SMALL_LETTER, zoom);
    this.centered(megahertz(HIGHEST), SLIDER.x + SLIDER.w, TUNER_Y + 9, SMALL_LETTER, zoom);

    this.text(t("radio_signal_strength"), LEFT, SIGNAL_Y + 1, SMALL_LETTER, zoom);
    const bar = { x: px(BAR.x), y: px(SIGNAL_Y), w: px(BAR.w), h: px(BAR.h) };
    this.canvas.fill("#ffffff", bar);
    this.canvas.fill("#37ae52", { ...bar, w: Math.round((bar.w * (signal ?? 0)) / 100) });
    this.canvas.outline(BLACK, bar, zoom);
    this.centered(`${signal ?? 0} %`, BAR.x + BAR.w / 2, SIGNAL_Y + 1, SMALL_LETTER, zoom);

    this.centered(t("radio_play_button"), MIDDLE, PLAY_Y, LETTER, zoom);
    const playLeft = MIDDLE - (t("radio_play_button").length * LETTER) / 2;
    const [x, y] = this.line === "tuner" ? [LEFT, TUNER_Y] : [playLeft, PLAY_Y];
    this.canvas.arrow(px(x - 10), px(y - 2), zoom);
  }
}

function megahertz(tenths: number): string {
  return `${(tenths / 10).toFixed(1)} MHz`;
}
