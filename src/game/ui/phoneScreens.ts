import type { Scene } from "phaser";
import { playSound } from "../audio";
import { TOWNS, type Town } from "../data/towns";
import { wrapLines } from "../event/ui/dialogBox";
import { t } from "../i18n";
import { SCREEN_H, SCREEN_W } from "../screen";
import type { ArrowKey, MenuKey } from "./keys";
import { BLACK, HEADING_LETTER, MOVE_SOUND, PcScreen, SCREEN, SMALL_LETTER } from "./pcScreens";

// The screens of the Nu Phone. Sizes are for the 256x144 screen, from baseline/ui/phone and phone-map.

export interface AppEntry {
  /** Texture of 24x24 pixels. */
  picture: string;
  name: string;
  description: string;
}

const COLUMN_W = SCREEN_W / 4;
const PICTURE = 24;
const PICTURE_TOP = 44;
const FRAME = { w: 27, h: 25 };
const NAME_TOP = 72;
const TEXT_TOP = 81;
const TEXT_LINE_H = 6;
const LETTERS_IN_COLUMN = 14;

/** A column for each app. The cursor stops on each picture and on each name. */
export class PhoneHome extends PcScreen {
  result?: { app: number; part: "picture" | "name" } | "back";
  /** Two for each app: its picture and its name. */
  private stop = 0;

  constructor(
    scene: Scene,
    private heading: string,
    private apps: AppEntry[],
  ) {
    super(scene);
  }

  /** Without an app there is nothing to choose. */
  press(key: MenuKey): void {
    if (key === "back" || this.apps.length > 0) super.press(key);
  }

  protected finish(key: "confirm" | "back"): void {
    const part = this.stop % 2 === 0 ? "picture" : "name";
    this.result ??= key === "back" ? "back" : { app: this.stop >> 1, part };
  }

  protected move(arrow: ArrowKey): void {
    const count = 2 * this.apps.length;
    const isVertical = arrow === "up" || arrow === "down";
    const step = isVertical ? 1 : 2;
    const isBack = arrow === "up" || arrow === "left";
    this.stop = (this.stop + (isBack ? count - step : step)) % count;
    if (isVertical) playSound(MOVE_SOUND);
  }

  protected paint(): void {
    this.canvas.paint(`${this.stop}`, (zoom) => this.draw(zoom));
  }

  private draw(zoom: number): void {
    this.background(SCREEN, zoom);
    this.text(this.heading, 1, 1, HEADING_LETTER, zoom);
    for (const [i, app] of this.apps.entries()) this.drawApp(app, i, zoom);
  }

  private drawApp({ picture, name, description }: AppEntry, index: number, zoom: number): void {
    const px = (length: number) => Math.round(length * zoom);
    const middle = (index + 0.5) * COLUMN_W;
    this.canvas.picture(
      picture,
      { x: 0, y: 0, w: PICTURE, h: PICTURE },
      { x: px(middle - PICTURE / 2), y: px(PICTURE_TOP), w: px(PICTURE), h: px(PICTURE) },
    );
    this.centered(name, middle, NAME_TOP, SMALL_LETTER, zoom);

    const lines = wrapLines(description, LETTERS_IN_COLUMN);
    const left = middle - (LETTERS_IN_COLUMN * SMALL_LETTER) / 2;
    for (const [row, line] of lines.entries()) {
      this.text(line, left, TEXT_TOP + row * TEXT_LINE_H, SMALL_LETTER, zoom);
    }

    const nameW = name.length * SMALL_LETTER + 4;
    const frame =
      this.stop % 2 === 0
        ? { x: middle - FRAME.w / 2, y: PICTURE_TOP - 0.5, ...FRAME }
        : { x: middle - nameW / 2, y: NAME_TOP - 2, w: nameW, h: SMALL_LETTER + 4 };
    if (this.stop >> 1 !== index) return;
    const area = { x: px(frame.x), y: px(frame.y), w: px(frame.w), h: px(frame.h) };
    this.canvas.outline(BLACK, area, zoom);
  }
}

const nameMiddle = ({ x }: Town) => 131 + x * SCREEN_W;
const nameTop = ({ y }: Town) => 12 + y * SCREEN_H;
const ARROW_GAP = 10;

// Our own drawing, as nobody is named as the artist of upstream's picture. The roads join the towns as
// the maps do: Paper, Cotton, Leather, Flower, Timber, Candy, Paper.
const LAND = { x: 40, y: 36, w: 176, h: 102 };
const LAND_COLOR = "#9ccc78";
const SAND_COLOR = "#ecd9a0";
const SEA_COLOR = "#78b4e4";
const ROAD_COLOR = "#f4e4b4";
const TOWN_COLOR = "#d84838";
const ROAD_W = 3;
const TOWN_SIZE = 7;
/** Each name has its town to the right. */
const EAST_X = 204;
const WEST_X = 114;
const NORTH_ROAD_Y = 60;
const SOUTH_ROAD_Y = 118;
/** The top of the sea, from west to east, in steps of 8 pixels. */
const COAST = [
  120, 122, 123, 125, 126, 126, 125, 126, 127, 128, 128, 127, 126, 126, 127, 128, 129, 129, 128,
  127, 126, 127,
];
const COAST_STEP = 8;

/** The towns that the player has seen. The name of the one where the player stands is underlined. */
export class TownMap extends PcScreen {
  result?: "back";
  private towns: Town[];
  /** The cursor stops only on these. */
  private others: Town[];
  private selected = 0;

  constructor(
    scene: Scene,
    seen: string[],
    private here?: string,
  ) {
    super(scene);
    this.towns = seen.flatMap((slug) => TOWNS.filter((town) => town.slug === slug));
    this.others = this.towns.filter(({ slug }) => slug !== here);
  }

  protected finish(key: "confirm" | "back"): void {
    if (key === "back") this.result = "back";
  }

  protected move(arrow: ArrowKey): void {
    const count = this.others.length;
    if (arrow === "left" || arrow === "right" || count < 2) return;
    this.selected = (this.selected + (arrow === "up" ? count - 1 : 1)) % count;
    playSound(MOVE_SOUND);
  }

  protected paint(): void {
    this.canvas.paint(`${this.selected}`, (zoom) => this.draw(zoom));
  }

  private draw(zoom: number): void {
    this.background(SCREEN, zoom);
    this.text(t("app_map"), 1, 1, HEADING_LETTER, zoom);
    this.drawLand(zoom);

    for (const town of this.towns) {
      const name = t(town.slug);
      const width = name.length * SMALL_LETTER;
      const [left, top] = [nameMiddle(town) - width / 2, nameTop(town)];
      this.centered(name, nameMiddle(town), top, SMALL_LETTER, zoom);
      if (town.slug === this.here) this.fill(BLACK, left, top + SMALL_LETTER + 1, width, 0.5, zoom);
      if (town === this.others[this.selected]) {
        const [x, y] = [Math.round((left - ARROW_GAP) * zoom), Math.round((top - 3) * zoom)];
        this.canvas.arrow(x, y, zoom);
      }
    }
  }

  private drawLand(zoom: number): void {
    const { x, y, w, h } = LAND;
    this.fill(LAND_COLOR, x, y, w, h, zoom);
    for (const [i, top] of COAST.entries()) {
      const left = x + i * COAST_STEP;
      this.fill(SAND_COLOR, left, top - 2, COAST_STEP, 2, zoom);
      this.fill(SEA_COLOR, left, top, COAST_STEP, y + h - top, zoom);
    }

    const townY = (slug: string) =>
      nameTop(TOWNS.find((town) => town.slug === slug)!) + SMALL_LETTER / 2;
    const across = (from: number, to: number, roadY: number) =>
      this.fill(ROAD_COLOR, from, roadY - ROAD_W / 2, to - from, ROAD_W, zoom);
    const down = (roadX: number, from: number, to: number) =>
      this.fill(
        ROAD_COLOR,
        roadX - ROAD_W / 2,
        from - ROAD_W / 2,
        ROAD_W,
        to - from + ROAD_W,
        zoom,
      );
    across(WEST_X, EAST_X, NORTH_ROAD_Y);
    across(WEST_X, EAST_X, SOUTH_ROAD_Y);
    down(WEST_X, townY("flower_city"), SOUTH_ROAD_Y);
    down(EAST_X, NORTH_ROAD_Y, SOUTH_ROAD_Y);

    for (const { slug, x: side } of TOWNS) {
      const left = (side > 0 ? EAST_X : WEST_X) - TOWN_SIZE / 2;
      const top = townY(slug) - TOWN_SIZE / 2;
      this.fill(BLACK, left, top, TOWN_SIZE, TOWN_SIZE, zoom);
      this.fill(TOWN_COLOR, left + 1, top + 1, TOWN_SIZE - 2, TOWN_SIZE - 2, zoom);
    }
  }

  private fill(color: string, x: number, y: number, w: number, h: number, zoom: number): void {
    const [left, top] = [Math.round(x * zoom), Math.round(y * zoom)];
    // By the rounded edges, so that neighbours leave no gap.
    const right = Math.round((x + w) * zoom);
    const bottom = Math.max(top + 1, Math.round((y + h) * zoom));
    this.canvas.fill(color, { x: left, y: top, w: right - left, h: bottom - top });
  }
}
