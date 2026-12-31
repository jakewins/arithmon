# STORY-0540: Jumps on the number line

## Description

Add 2.MD.B.6 to the skill tree: a generator, a node in `nodes-2-md.ts`, and a test.

## Standard

> **2.MD.B.6**: Represent whole numbers as lengths from 0 on a number line diagram with equally spaced points corresponding to the numbers 0, 1, 2, …, and represent whole-number sums and differences within 100 on a number line diagram.

From the Learning Commons Knowledge Graph v1.18.0 (CC BY 4.0). See `board/math/SKILLTREE.md`.

## What to build

**Changed on 2026-12-30:** where he has to show a sum, the jump goes from the first number to his marker and grows as he moves it, so `showsJump` in the widget data is enough. A drawn jump is a `number-line` figure.

1. Add an optional `jump: { from: number; to: number }` to the number-line widget data, drawn above the line. For "how long is it", show the line and take the answer in a number box. If that needs a figure instead of a widget, add a `number-line` figure to the union from STORY-0513.

## Numbers and problem types

**Numbers:** Lines start at 0 and end at 20, 50 or 100. All answers 0-100.

- Place a number: how far is it from 0?
- Show a sum or a difference.
- Read a drawn jump: where does it land, or how long is it?

## Example problems

| Problem | Answer |
| --- | --- |
| Show 40 + 25 on the number line. | 65 |
| Show 75 - 30 on the number line. | 45 |
| A jump starts at 20 and lands at 55. How long is it? | 35 |
| Place 12 on the number line. | 12 |

## Hints

For one of the examples. Follow this order: a way to start, a step, then the worked answer. Use the problem's own numbers.

1. Start at 40. Jump to the right.
2. Jump 20. Then jump 5 more.
3. 40 + 25 = 65.

## Likely wrong answers

Jumping the wrong way; for a jump's length, giving the landing number.

## Prerequisites

- **2.MD.B.6** in the game: 2.NBT.B.5. Source: none. The source has none. The sums go to 100, so we put 2.NBT.B.5 first.

## Widget

Number line, numeric input.

## Depends on

Stories 0500-0506, 0507, 0513, 0534. In the 2.MD lane, do one story at a time, in number order.

## Files likely touched

- `src/game/data/skills/2-md-b6.ts`
- `src/__tests__/2-md-b6.test.ts`
- `src/game/data/skills/nodes-2-md.ts`
- `src/game/scenes/math/number-line.ts`
- `src/game/data/problems.ts`

## Acceptance criteria

- [x] Stops: 1 apart on 0-20, 5 apart on 0-50 and 0-100, so they are at least 8 px apart. Every answer is on a stop.
- [x] A drawn jump is an arc or arrow from its start to its end, and it does not cover the labels.
- [x] A test samples at least 1,000 problems. It works out the answer again from the question text alone, without the generator's own numbers, and checks the marked answer, the number range above, and that each radio or dropdown problem has exactly one right choice.
- [x] `npx tsx qa/math-variants.ts 2.MD.B.6` passes. A person or agent has looked at a screenshot of every variant in the running game: the text fits, reads well for a 5-8 year old, and the hint and wrong-answer screens are clear. The journal lists the image names.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
