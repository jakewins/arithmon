# STORY-0509: Grade 1 hints and small wording faults

## Description

1.OA.C.6 says "Try making a ten first" even for sums of 10 or less, such as 2 + 3 (16% of its addition problems). 1.NBT.C.4 asks "Do you need to regroup?", a word young children do not know. The first hint of 1.NBT.B.2 is too long. (STORY-0503 already fixed "1 tens" and "1 ones".)

## Standard

> **1.OA.C.6**: Add and subtract within 20, demonstrating fluency for addition and subtraction within 10. Use strategies such as counting on; making ten (e.g., 8 + 6 = 8 + 2 + 4 = 10 + 4 = 14); decomposing a number leading to a ten (e.g., 13 - 4 = 13 - 3 - 1 = 10 - 1 = 9); using the relationship between addition and subtraction (e.g., knowing that 8 + 4 = 12, one knows 12 - 8 = 4); and creating equivalent but easier or known sums (e.g., adding 6 + 7 by creating the known equivalent 6 + 6 + 1 = 12 + 1 = 13).

> **1.NBT.B.2**: Understand that the two digits of a two-digit number represent amounts of tens and ones. Understand the following as special cases:
> - **a**: 10 can be thought of as a bundle of ten ones — called a "ten."
> - **b**: the numbers from 11 to 19 are composed of a ten and one, two, three, four, five, six, seven, eight, or nine ones.
> - **c**: the numbers 10, 20, 30, 40, 50, 60, 70, 80, 90 refer to one, two, three, four, five, six, seven, eight, or nine tens (and 0 ones).

> **1.NBT.C.4**: Add within 100, including adding a two-digit number and a one-digit number, and adding a two-digit number and a multiple of 10, using concrete models or drawings and strategies based on place value, properties of operations, and/or the relationship between addition and subtraction; relate the strategy to a written method and explain the reasoning used. Understand that in adding two-digit numbers, one adds tens and tens, ones and ones; and sometimes it is necessary to compose a ten.

From the Learning Commons Knowledge Graph v1.18.0 (CC BY 4.0). See `board/math/SKILLTREE.md`.

## Numbers and problem types

**Numbers:** No change: 1.OA.C.6 within 20; 1.NBT.B.2 10-99; 1.NBT.C.4 sums to 99.

- 1.OA.C.6: show the make-a-ten hint only when the sum is over 10 and both numbers are under 10, and show the steps. When taking away crosses 10, go through ten. Otherwise count on or back, or use the matching plus fact.
- 1.NBT.C.4: hint with the ones and tens in words.
- 1.NBT.B.2: shorter first hint: "The first digit is tens. The next is ones."

## Example problems

| Problem | Answer |
| --- | --- |
| What is 8 + 6? | 14 |
| What is 13 - 4? | 9 |
| What is 2 + 3? | 5 |
| What is 38 + 5? | 43 |
| What number has 1 ten and 6 ones? | 16 |

## Hints

For one of the examples. Follow this order: a way to start, a step, then the worked answer. Use the problem's own numbers.

1. 8 needs 2 more to make 10.
2. 8 + 2 = 10. You still have 4 of the 6 to add.
3. 10 + 4 = 14.

## Likely wrong answers

No change from STORY-0506.

## Prerequisites

- **1.OA.C.6** in the game: 1.OA.B.3, 1.OA.B.4, 1.OA.C.5, K.OA.A.4. Source: 1.OA.B.3, 1.OA.B.4, 1.OA.C.5, K.OA.A.2, K.OA.A.3, K.OA.A.4, K.OA.A.5. The source also lists K.OA.A.2, A.3 and A.5. K.OA.A.4 already implies them.
- **1.NBT.B.2** in the game: 1.NBT.A.1, K.NBT.A.1. Source: 1.NBT.A.1, K.NBT.A.1.
- **1.NBT.C.4** in the game: 1.NBT.B.2, 1.OA.C.6. Source: 1.NBT.B.2, 1.OA.C.6.

## Widget

As now.

## Depends on

Stories 0500-0506, 0507. In the 1.NBT lane, do one story at a time, in number order.

## Files likely touched

- `src/game/data/skills/1-oa-c6.ts`
- `src/game/data/skills/1-nbt-b2.ts`
- `src/game/data/skills/1-nbt-c4.ts`
- `src/__tests__/1-oa-c6.test.ts`
- `src/__tests__/1-nbt-b2.test.ts`
- `src/__tests__/1-nbt-c4.test.ts`

## Acceptance criteria

- [x] No 1.OA.C.6 number-line problem has the answer 0. The marker starts there, so Enter alone would be right (7% of them today). Pick the numbers again when the answer is 0.
- [x] The K.OA.A.4 hint counts on without the given number: "Start at 7. Count on: 8, 9, 10. How many is that?" (A child who counts "7, 8, 9, 10" gets 4.)
- [x] No line of a question or hint ends inside a sum ("18 -" / "12").
- [x] The make-a-ten hint appears only for sums over 10 with both numbers under 10, and every number in it is right (checked for all such pairs).
- [x] A test samples at least 1,000 problems from each generator. It works out the answer again from the question text alone, without the generator's own numbers, and checks the marked answer, the number range above, and that each radio or dropdown problem has exactly one right choice.
- [x] `npx tsx qa/math-variants.ts 1.OA.C.6 1.NBT.B.2 1.NBT.C.4` passes. A person or agent has looked at a screenshot of every variant in the running game: the text fits, reads well for a 5-8 year old, and the hint and wrong-answer screens are clear. The journal lists the image names.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
