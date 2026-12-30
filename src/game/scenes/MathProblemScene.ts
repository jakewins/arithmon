import { Scene } from "phaser";
import { skillTree } from "../skilltree";
import {
  gradeProblem,
  type Answer,
  type GradeResult,
  type PerseusProblem,
  type ProblemWidget,
} from "../data/problems";
import { debugBridge, type DebugCommandHandler, type DebugStateProvider } from "../debug";
import { SCREEN_W, SCREEN_H } from "../screen";
import { BODY_LIGHT, withColor } from "../ui/textStyle";
import { createComparison } from "./math/comparison";
import { createDropdown } from "./math/dropdown";
import { createDualInput } from "./math/dual-input";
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
  type WidgetHost,
} from "./math/widget";

const C_ACCENT = "#4488cc";

// Clear space in px between the question text and the widget. With less, long questions
// touch the input boxes, labels or buttons.
const QUESTION_GAP = 10;

const WIDTH = SCREEN_W;
const HEIGHT = SCREEN_H;

/** Shows one problem, grades the answer, then goes back to the scene that opened it. */
export class MathProblemScene extends Scene implements DebugStateProvider, DebugCommandHandler {
  private problem!: PerseusProblem;
  private widget!: MathWidget;
  private feedbackText!: Phaser.GameObjects.Text;
  private hintText: Phaser.GameObjects.Text | null = null;
  private hintIndex = 0;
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
    this.hintIndex = 0;
    this.resolved = false;

    this.isInjected = this.injectedProblem !== null;
    this.problem = this.injectedProblem ?? skillTree.getNextProblem();
    this.injectedProblem = null;

    const widget = Object.values(this.problem.question.widgets)[0];

    // Extract display text from Perseus content: strip markdown bold and LaTeX $
    const displayQuestion = this.problem.question.content
      .replace(/\[\[☃.*?\]\]/g, "") // remove widget placeholders
      .replace(/\*\*/g, "") // strip bold markers
      .replace(/\$/g, "") // strip LaTeX delimiters
      .trim();

    this.cameras.main.setBackgroundColor("#1a1a2e");

    // --- Outer frame --- nearly fills the 256×144 viewport with a small bezel
    // so the dark backdrop still shows through at the edges.
    const panelY = 6;
    const panelH = HEIGHT - 12;

    // Panel background
    this.add
      .rectangle(WIDTH / 2, HEIGHT / 2, PANEL_W, panelH, 0x111111, 0.92)
      .setStrokeStyle(2, 0x4488cc);

    // Title
    this.add
      .text(WIDTH / 2, panelY + 6, "MATH CHALLENGE", {
        ...withColor(BODY_LIGHT, C_ACCENT),
        fontStyle: "bold",
      })
      .setOrigin(0.5);

    // Separator line
    this.add.rectangle(WIDTH / 2, panelY + 16, PANEL_W - 12, 1, 0x4488cc, 0.5);

    // Question text — always 8 px (PressStart2P's native grid). Long question
    // word-wraps; short questions just render at the same size centered.
    const questionObj = this.add
      .text(WIDTH / 2, panelY + 22, displayQuestion, {
        ...BODY_LIGHT,
        fontStyle: "bold",
        wordWrap: { width: PANEL_W - 12 },
        align: "center",
      })
      .setOrigin(0.5, 0);

    const host: WidgetHost = {
      scene: this,
      top: questionObj.y + questionObj.height + QUESTION_GAP,
      isResolved: () => this.resolved,
      submit: (answer, reported) => this.submit(answer, reported),
    };
    this.widget = createWidget(host, widget);
    this.addButtons();

    // For each key event, Phaser sends all events since the last frame again. Use each one once.
    const handledKeys = new WeakSet<KeyboardEvent>();
    this.input.keyboard!.on("keydown", (event: KeyboardEvent) => {
      if (handledKeys.has(event)) return;
      handledKeys.add(event);
      if (!this.resolved) this.widget.handleKey(event);
    });

    // Feedback text (correct/incorrect)
    this.feedbackText = this.add
      .text(WIDTH / 2, HEIGHT - panelY - 10, "", {
        ...BODY_LIGHT,
        fontStyle: "bold",
      })
      .setOrigin(0.5);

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

  getDebugState(): Record<string, unknown> {
    return {
      mathProblem: {
        problemId: this.problem.id,
        currentAnswer: this.widget.typedText?.() ?? "",
        resolved: this.resolved,
        hintIndex: this.hintIndex,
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

  /** Adds SUBMIT, HINT and the hint text, if the widget has a place for them. */
  private addButtons() {
    const { submitY, hintTextY } = this.widget;

    if (submitY !== undefined) {
      this.add
        .text(WIDTH / 2, submitY, "▶ SUBMIT", {
          ...withColor(BODY_LIGHT, C_INPUT),
          backgroundColor: "#333333",
          padding: { x: 5, y: 2 },
        })
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true })
        .on("pointerdown", () => this.widget.submit());

      this.add
        .text(WIDTH / 2, submitY + 14, "? HINT", {
          ...withColor(BODY_LIGHT, C_HINT),
          backgroundColor: "#222233",
          padding: { x: 4, y: 2 },
        })
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true })
        .on("pointerdown", () => this.showNextHint());
    }

    this.hintText = null;
    if (hintTextY !== undefined) {
      this.hintText = this.add
        .text(WIDTH / 2, hintTextY, "", {
          ...withColor(BODY_LIGHT, C_HINT),
          wordWrap: { width: PANEL_W - 20 },
          align: "center",
        })
        .setOrigin(0.5, 0);
    }
  }

  private submit(answer: Answer, reported?: string): GradeResult | null {
    if (this.resolved) return null;
    this.resolved = true;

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
      const expected = [result.expected].flat().join(", ");
      this.feedbackText.setText(`INCORRECT — answer was ${expected}`).setColor(C_WRONG);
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

  private showNextHint() {
    if (this.resolved) return;
    if (this.hintIndex >= this.problem.hints.length) return;

    const hint = this.problem.hints[this.hintIndex];
    // Strip markdown formatting for display
    const displayHint = hint.content.replace(/\*\*/g, "").replace(/\$/g, "").trim();

    this.hintText?.setText(displayHint);
    this.hintIndex++;
  }
}

function createWidget(host: WidgetHost, widget: ProblemWidget): MathWidget {
  switch (widget.type) {
    case "numeric-input":
      return createNumericInput(host);
    case "dual-input":
      return createDualInput(host, widget.options);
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
