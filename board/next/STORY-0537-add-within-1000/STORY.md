# STORY-0537: Add within 1000

## Description

Add 2.NBT.B.7 to the skill tree: a generator, a node in `nodes-2-nbt.ts`, and a test.

STORY-0538 adds subtraction to the same node.

## Standard

> **2.NBT.B.7**: Add and subtract within 1000, using concrete models or drawings and strategies based on place value, properties of operations, and/or the relationship between addition and subtraction; relate the strategy to a written method. Understand that in adding or subtracting three-digit numbers, one adds or subtracts hundreds and hundreds, tens and tens, ones and ones; and sometimes it is necessary to compose or decompose tens or hundreds.

From the Learning Commons Knowledge Graph v1.18.0 (CC BY 4.0). See `board/math/SKILLTREE.md`.

## Numbers and problem types

**Numbers:** All numbers and sums at most 1000; at least one number has three digits.

- Whole hundreds or tens.
- Three digits plus one or two digits.
- Three digits plus three digits.
- No new ten or hundred; a new ten; a new hundred; both.

## Example problems

| Problem | Answer |
| --- | --- |
| 400 + 300 = ? | 700 |
| 158 + 67 = ? | 225 |
| 346 + 225 = ? | 571 |
| 275 + 325 = ? | 600 |

## Hints

For one of the examples. Follow this order: a way to start, a step, then the worked answer. Use the problem's own numbers.

1. Add hundreds, then tens, then ones.
2. 300 + 200 = 500. 40 + 20 = 60. 6 + 5 = 11.
3. 500 + 60 + 11 = 571.

## Likely wrong answers

A forgotten new ten or hundred (561); numbers lined up wrong (158 + 67 = 828).

## Prerequisites

- **2.NBT.B.7** in the game: 2.NBT.A.1, 2.NBT.B.5. Source: 2.NBT.A.1. 2.NBT.A.1 is the source link. 2.NBT.B.5 is ours: within 100 before within 1000.

## Widget

Numeric input, radio.

## Depends on

Stories 0500-0506, 0530, 0534. In the 2.NBT lane, do one story at a time, in number order.

## Files likely touched

- `src/game/data/skills/2-nbt-b7.ts`
- `src/__tests__/2-nbt-b7.test.ts`
- `src/game/data/skills/nodes-2-nbt.ts`

## Acceptance criteria

- [ ] Each of the four carry kinds makes up at least 15% of the problems that are not whole hundreds or tens.
- [ ] Hint steps are right for 10,000 random problems.
- [ ] A test samples at least 1,000 problems. It works out the answer again from the question text alone, without the generator's own numbers, and checks the marked answer, the number range above, and that each radio or dropdown problem has exactly one right choice.
- [ ] `npx tsx qa/math-variants.ts 2.NBT.B.7` passes. A person or agent has looked at a screenshot of every variant in the running game: the text fits, reads well for a 5-8 year old, and the hint and wrong-answer screens are clear. The journal lists the image names.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
