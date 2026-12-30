# STORY-0510: Minus in true-or-false, and unknowns on both sides

## Description

1.OA.D.7 covers "equations involving addition and subtraction", and one of its own examples is 7 = 8 - 1. Our generator has no minus sign at all. A few false equations also go over 20 (0.1%). 1.OA.D.8 gives 5 = ? - 3 as an example, but our unknown is always in an equation with one number alone on the right.

## Standard

> **1.OA.D.7**: Understand the meaning of the equal sign, and determine if equations involving addition and subtraction are true or false. For example, which of the following equations are true and which are false? 6 = 6, 7 = 8 - 1, 5 + 2 = 2 + 5, 4 + 1 = 5 + 2.

> **1.OA.D.8**: Determine the unknown whole number in an addition or subtraction equation relating three whole numbers. For example, determine the unknown number that makes the equation true in each of the equations 8 + ? = 11, 5 = □ - 3, 6 + 6 = □.

From the Learning Commons Knowledge Graph v1.18.0 (CC BY 4.0). See `board/math/SKILLTREE.md`.

## Numbers and problem types

**Numbers:** All numbers and both sides 0-20.

- 1.OA.D.7: same number (6 = 6), number = sum, number = difference, sum = sum, sum = difference, difference = sum. About half true. At least 40% contain a minus sign.
- False equations should use real mistakes: treating `=` as "the answer comes next" (4 + 1 = 5 + 2), one off, plus read as minus.
- 1.OA.D.8: add the forms with one number alone on the left, for all three unknown positions.

## Example problems

| Problem | Answer |
| --- | --- |
| Is this true or false? 7 = 8 - 1 | True |
| Is this true or false? 4 + 1 = 5 + 2 | False |
| Is this true or false? 9 - 3 = 4 + 2 | True |
| 5 = ? - 3 | 8 |
| 14 = 6 + ? | 8 |

## Hints

For one of the examples. Follow this order: a way to start, a step, then the worked answer. Use the problem's own numbers.

1. = means both sides are the same number.
2. Work out the left side. Then work out the right side.
3. 8 - 1 = 7. Both sides are 7, so it is true.

## Likely wrong answers

For the unknown: using the wrong sign (5 = ? - 3 gives 2) and one off.

## Prerequisites

- **1.OA.D.7** in the game: 1.OA.C.6. Source: none. The source has none. Our equations go to 20, so we keep 1.OA.C.6.
- **1.OA.D.8** in the game: 1.OA.D.7. Source: 1.OA.D.7.

## Widget

Radio, dropdown, numeric input (existing).

## Depends on

Stories 0500-0506. In the 1.OA lane, do one story at a time, in number order.

## Files likely touched

- `src/game/data/skills/1-oa-d7.ts`
- `src/game/data/skills/1-oa-d8.ts`
- `src/__tests__/1-oa-d7.test.ts`
- `src/__tests__/1-oa-d8.test.ts`

## Acceptance criteria

- [x] At least 40% of 1.OA.D.7 problems contain a minus sign, 45-55% are true, and neither side goes over 20 or under 0.
- [x] 1.OA.D.8 makes all 12 forms: plus or minus, three unknown positions, lone number on the left or right.
- [x] The last hint states both sides' values.
- [x] No 1.OA.D.7 hint says "Both sides equal the same value" or "give different values": too hard for a 6-year-old. Use short words, such as "Both sides are 7. It is true." and "5 is not 7. It is false."
- [x] A test samples at least 1,000 problems from each generator. It works out the answer again from the question text alone, without the generator's own numbers, and checks the marked answer, the number range above, and that each radio or dropdown problem has exactly one right choice.
- [x] `npx tsx qa/math-variants.ts 1.OA.D.7 1.OA.D.8` passes. A person or agent has looked at a screenshot of every variant in the running game: the text fits, reads well for a 5-8 year old, and the hint and wrong-answer screens are clear. The journal lists the image names.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
