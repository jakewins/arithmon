# STORY-0523: Count to 120

## Description

Add 1.NBT.A.1 to the skill tree: a generator, a node in `nodes-1-nbt.ts`, and a test.

Writing a numeral for up to 120 drawn objects is left out: they do not fit on the screen.

## Standard

> **1.NBT.A.1**: Count to 120, starting at any number less than 120. In this range, read and write numerals and represent a number of objects with a written numeral.

From the Learning Commons Knowledge Graph v1.18.0 (CC BY 4.0). See `board/math/SKILLTREE.md`.

## Numbers and problem types

**Numbers:** All numbers 0-120.

- Next number, by ones.
- Missing number, by ones.
- Count back by ones.
- Count by tens up to 120, from any ten.

## Example problems

| Problem | Answer |
| --- | --- |
| 98, 99, ? | 100 |
| 109, 110, ?, 112 | 111 |
| 63, 62, 61, ? | 60 |
| 90, 100, 110, ? | 120 |

## Hints

For one of the examples. Follow this order: a way to start, a step, then the worked answer. Use the problem's own numbers.

1. Look at the last digit. What comes next?
2. After 109 the tens go up by one.
3. 109, 110, 111, 112. The answer is 111.

## Likely wrong answers

Wrong step over a hundred (109 then 200, or 1010); going back to the same ten; counting the wrong way.

## Prerequisites

- **1.NBT.A.1** in the game: K.NBT.A.1, which is ours. Source: K.CC.A.1, which the game leaves out: the user wants no new kindergarten skills.

## Widget

Numeric input, radio.

## Depends on

Stories 0500-0506. In the 1.NBT lane, do one story at a time, in number order.

## Files likely touched

- `src/game/data/skills/1-nbt-a1.ts`
- `src/__tests__/1-nbt-a1.test.ts`
- `src/game/data/skills/nodes-1-nbt.ts`

## Acceptance criteria

- [ ] At least 40% of problems use a number over 100, and no number is over 120.
- [ ] 1.NBT.B.2 now also needs 1.NBT.A.1.
- [ ] A test samples at least 1,000 problems. It works out the answer again from the question text alone, without the generator's own numbers, and checks the marked answer, the number range above, and that each radio or dropdown problem has exactly one right choice.
- [ ] `npx tsx qa/math-variants.ts 1.NBT.A.1` passes. A person or agent has looked at a screenshot of every variant in the running game: the text fits, reads well for a 5-8 year old, and the hint and wrong-answer screens are clear. The journal lists the image names.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
