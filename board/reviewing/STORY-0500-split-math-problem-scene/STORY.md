# STORY-0500: Split MathProblemScene by widget

## Description

`MathProblemScene.ts` is 1,074 lines, past the 800 or so that code-ethos allows, and the stories after this one add to it. The grading rules are also written twice: in `SkillTree.gradeAnswer` and in `MathProblemScene.grade`. A new widget must change both.

## Standard

None directly. This is shared work that the skill stories need.

## What to build

1. Move each widget's drawing and input into its own module in `src/game/scenes/math/`: numeric input, dual input, radio, comparison, number line, dropdown. The scene keeps the frame, the question, the hint, the feedback line and the closing timer.
2. Give the widgets one small shared interface. Suggested: a function per widget that takes the scene, the widget data, the top `y` and a `submit(answer)` callback, and returns `{ typeAnswer(text), submit(), showResult(result) }`. The six copies of the submit, feedback and close code become one.
3. Add one pure `gradeProblem(problem, answer): GradeResult` in `problems.ts`. Use it in both places.

## Depends on

Nothing.

## Files likely touched

- `src/game/scenes/MathProblemScene.ts`
- `src/game/scenes/math/*.ts` (new)
- `src/game/data/problems.ts`
- `src/game/skilltree.ts`
- `src/__tests__/skilltree.test.ts`

## Out of scope

Any change in looks, wording or skills.

## Acceptance criteria

- [x] Every existing generator test passes. A one-off script in `qa/local/` samples 1,000 problems from each of the 14 skills, works out each answer from the question text, and checks that `gradeProblem` accepts it. (The 1.OA.B.4 dropdown sentence is false, so its intended answer was used. See the journal.)
- [x] The screen looks and behaves as before for all six widgets. Compare `qa/quiz-widget-spacing.ts` screenshots from before and after.
- [x] `qa/combat-recharge-math.ts` passes.
- [x] One function grades answers. A table test covers a right and a wrong answer for each widget type.
- [x] No module in `src/game/scenes/math/` or the scene is over 800 lines.
- [ ] Screenshots from the running game show every widget and problem variant that this story touches. The text fits and reads well. (Every widget is shown, but long questions still overlap the feedback and hint, as before. STORY-0504 fixes that.)
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
