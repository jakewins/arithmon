# STORY-0539: Add up to four numbers

## Description

Add 2.NBT.B.6 to the skill tree: a generator, a node in `nodes-2-nbt.ts`, and a test.

## Standard

> **2.NBT.B.6**: Add up to four two-digit numbers using strategies based on place value and properties of operations.

From the Learning Commons Knowledge Graph v1.18.0 (CC BY 4.0). See `board/math/SKILLTREE.md`.

## Numbers and problem types

**Numbers:** Three or four numbers from 11 on. The total is at most 99, except in about 5% of the problems, where it is at most 190.

- Three numbers: about 80%.
- Four numbers: about 20%. Two new tens or more: about 5%.
- At least half have two ones digits that make ten.

**Changed on 2026-12-30, before it was built.** The story had a total of up to 396. The player is in first grade, so the coordinator asked for small numbers, often with two that make a round ten, and few problems with several new tens.

## Example problems

| Problem | Answer |
| --- | --- |
| 25 + 43 + 15 = ? | 83 |
| 25 + 43 + 15 + 37 = ? | 120 |
| 30 + 21 + 14 = ? | 65 |

## Hints

For one of the examples. Follow this order: a way to start, a step, then the worked answer. Use the problem's own numbers.

1. You can add in any order. Look for ones that make 10.
2. 25 + 15 = 40. 43 + 37 = 80.
3. 40 + 80 = 120.

## Likely wrong answers

One number left out; one new ten too few (110).

## Prerequisites

- **2.NBT.B.6** in the game: 2.NBT.A.1, 2.NBT.B.7. Source: 2.NBT.A.1, 2.NBT.B.7.

## Widget

Numeric input, radio.

## Depends on

Stories 0500-0506, 0538. In the 2.NBT lane, do one story at a time, in number order.

## Files likely touched

- `src/game/data/skills/2-nbt-b6.ts`
- `src/__tests__/2-nbt-b6.test.ts`
- `src/game/data/skills/nodes-2-nbt.ts`

## Acceptance criteria

- [x] The question fits on 2 lines.
- [x] All three-number and four-number hints use a right order and right partial sums (10,000 samples).
- [x] A test samples at least 1,000 problems. It works out the answer again from the question text alone, without the generator's own numbers, and checks the marked answer, the number range above, and that each radio or dropdown problem has exactly one right choice.
- [x] `npx tsx qa/math-variants.ts 2.NBT.B.6` passes. A person or agent has looked at a screenshot of every variant in the running game: the text fits, reads well for a 5-8 year old, and the hint and wrong-answer screens are clear. The journal lists the image names.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
