import { Scene } from "phaser";
import { skillTree } from "../skilltree";
import {
  gradeProblem,
  keepSumsTogether,
  toDisplayText,
  type Answer,
  type GradeResult,
  type PerseusProblem,
  type ProblemWidget,
} from "../data/problems";
import { debugBridge, type DebugCommandHandler, type DebugStateProvider } from "../debug";
import { SCREEN_W, SCREEN_H } from "../screen";
import { onKeyPress } from "../ui/keys";
import { BODY_LIGHT, withColor } from "../ui/textStyle";
import { createComparison } from "./math/comparison";
import { createDropdown } from "./math/dropdown";
import { drawFigure, type ProblemLayout } from "./math/figure";
import { createMultiInput } from "./math/multi-input";
import { createNumberLine } from "./math/number-line";
import { createNumericInput } from "./math/numeric-input";
import { createRadio } from "./math/radio";
import {
  C_HINT,
  C_INPUT,
  C_RIGHT,
  C_WRONG,
  type MathWidget,
  PANEL_W,
  WIDGET_LEFT,
  type WidgetHost,
} from "./math/widget";

const C_ACCENT = "#4488cc";
const C_PANEL = 0x111111;

// Clear space in px between the question text and the widget. With less, long questions
// touch the input boxes, labels or buttons.
const QUESTION_GAP = 8;

const WIDTH = SCREEN_W;
const HEIGHT = SCREEN_H;
const PANEL_Y = 6;
/** Wraps text at 28 characters. */
const TEXT_W = PANEL_W - 12;
const LINE_CHARS = 28;
/** Above an open dropdown list. */
const HINT_DEPTH = 20;

/**
 * A double tap on RECHARGE, or on an open hint, must not answer the problem, and one on HINT must not skip
 * a hint. The taps of a child are up to 0.3 s apart, and nobody reads a problem or a hint in that time.
 * Each ignored tap starts the time again.
 */
const DOUBLE_TAP_MS = 300;
/** Digits and arrows count at once. */
const DOUBLE_TAP_KEYS = ["Enter", " ", "z", "h"];

/** Shows one problem, grades the answer, then goes back to the scene that opened it. */
export class MathProblemScene extends Scene implements DebugStateProvider, DebugCommandHandler {
  private problem!: PerseusProblem;
  private widget!: MathWidget;
  private feedbackText!: Phaser.GameObjects.Text;
  private hintText!: Phaser.GameObjects.Text;
  private hintPanel: (Phaser.GameObjects.Rectangle | Phaser.GameObjects.Text)[] = [];
  /** Index of the hint on screen. */
  private openHint: number | null = null;
  private nextHint = 0;
  /** The key that opened or closed a hint last. */
  private hintKey: string | null = null;
  /** The first time that is too late for a double tap, by the clock of the key events. */
  private doubleTapEnd = 0;
  private resolved = false;
  private returnScene = "OverworldScene";
  private injectedProblem: PerseusProblem | null = null;
  private isInjected = false;

  constructor() {
    super("MathProblemScene");
  }

  init(data?: { returnScene?: string; problem?: PerseusProblem }) {
    this.returnScene = data?.returnScene ?? "OverworldScene";
    this.injectedProblem = data?.problem ?? null;
  }

  create() {
    this.resolved = false;

    this.isInjected = this.injectedProblem !== null;
    this.problem = this.injectedProblem ?? skillTree.getNextProblem();
    this.injectedProblem = null;

    const widget = Object.values(this.problem.question.widgets)[0];

    this.cameras.main.setBackgroundColor("#1a1a2e");

    // --- Outer frame --- nearly fills the 256×144 viewport with a small bezel
    // so the dark backdrop still shows through at the edges.
    const panelH = HEIGHT - 2 * PANEL_Y;

    // Panel background
    this.add
      .rectangle(WIDTH / 2, HEIGHT / 2, PANEL_W, panelH, C_PANEL, 0.92)
      .setStrokeStyle(2, 0x4488cc);

    // Title
    this.add
      .text(WIDTH / 2, PANEL_Y + 6, "MATH CHALLENGE", {
        ...withColor(BODY_LIGHT, C_ACCENT),
        fontStyle: "bold",
      })
      .setOrigin(0.5);

    // Separator line
    this.add.rectangle(WIDTH / 2, PANEL_Y + 16, PANEL_W - 12, 1, 0x4488cc, 0.5);

    // Question text — always 8 px (PressStart2P's native grid). Long question
    // word-wraps; short questions just render at the same size centered.
    const question = toDisplayText(this.problem.question.content);
    const questionObj = this.add
      .text(WIDTH / 2, PANEL_Y + 22, keepSumsTogether(question), {
        ...BODY_LIGHT,
        fontStyle: "bold",
        wordWrap: { width: TEXT_W },
        align: "center",
      })
      .setOrigin(0.5, 0);

    const { figure } = this.problem.question;
    const questionBottom = questionObj.y + questionObj.height;
    // An open hint covers all below this, but not the picture.
    // Rows of a picture and rows of buttons are too high together.
    const isBeside = figure?.type === "array" && widget.type === "radio";
    const layout: ProblemLayout = figure
      ? drawFigure(this, figure, questionBottom, isBeside)
      : {
          bottom: questionBottom,
          widgetTop: questionBottom + QUESTION_GAP,
          widgetLeft: WIDGET_LEFT,
        };
    const host: WidgetHost = {
      scene: this,
      top: layout.widgetTop,
      left: layout.widgetLeft,
      isResolved: () => this.resolved,
      submit: (answer, reported) => this.submit(answer, reported),
    };
    this.widget = createWidget(host, widget);
    this.addSubmitButton();
    this.addHints(layout);

    const onKey = (event: KeyboardEvent) => {
      // The browser would move the focus out of the game.
      if (event.key === "Tab") event.preventDefault();
      this.handleKey(event);
    };
    onKeyPress(this, onKey, DOUBLE_TAP_MS);
    this.filterTaps();
    this.waitForDoubleTap();

    // Feedback text (correct/incorrect). A second line goes above the first.
    this.feedbackText = this.add
      .text(WIDTH / 2, HEIGHT - PANEL_Y - 4, "", {
        ...BODY_LIGHT,
        fontStyle: "bold",
        wordWrap: { width: TEXT_W },
        align: "center",
      })
      .setOrigin(0.5, 1);

    debugBridge.setScene(this);
    debugBridge.emit("scene_started", { scene: "MathProblemScene" });
    debugBridge.emit("math_problem_shown", {
      skill: this.problem.id,
      type: widget.type,
    });

    this.events.once("shutdown", () => {
      debugBridge.emit("scene_stopped", { scene: "MathProblemScene" });
    });
  }

  /**
   * Stops taps with a finger or the mouse before Phaser gets them. It asks when the tap happened, not
   * when it arrives: in slow frames that is much later.
   */
  private filterTaps() {
    const filter = (event: Event) => {
      if (event.timeStamp >= this.doubleTapEnd) return;
      event.stopImmediatePropagation();
      event.preventDefault(); // Otherwise a touch comes again as a click.
      this.ignoreTap(event.timeStamp);
    };
    const options = { capture: true, passive: false };
    for (const type of ["touchstart", "mousedown"]) {
      window.addEventListener(type, filter, options);
      this.events.once("shutdown", () => window.removeEventListener(type, filter, options));
    }
  }

  private ignoreTap(time: number) {
    this.doubleTapEnd = Math.max(this.doubleTapEnd, time + DOUBLE_TAP_MS);
  }

  /** Counts from the next picture, because the player cannot see the change before. */
  private waitForDoubleTap() {
    this.doubleTapEnd = Infinity;
    this.game.events.once("postrender", () => {
      this.doubleTapEnd = performance.now() + DOUBLE_TAP_MS;
    });
  }

  getDebugState(): Record<string, unknown> {
    return {
      mathProblem: {
        problemId: this.problem.id,
        currentAnswer: this.widget.typedText?.() ?? "",
        resolved: this.resolved,
        openHint: this.openHint,
        takesTaps: performance.now() >= this.doubleTapEnd,
        totalHints: this.problem.hints.length,
        returnScene: this.returnScene,
      },
    };
  }

  // --- DebugCommandHandler ---

  debugTypeAnswer(text: string): void {
    if (!this.resolved) this.widget.typeAnswer(text);
  }

  debugSubmitAnswer(): void {
    if (!this.resolved) this.widget.submit();
  }

  private addSubmitButton() {
    const { submitY } = this.widget;
    if (submitY === undefined) return;
    this.add
      .text(WIDTH / 2, submitY, "▶ SUBMIT", {
        ...withColor(BODY_LIGHT, C_INPUT),
        backgroundColor: "#333333",
        padding: { x: 5, y: 2 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true })
      .on("pointerdown", () => this.widget.submit());
  }

  /** Adds the HINT button and the hidden panel, which hides the widget when open. */
  private addHints({ bottom, widgetTop, widgetLeft }: ProblemLayout) {
    const top = bottom + 3;
    const { hints } = this.problem;
    this.openHint = null;
    this.nextHint = 0;
    this.hintKey = null;

    // Takes a click anywhere on the screen, so nothing below the panel gets it.
    const clickArea = this.add
      .rectangle(WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT, 0x000000, 0)
      .setInteractive()
      .on("pointerdown", () => {
        this.closeHint();
        this.waitForDoubleTap();
      });
    // Hides buttons beside a picture, which start above the panel.
    const cover = this.add
      .rectangle(
        widgetLeft,
        widgetTop,
        WIDTH - WIDGET_LEFT - widgetLeft,
        Math.max(top - widgetTop, 0),
        C_PANEL,
      )
      .setOrigin(0);
    const height = HEIGHT - PANEL_Y - top;
    const background = this.add
      .rectangle(WIDTH / 2, top + height / 2, PANEL_W, height, 0x222244)
      .setStrokeStyle(2, 0x88aacc);
    const keys = this.add
      .text(
        WIDTH / 2,
        HEIGHT - PANEL_Y - 4,
        hints.length > 1 ? "H: Next  ENTER: Close" : "ENTER: Close",
        withColor(BODY_LIGHT, C_HINT),
      )
      .setOrigin(0.5, 1);
    this.hintText = this.add
      .text(WIDTH / 2, (top + keys.getBounds().top) / 2, "", {
        ...BODY_LIGHT,
        wordWrap: { width: TEXT_W },
        align: "center",
        lineSpacing: 2,
      })
      .setOrigin(0.5);
    this.hintPanel = [clickArea, cover, background, keys, this.hintText];
    this.hintPanel.forEach((object) => object.setDepth(HINT_DEPTH).setVisible(false));

    if (hints.length === 0) return;
    this.add
      .text(WIDTH / 2 + PANEL_W / 2 - 4, PANEL_Y + 6, "? HINT", {
        ...withColor(BODY_LIGHT, C_HINT),
        backgroundColor: "#222233",
        padding: { x: 2, y: 1 },
      })
      .setOrigin(1, 0.5)
      .setDepth(HINT_DEPTH)
      .setInteractive({ useHandCursor: true })
      .on("pointerdown", () => this.showNextHint());
  }

  /** After the last hint comes the first one again. */
  private showNextHint() {
    const { hints } = this.problem;
    if (this.resolved || hints.length === 0) return;
    this.openHint = this.nextHint;
    this.nextHint = (this.nextHint + 1) % hints.length;
    this.hintText.setText(keepSumsTogether(toDisplayText(hints[this.openHint].content)));
    this.hintPanel.forEach((object) => object.setVisible(true));
    this.waitForDoubleTap();
  }

  private closeHint() {
    this.openHint = null;
    this.hintPanel.forEach((object) => object.setVisible(false));
  }

  private handleKey(event: KeyboardEvent) {
    if (this.resolved) return;
    const key = event.key === "H" ? "h" : event.key;
    // The key that closed a hint must not go on to submit the answer, held or in a double tap. The one
    // that opened it must not go on to the next.
    const isDoubleTap = DOUBLE_TAP_KEYS.includes(key) && event.timeStamp < this.doubleTapEnd;
    if ((event.repeat || isDoubleTap) && key === this.hintKey) {
      if (!event.repeat) this.ignoreTap(event.timeStamp);
      return;
    }
    if (key === "h") {
      if (event.repeat) return;
      this.hintKey = key;
      return this.showNextHint();
    }
    this.hintKey = null;
    if (this.openHint !== null) {
      this.closeHint();
      this.hintKey = key;
      // A digit is the start of an answer. Other keys only close the hint.
      if (!/^[0-9]$/.test(event.key)) return this.waitForDoubleTap();
    }
    this.widget.handleKey(event);
  }

  private submit(answer: Answer, reported?: string): GradeResult | null {
    if (this.resolved) return null;
    this.resolved = true;
    this.closeHint();

    const result = this.grade(answer);
    debugBridge.emit("math_problem_answered", {
      correct: result.correct,
      answer: reported ?? answer,
    });

    // The scene that opened this one reads the result from here.
    this.data.set("correct", result.correct);

    if (result.correct) {
      this.feedbackText.setText("CORRECT!").setColor(C_RIGHT);
    } else {
      const expected = toDisplayText([result.expected].flat().join(", "));
      const answerText = `It is ${expected}.`;
      const feedback = `Not quite. ${answerText}`;
      this.feedbackText
        .setText(feedback.length <= LINE_CHARS ? feedback : answerText)
        .setColor(C_WRONG);
    }

    this.time.delayedCall(2000, () => {
      this.scene.stop("MathProblemScene");
      this.scene.resume(this.returnScene);
    });
    return result;
  }

  /** Problems from the debug bridge must not change the player's skill progress. */
  private grade(answer: Answer): GradeResult {
    return this.isInjected
      ? gradeProblem(this.problem, answer)
      : skillTree.gradeAnswer(this.problem.id, answer);
  }
}

function createWidget(host: WidgetHost, widget: ProblemWidget): MathWidget {
  switch (widget.type) {
    case "numeric-input":
      return createNumericInput(host);
    case "multi-input":
      return createMultiInput(host, widget.options);
    case "radio":
      return createRadio(host, widget.options);
    case "comparison":
      return createComparison(host, widget.options);
    case "number-line":
      return createNumberLine(host, widget.options);
    case "dropdown":
      return createDropdown(host, widget.options);
  }
}
