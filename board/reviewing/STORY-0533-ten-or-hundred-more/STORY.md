# STORY-0533: 10 or 100 more or less

## Description

Add 2.NBT.B.8 to the skill tree: a generator, a node in `nodes-2-nbt.ts`, and a test.

## Standard

> **2.NBT.B.8**: Mentally add 10 or 100 to a given number 100–900, and mentally subtract 10 or 100 from a given number 100–900.

From the Learning Commons Knowledge Graph v1.18.0 (CC BY 4.0). See `board/math/SKILLTREE.md`.

## Numbers and problem types

**Numbers:** Given number 100-900; answer 0-1000.

- 10 more, 10 less, 100 more, 100 less, a quarter each.
- As words and as a bare problem.

## Example problems

| Problem | Answer |
| --- | --- |
| What is 100 more than 457? | 557 |
| What is 10 less than 305? | 295 |
| What is 392 + 10? | 402 |
| What is 640 - 100? | 540 |

## Hints

For one of the examples. Follow this order: a way to start, a step, then the worked answer. Use the problem's own numbers.

1. Which digit changes: the tens or the hundreds?
2. 305 is 30 tens and 5 ones. Take 1 ten away.
3. 29 tens and 5 ones is 295.

## Likely wrong answers

Changing the wrong digit (457 to 467); a missed step over a hundred (392 + 10 = 302); going the wrong way.

## Prerequisites

- **2.NBT.B.8** in the game: 2.NBT.A.1. Source: 2.NBT.A.1.

## Widget

Numeric input, radio.

## Depends on

Stories 0500-0506, 0530. In the 2.NBT lane, do one story at a time, in number order.

## Files likely touched

- `src/game/data/skills/2-nbt-b8.ts`
- `src/__tests__/2-nbt-b8.test.ts`
- `src/game/data/skills/nodes-2-nbt.ts`

## Acceptance criteria

- [x] At least 20% of the 10 more and 10 less problems cross a hundred.
- [x] The given number is always 100-900.
- [x] A test samples at least 1,000 problems. It works out the answer again from the question text alone, without the generator's own numbers, and checks the marked answer, the number range above, and that each radio or dropdown problem has exactly one right choice.
- [x] `npx tsx qa/math-variants.ts 2.NBT.B.8` passes. A person or agent has looked at a screenshot of every variant in the running game: the text fits, reads well for a 5-8 year old, and the hint and wrong-answer screens are clear. The journal lists the image names.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
