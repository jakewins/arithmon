# STORY-0538: Subtract within 1000

## Description

Extend the 2.NBT.B.7 generator.

## Standard

> **2.NBT.B.7**: Add and subtract within 1000, using concrete models or drawings and strategies based on place value, properties of operations, and/or the relationship between addition and subtraction; relate the strategy to a written method. Understand that in adding or subtracting three-digit numbers, one adds or subtracts hundreds and hundreds, tens and tens, ones and ones; and sometimes it is necessary to compose or decompose tens or hundreds.

From the Learning Commons Knowledge Graph v1.18.0 (CC BY 4.0). See `board/math/SKILLTREE.md`.

## Numbers and problem types

**Numbers:** First number 100-1000; answer 0 or more.

- Whole hundreds or tens.
- Three digits minus one, two or three digits.
- No opening; open a ten; open a hundred; across a 0.
- Half of the node's problems are minus.

## Example problems

| Problem | Answer |
| --- | --- |
| 800 - 300 = ? | 500 |
| 571 - 225 = ? | 346 |
| 602 - 45 = ? | 557 |
| 340 - 118 = ? | 222 |

## Hints

For one of the examples. Follow this order: a way to start, a step, then the worked answer. Use the problem's own numbers.

1. Can you take 5 ones from 1 one? Open a ten.
2. 571 is 5 hundreds, 6 tens and 11 ones.
3. 571 - 225 = 346.

## Likely wrong answers

Taking the smaller digit from the bigger (571 - 225 = 354); not lowering the ten that was opened (356).

## Prerequisites

- **2.NBT.B.7** in the game: 2.NBT.A.1, 2.NBT.B.5. Source: 2.NBT.A.1. 2.NBT.A.1 is the source link. 2.NBT.B.5 is ours: within 100 before within 1000.

## Widget

Numeric input, radio.

## Depends on

Stories 0500-0506, 0537. In the 2.NBT lane, do one story at a time, in number order.

## Files likely touched

- `src/game/data/skills/2-nbt-b7.ts`
- `src/__tests__/2-nbt-b7.test.ts`

## Acceptance criteria

- [ ] Each opening kind makes up at least 10% of minus problems.
- [ ] 45-55% of all 2.NBT.B.7 problems are minus.
- [ ] Hint steps are right for 10,000 random problems, including numbers with a 0 in the tens place.
- [ ] A test samples at least 1,000 problems. It works out the answer again from the question text alone, without the generator's own numbers, and checks the marked answer, the number range above, and that each radio or dropdown problem has exactly one right choice.
- [ ] `npx tsx qa/math-variants.ts 2.NBT.B.7` passes. A person or agent has looked at a screenshot of every variant in the running game: the text fits, reads well for a 5-8 year old, and the hint and wrong-answer screens are clear. The journal lists the image names.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
