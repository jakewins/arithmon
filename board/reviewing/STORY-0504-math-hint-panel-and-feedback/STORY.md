# STORY-0504: A hint panel and feedback that fit

## Description

Hints are drawn under the buttons, where there is often no room. Two-line questions with a three-line hint run off the bottom of the 256x144 screen (measured bottoms: 154, 147, 146 and 145). This happens in 1.NBT.B.2, 1.OA.A.1, 1.OA.D.8 and K.NBT.A.1. On number lines the HINT button does nothing: the scene writes to a hidden text. Radio and comparison problems have no hint at all. The feedback line "INCORRECT — answer was ..." is wider than the screen for long answers (measured x from -32 to 288), and it covers the last choice under a four-line question.

## Standard

None directly. This is shared work that the skill stories need.

## What to build

1. Show hints in a panel below the question, 28 characters a line. It may cover the answers, but never the question. Any key or a click closes it, and the panel names a key that does. Each press of hint shows the next one; after the last, start again.
2. Put one small `? HINT` button in the title row for every widget, and let the `H` key open it. This frees the space under SUBMIT.
3. Say "CORRECT!" or "Not quite. It is 45." If that is wider than the panel, say "It is 45." and wrap it if needed. Every widget always says the right answer in words, also where it marks the right choice green.
4. Keep the feedback line clear of the widget. The question and widget must end at or above y = 120.

## Depends on

Stories 0503.

## Files likely touched

- `src/game/scenes/MathProblemScene.ts`
- `src/game/scenes/math/*.ts`
- `src/game/debug.ts`
- `qa/math-variants.ts`

## Out of scope

Showing how to work out the answer after a miss.

## Acceptance criteria

- [x] `qa/math-variants.ts` reports no text outside the panel and no overlap with a hint open, for all 14 skills, except four-line radio questions (STORY-0505).
- [x] The hint and the feedback never overlap. `qa/math-variants.ts` takes a picture of each problem after one hint and a wrong answer, and checks it. Today they overlap in 23 of the 33 variant and widget pairs that show hints.
- [x] An open hint never covers the question, and every miss shows the right answer in words. `qa/math-variants.ts` checks both.
- [x] Tab never does the browser's own action while a problem is open.
- [x] Every widget type can open every hint by mouse and by `H`.
- [x] Typing an answer still works after the hint panel closes, and the digits typed before it opened are kept.
- [x] `qa/combat-recharge-math.ts` passes.
- [x] For every skill this story touches, a test samples at least 1,000 problems, works out each answer again from the shown text, and checks the answer and the number range. The bulk test in `skill-generators.test.ts` passes for all nodes.
- [x] Screenshots from the running game show every widget and problem variant that this story touches. The text fits and reads well.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
