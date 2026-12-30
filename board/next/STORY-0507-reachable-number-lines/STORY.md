# STORY-0507: Number lines that can be answered

## Description

**Some problems cannot be answered.** 1.NBT.C.4 and 1.NBT.C.5 draw a line from 0 to 100 that only stops on tens, then ask for numbers like 48 + 50 = 98. About 90% of these number-line problems have no right position: 8.8% of all 1.NBT.C.4 problems and 18.1% of all 1.NBT.C.5 problems. The child is marked wrong and the skill drops to box 0. In 1.NBT.B.3 the line has 101 stops about 2 px apart, so 67 takes 67 key presses. The labels 90 and 100 also run together, and 100 crosses the panel edge.

## Standard

> **1.NBT.C.4**: Add within 100, including adding a two-digit number and a one-digit number, and adding a two-digit number and a multiple of 10, using concrete models or drawings and strategies based on place value, properties of operations, and/or the relationship between addition and subtraction; relate the strategy to a written method and explain the reasoning used. Understand that in adding two-digit numbers, one adds tens and tens, ones and ones; and sometimes it is necessary to compose a ten.

> **1.NBT.C.5**: Given a two-digit number, mentally find 10 more or 10 less than the number, without having to count; explain the reasoning used.

> **1.NBT.B.3**: Compare two two-digit numbers based on meanings of the tens and ones digits, recording the results of comparisons with the symbols >, =, and <.

From the Learning Commons Knowledge Graph v1.18.0 (CC BY 4.0). See `board/math/SKILLTREE.md`.

## What to build

1. 1.NBT.C.5 and 1.NBT.B.3: use a 20-wide window with a stop at every number, starting at a ten. For C.5 the window must hold both the start number and the answer, for example 20 to 40 for "10 more than 29". Label every 5.
2. 1.NBT.C.4: use multiples of ten for both numbers on the 0-100 line, for example 30 + 40.
3. Start the marker at the left end. For C.5, start it at the given number.
4. Widget: Up and Down move by one label step. Skip a label that would touch its neighbour, and keep end labels inside the panel.
5. 1.NBT.B.3 hint for multiples of ten: it now says "30 is between 30 and 30" (9% of number-line problems). Say "30 is 3 tens."

## Numbers and problem types

**Numbers:** 1.NBT.C.5: start 10-99, answer 10-99. 1.NBT.C.4 on the line: multiples of 10, sum at most 90. 1.NBT.B.3: place a number 10-99.

- 10 more or 10 less, on a 20-wide line.
- A sum of tens, on the 0-100 line.
- Place a number, on a 20-wide line.

## Example problems

Use these to check the change.

| Problem | Answer |
| --- | --- |
| Start at 29. Find 10 more. | 39 |
| Show 30 + 40 on the number line. | 70 |
| Place 67 on the number line. | 67 |

## Hints

For one of the examples. Follow this order: a way to start, a step, then the worked answer. Use the problem's own numbers.

1. Find 29 on the line.
2. 10 more is one big step of ten: 29, 39.
3. 29 + 10 = 39.

## Likely wrong answers

One stop off; jumping the wrong way; for a sum, stopping at the second number.

## Prerequisites

- **1.NBT.C.4** in the game: 1.NBT.B.2, 1.OA.C.6. Source: 1.NBT.B.2, 1.OA.C.6.
- **1.NBT.C.5** in the game: 1.NBT.B.2. Source: 1.NBT.B.2.
- **1.NBT.B.3** in the game: 1.NBT.B.2, K.CC.C.7. Source: 1.NBT.B.2, K.CC.C.7.

## Widget

Number line (changed).

## Depends on

Stories 0504, 0506.

## Files likely touched

- `src/game/scenes/math/number-line.ts`
- `src/game/data/skills/1-nbt-c4.ts`
- `src/game/data/skills/1-nbt-c5.ts`
- `src/game/data/skills/1-nbt-b3.ts`
- `src/__tests__/1-nbt-c4.test.ts`
- `src/__tests__/1-nbt-c5.test.ts`
- `src/__tests__/1-nbt-b3.test.ts`

## Out of scope

New number-line skills (2.MD.B.6 is STORY-0540).

## Acceptance criteria

- [ ] A test samples 1,000 problems per registered skill and checks that every number-line answer is within the range and on a stop, and that stops are at least 8 px apart.
- [ ] Every value can be reached with the keyboard in 12 presses or fewer.
- [ ] No labels overlap at 0-20, 20-40, 80-100 and 0-100 (screenshots).
- [ ] For every skill this story touches, a test samples at least 1,000 problems, works out each answer again from the shown text, and checks the answer and the number range. The bulk test in `skill-generators.test.ts` passes for all nodes.
- [ ] Screenshots from the running game show every widget and problem variant that this story touches. The text fits and reads well.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
