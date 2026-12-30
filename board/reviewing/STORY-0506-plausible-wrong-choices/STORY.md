# STORY-0506: Wrong choices that match real mistakes

## Description

`makeRadioWidget` tries +1, -1 and +2 in that order and stops at three. Away from the ends of the range the choices are always four numbers in a row, and the right one is always the second smallest: 97% of the time within 0-99, 86% within 0-20 and 73% within 0-10 (20,000 samples each). A child can win without doing the math. The choices also miss real mistakes, such as 38 + 5 = 33 (forgot the new ten). In 1.NBT.B.2, numbers such as 99 give three choices instead of four.

## Standard

None directly. This is shared work that the skill stories need.

## What to build

1. Let callers pass likely wrong answers: `makeRadioWidget(answer, min, max, mistakes)`. Use the mistakes first, then fill with near numbers picked at random from both sides.
2. Drop any mistake that equals the answer, repeats, or is out of range. Always return four different choices when the range has four.
3. Pass mistakes from the current skills: added instead of subtracted (and the reverse), one off when counting, forgot the new ten, changed the ones digit instead of the tens digit, swapped digits.
4. Use the same helper for the 1.OA.B.4 dropdown.

## Example problems

Use these to check the change.

| Problem | Answer |
| --- | --- |
| What is 38 + 5? | 43 |
| What is 10 more than 34? | 44 |
| What is 9 - 4? | 5 |

Good choices: 43, 33, 42, 48 for the first; 44, 35, 24, 54 for the second; 5, 13, 4, 6 for the third.

## Depends on

Stories 0503.

## Files likely touched

- `src/game/data/radio-helpers.ts`
- `src/game/data/skills/*.ts` (callers of makeRadioWidget, 1-oa-b4.ts, 1-nbt-b2.ts)
- `src/__tests__/radio-helpers.test.ts` (new)

## Out of scope

Skills that do not use radio.

## Acceptance criteria

- [x] Over 10,000 samples each within 0-20 and 0-99, the right answer holds each size rank between 10% and 45% of the time.
- [x] Always one right choice, no repeats, all within range.
- [x] The existing skill tests pass.
- [x] For every skill this story touches, a test samples at least 1,000 problems, works out each answer again from the shown text, and checks the answer and the number range. The bulk test in `skill-generators.test.ts` passes for all nodes.
- [x] Screenshots from the running game show every widget and problem variant that this story touches. The text fits and reads well.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
