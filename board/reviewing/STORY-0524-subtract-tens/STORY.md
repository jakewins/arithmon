# STORY-0524: Take away tens

## Description

Add 1.NBT.C.6 to the skill tree: a generator, a node in `nodes-1-nbt.ts`, and a test.

## Standard

> **1.NBT.C.6**: Subtract multiples of 10 in the range 10-90 from multiples of 10 in the range 10-90 (positive or zero differences), using concrete models or drawings and strategies based on place value, properties of operations, and/or the relationship between addition and subtraction; relate the strategy to a written method and explain the reasoning used.

From the Learning Commons Knowledge Graph v1.18.0 (CC BY 4.0). See `board/math/SKILLTREE.md`.

## Numbers and problem types

**Numbers:** Both numbers are multiples of 10 from 10 to 90; answer 0 to 80.

- Bare problem.
- In tens: 7 tens - 3 tens.
- Unknown number taken away.

## Example problems

| Problem | Answer |
| --- | --- |
| What is 70 - 30? | 40 |
| 7 tens - 3 tens = ? tens | 4 |
| 50 - 50 = ? | 0 |
| 80 - ? = 20 | 60 |

## Hints

For one of the examples. Follow this order: a way to start, a step, then the worked answer. Use the problem's own numbers.

1. 70 is 7 tens. 30 is 3 tens.
2. 7 - 3 = 4, so 4 tens are left.
3. 4 tens is 40.

## Likely wrong answers

Answering in tens without the zero (4 for 40); adding; one ten off.

## Prerequisites

- **1.NBT.C.6** in the game: 1.NBT.B.2. Source: 1.NBT.B.2.

## Widget

Numeric input, radio.

## Depends on

Stories 0500-0506. In the 1.NBT lane, do one story at a time, in number order.

## Files likely touched

- `src/game/data/skills/1-nbt-c6.ts`
- `src/__tests__/1-nbt-c6.test.ts`
- `src/game/data/skills/nodes-1-nbt.ts`

## Acceptance criteria

- [x] Both numbers and the answer are multiples of 10 (or a count of tens in the tens form).
- [x] Answers of 0 appear, in at most 10% of problems.
- [x] A test samples at least 1,000 problems. It works out the answer again from the question text alone, without the generator's own numbers, and checks the marked answer, the number range above, and that each radio or dropdown problem has exactly one right choice.
- [x] `npx tsx qa/math-variants.ts 1.NBT.C.6` passes. A person or agent has looked at a screenshot of every variant in the running game: the text fits, reads well for a 5-8 year old, and the hint and wrong-answer screens are clear. The journal lists the image names.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
