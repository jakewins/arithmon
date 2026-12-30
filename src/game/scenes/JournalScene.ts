import { Scene } from "phaser";
import { playSound } from "../audio";
import type { DebugStateProvider } from "../debug";
import {
  countKnown,
  knownMonsters,
  PAGE_COUNT,
  pageNumbers,
  pageRows,
  type PageRow,
} from "../model/tuxepedia";
import { session } from "../session";
import { onMenuKey, type MenuKey } from "../ui/keys";
import { addArrow, addLine, preloadPopupArt } from "../ui/popup";
import { announceScreen, openAbove } from "../ui/screens";
import { addText, BODY, MINIMAL, withColor } from "../ui/textStyle";
import type { MonsterInfoSceneData } from "./MonsterInfoScene";

// The tuxepedia: ranges of 20 numbers, and a page for each. As upstream/tuxemon/states/journal_choice.py and
// journal_state.py. baseline/ui/journal has the places. MonsterInfoScene is the page of one monster.

const SIDE = 0xd0d0d8;
const EDGE = 0x90a8b0;
const GRAY = "#888888";
const CAUGHT_LINE = 0x006994;

/** Both lists have two columns of ten. */
const ROWS = 10;
const ROW_H = 12;
const RANGES = { xs: [54, 166], y: 11 };
const PAGE = { xs: [16, 138], y: 17 };

export class JournalScene extends Scene implements DebugStateProvider {
  /** The page that is open, or null in the ranges. */
  private page: number | null = null;
  /** The range that was opened. Turning pages does not change it, as upstream. */
  private openedRange = -1;
  /** Index of a range, or of a row on the page. -1 if nothing there is known. */
  private selected = -1;
  private knownPages: number[] = [];
  private rows: PageRow[] = [];
  private content?: Phaser.GameObjects.Container;
  private stopKeys = () => {};

  constructor() {
    super("JournalScene");
  }

  preload() {
    preloadPopupArt(this);
  }

  create() {
    announceScreen(this);
    this.content = undefined;
    this.knownPages = Array.from({ length: PAGE_COUNT }, (_, page) => page).filter((page) =>
      pageRows(session.monsterRegistry, page).some(({ monster }) => monster),
    );
    this.showRanges(this.knownPages[0] ?? -1);
    this.listen();
  }

  private listen(): void {
    this.stopKeys = onMenuKey(this, (key) => {
      if (this.page === null) this.pressInRanges(key);
      else this.pressOnPage(key, this.page);
    });
  }

  // --- The ranges ---

  private showRanges(selected: number): void {
    this.page = null;
    this.selected = selected;
    this.drawRanges();
  }

  private pressInRanges(key: MenuKey): void {
    const known = this.knownPages;
    if (key === "back") {
      this.stopKeys();
      this.scene.stop();
      this.scene.resume("PauseMenuScene");
    } else if (known.length === 0) {
      return;
    } else if (key === "confirm") {
      this.openedRange = this.selected;
      this.showPage(this.selected, "first");
    } else if (key === "up" || key === "down") {
      const at = known.indexOf(this.selected);
      this.selected = known[(at + (key === "up" ? known.length - 1 : 1)) % known.length];
      if (known.length > 1) playSound("sound_menu_select");
      this.drawRanges();
    } else {
      this.selected = nearestInOtherColumn(this.selected, known);
      this.drawRanges();
    }
  }

  private drawRanges(): void {
    const content = this.clear();
    const paper = this.add.graphics();
    paper.fillStyle(SIDE).fillRect(0, 0, 256, 144);
    paper.fillStyle(0xffffff).fillRect(41, 3, 212, 141);
    paper.lineStyle(1, EDGE).strokeRect(40.5, 2.5, 213, 145);
    content.add(paper);

    const { seen, caught, all } = countKnown(session.monsterRegistry);
    const totals = { Featured: caught, Stubs: seen, Missing: all - seen - caught };
    for (const [i, [label, count]] of Object.entries(totals).entries()) {
      content.add(addText(this, 4, 92 + i * 16, `${label}\n  ${count}`, MINIMAL));
    }
    for (let page = 0; page < PAGE_COUNT; page++) {
      const { first, last } = pageNumbers(page);
      const { x, y } = place(RANGES, page);
      const style = this.knownPages.includes(page) ? BODY : withColor(BODY, GRAY);
      content.add(addText(this, x, y, `ID ${first}-${last}`, style));
    }
    if (this.selected >= 0) this.addCursor(RANGES);
  }

  // --- A page of 20 ---

  private showPage(page: number, cursor: "first" | "last"): void {
    this.page = page;
    this.rows = pageRows(session.monsterRegistry, page);
    const known = this.knownRows();
    this.selected = (cursor === "first" ? known[0] : known[known.length - 1]) ?? -1;
    this.drawPage();
  }

  private knownRows(): number[] {
    return this.rows.flatMap(({ monster }, i) => (monster ? [i] : []));
  }

  private pressOnPage(key: MenuKey, page: number): void {
    const turn = (step: number, cursor: "first" | "last") =>
      this.showPage((page + step + PAGE_COUNT) % PAGE_COUNT, cursor);
    switch (key) {
      case "back":
        return this.showRanges(this.openedRange);
      case "left":
        return turn(-1, "first");
      case "right":
        return turn(1, "first");
      case "confirm":
        return this.openMonster();
      case "up":
      case "down": {
        const known = this.knownRows();
        const next = known.indexOf(this.selected) + (key === "up" ? -1 : 1);
        if (known.length === 0 || next < 0 || next >= known.length) {
          return key === "up" ? turn(-1, "last") : turn(1, "first");
        }
        this.selected = known[next];
        playSound("sound_menu_select");
        this.drawPage();
      }
    }
  }

  private openMonster(): void {
    const slug = this.rows[this.selected]?.monster?.slug;
    if (!slug) return;
    this.stopKeys();
    const known = knownMonsters(session.monsterRegistry);
    openAbove(this, "MonsterInfoScene", { slug, known } satisfies MonsterInfoSceneData, () =>
      this.listen(),
    );
  }

  private drawPage(): void {
    const content = this.clear();
    const paper = this.add.graphics();
    paper.fillStyle(SIDE).fillRect(0, 0, 256, 144);
    paper.fillStyle(0xffffff).fillRect(4, 3, 249, 141);
    paper.lineStyle(1, EDGE).strokeRect(3.5, 2.5, 250, 145);
    content.add(paper);
    for (const [i, { number, monster, isCaught }] of this.rows.entries()) {
      const { x, y } = place(PAGE, i);
      // The small font, because long names do not fit beside each other in the large one.
      const line = addLine(this, x, y, `${number}. ${monster?.name ?? "-----"}`);
      if (!monster) line.setColor(GRAY);
      content.add(line);
      if (!isCaught) continue;
      const ball = this.add.graphics();
      const ballX = x + Math.ceil(line.width) + 5;
      ball.fillStyle(0x1a1a1a).fillCircle(ballX, y + 2.5, 3.5);
      ball.fillStyle(0xffffff).fillCircle(ballX, y + 2.5, 2.5);
      ball.fillStyle(0xd03030).fillRect(ballX - 2, y + 0.5, 4, 2);
      const width = Math.ceil(line.width) + 9;
      content.add([ball, this.add.rectangle(x, y + 8, width, 1, CAUGHT_LINE).setOrigin(0)]);
    }
    if (this.selected >= 0) this.addCursor(PAGE);
  }

  // --- Both ---

  private clear(): Phaser.GameObjects.Container {
    this.content?.destroy();
    this.content = this.add.container(0, 0);
    return this.content;
  }

  private addCursor(list: typeof RANGES): void {
    const { x, y } = place(list, this.selected);
    this.content!.add(addArrow(this, x - 4, y + 3));
  }

  getDebugState(): Record<string, unknown> {
    const monster = this.page === null ? undefined : this.rows[this.selected]?.monster?.slug;
    return { journal: { page: this.page, selected: this.selected, monster } };
  }
}

function place(list: typeof RANGES, index: number): { x: number; y: number } {
  return {
    x: list.xs[Math.floor(index / ROWS)],
    y: list.y + (index % ROWS) * ROW_H,
  };
}

function nearestInOtherColumn(selected: number, known: number[]): number {
  const isLeft = selected < ROWS;
  const wanted = selected + (isLeft ? ROWS : -ROWS);
  const others = known.filter((page) => page < ROWS !== isLeft);
  const distance = (page: number) => Math.abs(page - wanted);
  return others.sort((a, b) => distance(a) - distance(b))[0] ?? selected;
}
