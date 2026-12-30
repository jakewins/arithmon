# STORY-0538: Plus and minus to 1000, with new tens and hundreds

## Description

Add a second skill for 2.NBT.B.7, "New tens and hundreds": `2.NBT.B.7-new-tens`, a generator, a node in `nodes-2-nbt.ts`, and a test.

**Changed on 2026-12-30, before it was built.** One skill for all of 2.NBT.B.7 would hold 400 + 300 and 403 - 126 side by side. So the very first problem could be one of the hardest, and two right answers with whole hundreds would pass the skill. So there are two skills, and each has plus and minus: an easier one (STORY-0537) and a harder one (STORY-0538) that waits for it. Before, 0537 was plus and 0538 minus.

## Standard

> **2.NBT.B.7**: Add and subtract within 1000, using concrete models or drawings and strategies based on place value, properties of operations, and/or the relationship between addition and subtraction; relate the strategy to a written method. Understand that in adding or subtracting three-digit numbers, one adds or subtracts hundreds and hundreds, tens and tens, ones and ones; and sometimes it is necessary to compose or decompose tens or hundreds.

From the Learning Commons Knowledge Graph v1.18.0 (CC BY 4.0). See `board/math/SKILLTREE.md`.

## Numbers and problem types

**Numbers:** 1-999. The first number has three digits.

- Three digits plus or minus one, two or three digits.
- Plus: a new ten, or a new hundred.
- Minus: a ten to take apart, or a hundred.
- Rare, about 10% together: two of them, or a 0 in the middle such as 403 - 126.
- Half of the problems are minus.

## Example problems

| Problem | Answer |
| --- | --- |
| 346 + 225 = ? | 571 |
| 372 + 250 = ? | 622 |
| 571 - 225 = ? | 346 |
| 425 - 183 = ? | 242 |
| 403 - 126 = ? | 277 |

## Hints

For one of the examples. Follow this order: a way to start, a step, then the worked answer. Use the problem's own numbers.

1. 126 is 100 + 20 + 6. First take away 1 hundred: 403 - 100.
2. 403 - 100 = 303. Now take away 2 tens: 303 - 20.
3. There are no tens. Take 1 hundred apart: it is 10 tens.
4. 2 hundreds are left. Take 2 tens away. Then 8 tens are left.
5. 303 - 20 = 283. Now take away 6 ones: first 3 to get to 280, then 3 more.
6. 283 - 3 = 280. 280 - 3 = 277.

A hundred is taken apart in the words of STORY-0533, so that he meets one way of doing it.

## Likely wrong answers

A forgotten new ten or hundred (346 + 225 = 561); numbers lined up wrong (158 + 67 = 828); taking the smaller digit from the bigger (571 - 225 = 354); not lowering the ten that was opened (356).

## Prerequisites

- **2.NBT.B.7-new-tens** in the game: 2.NBT.B.7, the easier part.

## Widget

Numeric input, radio.

## Depends on

Stories 0500-0506, 0537. In the 2.NBT lane, do one story at a time, in number order.

## Files likely touched

- `src/game/data/skills/2-nbt-b7-new-tens.ts`
- `src/__tests__/2-nbt-b7-new-tens.test.ts`
- `src/game/data/skills/nodes-2-nbt.ts`

## Acceptance criteria

- [x] 45-55% of the problems are minus.
- [x] A new ten, a new hundred, a ten to take apart and a hundred to take apart are each 18-27%. The hardest kinds are 7-13% together. The story asked for more of them before, but the coordinator wants them rare for a child in first grade.
- [x] Hint steps are right for 10,000 random problems, including numbers with a 0 in the tens place.
- [x] A test samples at least 1,000 problems. It works out the answer again from the question text alone, without the generator's own numbers, and checks the marked answer, the number range above, and that each radio or dropdown problem has exactly one right choice.
- [x] `npx tsx qa/math-variants.ts 2.NBT.B.7-new-tens` passes. A person or agent has looked at a screenshot of every variant in the running game: the text fits, reads well for a 5-8 year old, and the hint and wrong-answer screens are clear. The journal lists the image names.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
