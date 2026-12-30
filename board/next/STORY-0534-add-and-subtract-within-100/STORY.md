# STORY-0534: Add and subtract within 100

## Description

Add 2.NBT.B.5 to the skill tree: a generator, a node in `nodes-2-nbt.ts`, and a test.

## Standard

> **2.NBT.B.5**: Fluently add and subtract within 100 using strategies based on place value, properties of operations, and/or the relationship between addition and subtraction.

From the Learning Commons Knowledge Graph v1.18.0 (CC BY 4.0). See `board/math/SKILLTREE.md`.

## Numbers and problem types

**Numbers:** All numbers 0-100; at least one number has two digits.

- Plus, with and without a new ten.
- Minus, with and without opening a ten.
- Missing number in a plus or minus fact.

## Example problems

| Problem | Answer |
| --- | --- |
| 47 + 36 = ? | 83 |
| 82 - 47 = ? | 35 |
| ? + 28 = 64 | 36 |
| 53 + 24 = ? | 77 |

## Hints

For one of the examples. Follow this order: a way to start, a step, then the worked answer. Use the problem's own numbers.

1. Add the tens. Then add the ones.
2. 40 + 30 = 70. 7 + 6 = 13.
3. 70 + 13 = 83.

## Likely wrong answers

A forgotten new ten (47 + 36 = 73); taking the smaller digit from the bigger (82 - 47 = 45); ten off.

## Prerequisites

- **2.NBT.B.5** in the game: 1.NBT.C.4, 1.NBT.C.5, 1.NBT.C.6, 2.OA.B.2. Source: 1.NBT.C.4, 1.NBT.C.5, 1.NBT.C.6, 2.OA.B.2.

## Widget

Numeric input, radio.

## Depends on

Stories 0500-0506, 0524, 0526. In the 2.NBT lane, do one story at a time, in number order.

## Files likely touched

- `src/game/data/skills/2-nbt-b5.ts`
- `src/__tests__/2-nbt-b5.test.ts`
- `src/game/data/skills/nodes-2-nbt.ts`

## Acceptance criteria

- [ ] 40-60% of problems make or open a ten.
- [ ] A hint never talks about opening a ten when none is needed. Hint steps are right for 10,000 random problems.
- [ ] A test samples at least 1,000 problems. It works out the answer again from the question text alone, without the generator's own numbers, and checks the marked answer, the number range above, and that each radio or dropdown problem has exactly one right choice.
- [ ] `npx tsx qa/math-variants.ts 2.NBT.B.5` passes. A person or agent has looked at a screenshot of every variant in the running game: the text fits, reads well for a 5-8 year old, and the hint and wrong-answer screens are clear. The journal lists the image names.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
