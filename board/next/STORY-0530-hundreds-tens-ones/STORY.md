# STORY-0530: Hundreds, tens and ones

## Description

Add 2.NBT.A.1 to the skill tree: a generator, a node in `nodes-2-nbt.ts`, and a test.

Do not ask "How many tens are in 706?": 0 and 70 are both fair answers.

## Standard

> **2.NBT.A.1**: Understand that the three digits of a three-digit number represent amounts of hundreds, tens, and ones; e.g., 706 equals 7 hundreds, 0 tens, and 6 ones. Understand the following as special cases:
> - **a**: 100 can be thought of as a bundle of ten tens — called a "hundred."
> - **b**: the numbers 100, 200, 300, 400, 500, 600, 700, 800, 900 refer to one, two, three, four, five, six, seven, eight, or nine hundreds (and 0 tens and 0 ones).

From the Learning Commons Knowledge Graph v1.18.0 (CC BY 4.0). See `board/math/SKILLTREE.md`.

## Numbers and problem types

**Numbers:** 100-999; 10 tens = 1 hundred.

- Split a number into three boxes.
- Build a number from its parts.
- Hundreds only: 600 is ? hundreds.
- A bundle: how many tens make 100?

## Example problems

| Problem | Answer |
| --- | --- |
| How many hundreds, tens and ones in 706? | 7, 0, 6 |
| What number has 3 hundreds, 4 tens and 5 ones? | 345 |
| 600 is how many hundreds? | 6 |
| How many tens make 100? | 10 |

## Hints

For one of the examples. Follow this order: a way to start, a step, then the worked answer. Use the problem's own numbers.

1. The first digit is hundreds. Then tens. Then ones.
2. The 0 means there are no tens.
3. 706 is 7 hundreds, 0 tens and 6 ones.

## Likely wrong answers

Leaving out the 0 (76 or 7006 for 706); swapping two digits.

## Prerequisites

- **2.NBT.A.1** in the game: 1.NBT.B.2, 2.NBT.A.2. Source: 1.NBT.B.2, 2.NBT.A.2.

## Widget

Three boxes, numeric input, radio.

## Depends on

Stories 0500-0506, 0525, 0529. In the 2.NBT lane, do one story at a time, in number order.

## Files likely touched

- `src/game/data/skills/2-nbt-a1.ts`
- `src/__tests__/2-nbt-a1.test.ts`
- `src/game/data/skills/nodes-2-nbt.ts`

## Acceptance criteria

- [ ] At least 20% of numbers have a 0 in the tens or ones place.
- [ ] "1 hundred", "1 ten" and "1 one" are singular.
- [ ] The variant that asks how many tens make 100 is at most 5% of problems.
- [ ] A test samples at least 1,000 problems. It works out the answer again from the question text alone, without the generator's own numbers, and checks the marked answer, the number range above, and that each radio or dropdown problem has exactly one right choice.
- [ ] `npx tsx qa/math-variants.ts 2.NBT.A.1` passes. A person or agent has looked at a screenshot of every variant in the running game: the text fits, reads well for a 5-8 year old, and the hint and wrong-answer screens are clear. The journal lists the image names.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
