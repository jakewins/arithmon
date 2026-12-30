# STORY-0529: Count to 1000 and skip-count

## Description

Add 2.NBT.A.2 to the skill tree: a generator, a node in `nodes-2-nbt.ts`, and a test.

## Standard

> **2.NBT.A.2**: Count within 1000; skip-count by 5s, 10s, and 100s.

From the Learning Commons Knowledge Graph v1.18.0 (CC BY 4.0). See `board/math/SKILLTREE.md`.

## Numbers and problem types

**Numbers:** All numbers 0-1000.

- By ones, near a new ten or hundred.
- By 5s, from a multiple of 5.
- By 10s, from a multiple of 10.
- By 100s, from a multiple of 100.
- Next number or a missing one.

## Example problems

| Problem | Answer |
| --- | --- |
| 398, 399, ? | 400 |
| 135, 140, 145, ? | 150 |
| 670, 680, 690, ? | 700 |
| 300, 400, ?, 600 | 500 |

## Hints

For one of the examples. Follow this order: a way to start, a step, then the worked answer. Use the problem's own numbers.

1. How much bigger is each number?
2. These go up by 5.
3. 145 and 5 more is 150.

## Likely wrong answers

The wrong step size; a missed carry (690 then 600, or 6100).

## Prerequisites

- **2.NBT.A.2** in the game: 1.NBT.B.2. Source: none. The source has none. We put tens and ones first, which comes after counting to 120.

## Widget

Numeric input, radio.

## Depends on

Stories 0500-0506, 0523. In the 2.NBT lane, do one story at a time, in number order.

## Files likely touched

- `src/game/data/skills/2-nbt-a2.ts`
- `src/__tests__/2-nbt-a2.test.ts`
- `src/game/data/skills/nodes-2-nbt.ts`

## Acceptance criteria

- [x] Each step size makes up at least 15% of problems.
- [x] At least two numbers next to each other are always shown, so the step can be worked out.
- [x] 1000 can be an answer.
- [x] A test samples at least 1,000 problems. It works out the answer again from the question text alone, without the generator's own numbers, and checks the marked answer, the number range above, and that each radio or dropdown problem has exactly one right choice.
- [x] `npx tsx qa/math-variants.ts 2.NBT.A.2` passes. A person or agent has looked at a screenshot of every variant in the running game: the text fits, reads well for a 5-8 year old, and the hint and wrong-answer screens are clear. The journal lists the image names.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
