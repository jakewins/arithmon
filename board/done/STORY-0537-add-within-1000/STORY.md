# STORY-0537: Plus and minus to 1000, without a new ten

## Description

Add 2.NBT.B.7 to the skill tree: a generator, a node in `nodes-2-nbt.ts`, and a test.

**Changed on 2026-12-30, before it was built.** One skill for all of 2.NBT.B.7 would hold 400 + 300 and 403 - 126 side by side. So the very first problem could be one of the hardest, and two right answers with whole hundreds would pass the skill. So there are two skills, and each has plus and minus: an easier one (STORY-0537) and a harder one (STORY-0538) that waits for it. Before, 0537 was plus and 0538 minus.

## Standard

> **2.NBT.B.7**: Add and subtract within 1000, using concrete models or drawings and strategies based on place value, properties of operations, and/or the relationship between addition and subtraction; relate the strategy to a written method. Understand that in adding or subtracting three-digit numbers, one adds or subtracts hundreds and hundreds, tens and tens, ones and ones; and sometimes it is necessary to compose or decompose tens or hundreds.

From the Learning Commons Knowledge Graph v1.18.0 (CC BY 4.0). See `board/math/SKILLTREE.md`.

## Numbers and problem types

**Numbers:** 1-999. The first number has three digits.

- Whole hundreds or tens.
- Three digits plus or minus one, two or three digits.
- Never a new ten or hundred, and never one to take apart.
- Half of the problems are minus.

## Example problems

| Problem | Answer |
| --- | --- |
| 400 + 300 = ? | 700 |
| 346 + 23 = ? | 369 |
| 560 - 40 = ? | 520 |
| 568 - 225 = ? | 343 |

## Hints

For one of the examples. Follow this order: a way to start, a step, then the worked answer. Use the problem's own numbers.

1. 225 is 200 + 20 + 5. First take away 2 hundreds: 568 - 200.
2. 568 - 200 = 368. Now take away 2 tens: 368 - 20.
3. 368 - 20 = 348. Now take away 5 ones: 348 - 5.
4. 348 - 5 = 343.

## Likely wrong answers

Numbers lined up wrong (346 + 23 = 576); plus for minus; one hundred, ten or one too many or too few.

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

- [x] 45-55% of the problems are minus, and 20-40% have only whole hundreds or tens.
- [x] No problem has a new ten or hundred, or one to take apart.
- [x] Hint steps are right for 10,000 random problems.
- [x] A test samples at least 1,000 problems. It works out the answer again from the question text alone, without the generator's own numbers, and checks the marked answer, the number range above, and that each radio or dropdown problem has exactly one right choice.
- [x] `npx tsx qa/math-variants.ts 2.NBT.B.7` passes. A person or agent has looked at a screenshot of every variant in the running game: the text fits, reads well for a 5-8 year old, and the hint and wrong-answer screens are clear. The journal lists the image names.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
