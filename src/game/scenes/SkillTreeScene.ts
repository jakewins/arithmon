import { Scene } from "phaser";
import { playSound } from "../audio";
import { debugBridge, type DebugStateProvider } from "../debug";
import { SCREEN_H, SCREEN_W } from "../screen";
import { SKILL_NODES, skillTree, type SkillNodeId, type SkillProgress } from "../skilltree";
import { onMenuKey, type MenuKey } from "../ui/keys";
import { addLine, addWindow, BORDER, preloadPopupArt } from "../ui/popup";
import { BOX_H, BOX_W, layOutSkills, type SkillBox, type SkillMap } from "../ui/skillMap";
import { addText, SMALL, withWrap } from "../ui/textStyle";

// A map of the math skills, for the parents. Only shows progress. Upstream has no such screen.

const HEADER_H = 14;
const WINDOW = { x: 0, y: 98, w: SCREEN_W, h: SCREEN_H - 98 };
/** The part of the screen where the map scrolls. */
const VIEW = { top: HEADER_H, bottom: WINDOW.y };
/** Clear space around the map, also for the cursor. */
const MARGIN = 4;
const LINE_STEP = 9;

const PAPER = 0xf8f8f8;
const INK = 0x1a1a1a;
const GREY = 0xa8a8a8;
const PALE = 0xe0e0e0;
const GREEN = 0x2e8b57;
const ORANGE = 0xe07000;

const PROGRESS_NAMES: Record<SkillProgress, string> = {
  complete: "Complete",
  refreshing: "Complete, refreshing",
  working_on: "Working on",
  ahead: "Ahead",
};

const TICK = ["      ##", "     ## ", "##  ##  ", " ####   ", "  ##    "];

export class SkillTreeScene extends Scene implements DebugStateProvider {
  private map!: SkillMap<SkillNodeId>;
  private selected!: SkillBox<SkillNodeId>;
  private pen!: Phaser.GameObjects.Graphics;
  private windowPen!: Phaser.GameObjects.Graphics;
  private markPen!: Phaser.GameObjects.Graphics;
  private texts?: Phaser.GameObjects.Container;
  private stopKeys = () => {};

  constructor() {
    super("SkillTreeScene");
  }

  preload() {
    preloadPopupArt(this);
  }

  create() {
    const previous = debugBridge.getActiveScene();
    debugBridge.setScene(this);
    debugBridge.emit("scene_started", { scene: "SkillTreeScene" });
    this.events.once("shutdown", () => {
      if (previous) debugBridge.setScene(previous);
      debugBridge.emit("scene_stopped", { scene: "SkillTreeScene" });
    });

    this.map = layOutSkills(SKILL_NODES);
    const { boxes } = this.map;
    this.selected = boxes.find(({ id }) => skillTree.getProgress(id) === "working_on") ?? boxes[0];

    this.add.rectangle(0, 0, SCREEN_W, SCREEN_H, PAPER).setOrigin(0);
    this.pen = this.add.graphics();
    this.add.rectangle(0, 0, SCREEN_W, HEADER_H, PAPER).setOrigin(0);
    this.add.rectangle(0, HEADER_H - 1, SCREEN_W, 1, GREY).setOrigin(0);
    const passed = boxes.filter(({ id }) => isPassed(skillTree.getProgress(id)));
    addLine(this, 8, 5, "SKILLS");
    addLine(this, SCREEN_W - 8, 5, `${passed.length} of ${boxes.length} complete`).setOrigin(1, 0);
    addWindow(this, WINDOW);
    this.windowPen = this.add.graphics();
    this.markPen = this.add.graphics();
    this.texts = undefined;
    this.draw();
    this.stopKeys = onMenuKey(this, (key) => this.press(key));
  }

  private press(key: MenuKey): void {
    if (key === "confirm") return;
    if (key === "back") {
      this.stopKeys();
      this.scene.stop();
      this.scene.resume("PauseMenuScene");
      return;
    }
    const next = this.findNext(key);
    if (!next) return;
    this.selected = next;
    playSound("sound_menu_select");
    this.draw();
  }

  /** Up and down stay in the column. Left and right go to the nearest box of the next column. */
  private findNext(key: "up" | "down" | "left" | "right"): SkillBox<SkillNodeId> | undefined {
    const { column, y } = this.selected;
    const step = key === "up" || key === "left" ? -1 : 1;
    const isVertical = key === "up" || key === "down";
    const near = this.map.boxes.filter((box) =>
      isVertical ? box.column === column && (box.y - y) * step > 0 : box.column === column + step,
    );
    return near.sort((a, b) => Math.abs(a.y - y) - Math.abs(b.y - y))[0];
  }

  private draw(): void {
    const { pen, selected } = this;
    const { x, y } = this.scrollToSelected();
    pen.clear();
    // The lines to the chosen skill go on top.
    const isChosen = ({ to }: { to: SkillNodeId }) => to === selected.id;
    const links = [...this.map.links].sort((a, b) => Number(isChosen(a)) - Number(isChosen(b)));
    for (const link of links) {
      pen.lineStyle(isChosen(link) ? 2 : 1, isChosen(link) ? INK : GREY);
      pen.beginPath();
      const [start, ...rest] = link.points;
      pen.moveTo(x + start.x, y + start.y);
      for (const point of rest) pen.lineTo(x + point.x, y + point.y);
      pen.strokePath();
    }
    for (const box of this.map.boxes) {
      drawBox(pen, x + box.x, y + box.y, skillTree.getProgress(box.id));
    }
    drawFrame(pen, x + selected.x - 3, y + selected.y - 3, BOX_W + 6, BOX_H + 6, 2, INK);
    this.drawMoreMarks(x, y);
    this.describeSelected();
  }

  /** The place of the map on the screen. A map that fits stands in the middle. */
  private scrollToSelected(): { x: number; y: number } {
    const place = (from: number, to: number, size: number, center: number) => {
      const room = to - from - 2 * MARGIN;
      if (size <= room) return Math.round(from + MARGIN + (room - size) / 2);
      const wish = (from + to) / 2 - center;
      return Math.round(Math.max(to - MARGIN - size, Math.min(from + MARGIN, wish)));
    };
    const { width, height } = this.map;
    const { x, y } = this.selected;
    return {
      x: place(0, SCREEN_W, width, x + BOX_W / 2),
      y: place(VIEW.top, VIEW.bottom, height, y + BOX_H / 2),
    };
  }

  /** Small arrows where the map goes on. Up and down stand beside the map, so they cover no skill. */
  private drawMoreMarks(x: number, y: number): void {
    const { markPen: pen, map } = this;
    pen.clear();
    const [middleX, middleY] = [SCREEN_W / 2, (VIEW.top + VIEW.bottom) / 2];
    const drawMark = (tipX: number, tipY: number, dx: number, dy: number) => {
      const [baseX, baseY] = [tipX - 5 * dx, tipY - 5 * dy];
      const [wideX, wideY] = [5 * dy, 5 * dx];
      // Clear of the box behind it.
      if (dx !== 0) pen.fillStyle(PAPER).fillCircle(tipX - 3 * dx, tipY, 7);
      pen.fillStyle(INK);
      pen.fillTriangle(tipX, tipY, baseX - wideX, baseY - wideY, baseX + wideX, baseY + wideY);
    };
    if (x < 0) drawMark(1, middleY, -1, 0);
    if (x + map.width > SCREEN_W) drawMark(SCREEN_W - 1, middleY, 1, 0);
    if (y < VIEW.top) drawMark(middleX, VIEW.top - 10, 0, -1);
    if (y + map.height > VIEW.bottom) drawMark(middleX, VIEW.bottom + BORDER - 1, 0, 1);
  }

  private describeSelected(): void {
    const { id } = this.selected;
    const { name, example } = SKILL_NODES.find((node) => node.id === id)!;
    const progress = skillTree.getProgress(id);
    const [left, top] = [BORDER + 4, WINDOW.y + BORDER + 1];
    const textX = left + BOX_W + 6;
    this.windowPen.clear();
    drawBox(this.windowPen, left, top, progress);

    const lines = [
      addLine(this, textX, top, name),
      addLine(this, SCREEN_W - left, top, PROGRESS_NAMES[progress]).setOrigin(1, 0),
    ];
    let details = `Example: ${example}`;
    if (progress === "ahead") {
      const missing = skillTree.listMissing(id);
      const names = SKILL_NODES.filter((node) => missing.includes(node.id)).map(
        (node) => node.name,
      );
      details += `\nWaits for: ${names.join(", ")}`;
    }
    const style = withWrap(SMALL, SCREEN_W - textX - left);
    const text = addText(this, textX, top + LINE_STEP - 4, details, style);
    const lineH = text.getTextMetrics().fontSize;
    lines.push(text.setLineSpacing(LINE_STEP - lineH));
    this.texts?.destroy();
    this.texts = this.add.container(0, 0, lines);
  }

  getDebugState(): Record<string, unknown> {
    const progress = this.map.boxes.map(({ id }) => [id, skillTree.getProgress(id)]);
    return { skills: { selected: this.selected.id, progress: Object.fromEntries(progress) } };
  }
}

function isPassed(progress: SkillProgress): boolean {
  return progress === "complete" || progress === "refreshing";
}

type Pen = Phaser.GameObjects.Graphics;

/** A frame inside the given rectangle. */
function drawFrame(
  pen: Pen,
  x: number,
  y: number,
  w: number,
  h: number,
  thick: number,
  color: number,
): void {
  pen.fillStyle(color);
  pen.fillRect(x, y, w, thick).fillRect(x, y + h - thick, w, thick);
  pen.fillRect(x, y, thick, h).fillRect(x + w - thick, y, thick, h);
}

/** Each kind has its own shape, not only its own colour. */
function drawBox(pen: Pen, x: number, y: number, progress: SkillProgress): void {
  const fill = { complete: GREEN, refreshing: PAPER, working_on: PAPER, ahead: PALE }[progress];
  pen.fillStyle(fill).fillRect(x, y, BOX_W, BOX_H);
  switch (progress) {
    case "complete":
      drawTick(pen, x, y, PAPER);
      return;
    case "refreshing":
      pen.fillStyle(GREEN);
      // A dashed border.
      for (let i = 0; i < BOX_W; i += 4) {
        pen.fillRect(x + i, y, 2, 1).fillRect(x + i + 2, y + BOX_H - 1, 2, 1);
      }
      for (let i = 0; i < BOX_H; i += 4) {
        pen.fillRect(x, y + i, 1, 2).fillRect(x + BOX_W - 1, y + i + 2, 1, 2);
      }
      drawTick(pen, x, y, GREEN);
      return;
    case "working_on":
      drawFrame(pen, x, y, BOX_W, BOX_H, 2, ORANGE);
      return;
    case "ahead":
      drawFrame(pen, x, y, BOX_W, BOX_H, 1, GREY);
      return;
  }
}

function drawTick(pen: Pen, x: number, y: number, color: number): void {
  pen.fillStyle(color);
  const [left, top] = [x + (BOX_W - 8) / 2, y + 4];
  for (const [row, pixels] of TICK.entries()) {
    for (const [column, pixel] of [...pixels].entries()) {
      if (pixel === "#") pen.fillRect(left + column, top + row, 1, 1);
    }
  }
}
