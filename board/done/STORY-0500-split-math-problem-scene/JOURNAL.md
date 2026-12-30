# STORY-0500 Journal

## 2026-12-30: Implemented

### Structure

- `src/game/scenes/math/`: one module for each widget, plus `widget.ts` with the shared types, colors and button styles. The largest is `dropdown.ts`, 105 lines. `MathProblemScene.ts` went from 1,074 to 266 lines.
- A widget is a function that takes a `WidgetHost` (scene, top `y`, `isResolved`, `submit`) and returns `handleKey`, `typeAnswer` and `submit`. It can also give positions for the buttons and hint text.
- `submit` returns the grade, or null if the problem is already answered. The widget colors itself from that, so there is no `showResult`.
- The scene draws SUBMIT, HINT, the hint text and the feedback, and has one key listener, one submit path and one closing timer.
- `gradeProblem` in `problems.ts` is the only grading code. `SkillTree.gradeAnswer` and the scene both use it.

### Evidence

Scripts are in `qa/local/` and images in `qa/screenshots/0500/` of the `trees/math` worktree. Both are ignored by git.

- **Before and after:** `0500-capture.sh` plays 23 fixed problems through `showProblem`: keys, clicks, drag, debug bridge, right and wrong answers, hints, open dropdown, input after the answer. At each step it saves a screenshot, the debug state, the events and the visible objects. Two runs on the old code were the same. `0500-compare.ts before after`: 131 images and 23 logs, 0 differ.
- The first comparison showed one log difference: `data.correct` was still set from an earlier problem, because the "before" dropdown cases had run in their own browser. Run the same way, the logs match.
- `qa/quiz-widget-spacing.ts` before and after: 12 images, 0 pixels differ.
- **Answers:** `0500-answers.ts` works out the answer from the question text for 1,000 problems from each of 14 skills. `gradeProblem` accepts 14,000 of 14,000. The 221 dropdown problems from 1.OA.B.4 state a false equation ("12 - 10 is the same as 10 + ___"), so for those the script uses the intended answer, a - b (STORY-0503).
- **`qa/combat-recharge-math.ts`:** it failed 3 of 3 runs on the old code. It waited for `scene_started`, which had often fired already. It now waits until the scene runs. The changed script passes 3 of 3 on the old code and 3 of 3 on the new code.
- `src/__tests__/problems.test.ts`: table test, right and wrong answers for all six widgets.
- `npm run format:check && npm run lint && npx tsc --noEmit && npm test`: pass, 504 tests.

### One known difference

From reading the code, not from a run: a radio index with no choice, sent through the debug bridge, still throws a TypeError. Before, the problem then counted as answered and never closed. Now it can still be answered. Players cannot do this.

### Faults seen and left alone

Already planned:

- With a four-line question, the feedback covers HINT, SUBMIT or the last choice, and the hint runs off the screen (STORY-0504, 0505).
- "INCORRECT — answer was greater" is as wide as the panel (STORY-0504).
- HINT does nothing visible on a number line, but still counts in `hintIndex` (STORY-0504).
- Radio choices show raw `$` (STORY-0503).

Not in a story that I read (0501 to 0507 and 0514):

- Radio and comparison: a debug answer does not move the highlight, so the old highlight stays next to the result.
- Dual input: a click on a box still moves the focus after the answer.
- `scene.data.correct` is not cleared between problems. CombatScene reads it on shutdown, so a scene that closes without an answer would give the last result.
- Some text uses `add.text` and some `addText`, so only some of it renders at the screen's resolution.
- `npx tsc --noEmit -p qa` reports type errors in other QA scripts, for example `bedroom-intro-test.ts`.

## 2026-12-30: Reviewed, PASS

Compared with `main` at f8de054, both games running. There is no upstream baseline, so there is no `QA.md`. Scripts: `qa/local/review-*.ts` in `trees/math`.

- **Grading:** both old graders, the new `SkillTree` and `gradeProblem` give the same result and skill progress in 107,792 checks (14 skills, plus empty, malformed and wrong-type answers).
- **Random input:** the same keys, clicks and debug input sent to both games for 124 problems, all six widgets. State, visible objects, events, listeners and pixels matched at all 1,131 checks. The script does find a planted color change.
- **Combat:** 30 recharges in one battle, all six widgets, right and wrong. Keys and mouse did both for each widget; the debug bridge did one. Dark Power and skill progress were correct, with one answer event each, after repeated submits too. The two games matched.
- **After closing:** no key or pointer listeners and no timers stay. The count does not grow from problem to problem.
- **`qa/combat-recharge-math.ts`:** not weaker. The old script failed 3 of 3 on `main`; the new one passes on both. It fails if Dark Power is always granted, never granted, the problem does not open, or combat does not resume.
- **Text criterion left open:** the 12 `quiz-widget-spacing` images are identical on both, so the overlaps are as before (STORY-0504, 0505).

Review edits, no change in behavior: `reported` is now only a string, and the `MathWidget` comment no longer says that all input stops (clicks do not).

Not run: the debug-bridge radio index with no choice, which is the known difference above.

Old fault, also on `main`: if two keys arrive in one frame, Phaser can handle the first twice, so "29" can become "229". The script did this by typing with no delay. A slow device could possibly do it too. No story covers it yet.
