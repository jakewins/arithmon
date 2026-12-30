# STORY-0531: Numbers in words and parts

## Description

Add 2.NBT.A.3 to the skill tree: a generator, a node in `nodes-2-nbt.ts`, and a test.

## Standard

> **2.NBT.A.3**: Read and write numbers to 1000 using base-ten numerals, number names, and expanded form.

From the Learning Commons Knowledge Graph v1.18.0 (CC BY 4.0). See `board/math/SKILLTREE.md`.

## Numbers and problem types

**Numbers:** 100-1000, with some numbers under 100.

- Add the parts: 300 + 40 + 5.
- Find a missing part.
- Words to digits, typed.
- Words to digits, by choice.

## Example problems

| Problem | Answer |
| --- | --- |
| 300 + 40 + 5 = ? | 345 |
| 582 = 500 + ? + 2 | 80 |
| Write seven hundred six with digits. | 706 |
| Which is four hundred twelve? | 412 |

## Hints

For one of the examples. Follow this order: a way to start, a step, then the worked answer. Use the problem's own numbers.

1. Seven hundred is 700.
2. There are no tens, so write 0 for the tens.
3. 700 + 6 = 706.

## Likely wrong answers

Writing what is heard (7006); leaving out the 0 (76); swapping digits (760).

## Prerequisites

- **2.NBT.A.3** in the game: 2.NBT.A.1. Source: 2.NBT.A.1.

## Widget

Numeric input, radio.

## Depends on

Stories 0500-0506, 0530. In the 2.NBT lane, do one story at a time, in number order.

## Files likely touched

- `src/game/data/skills/2-nbt-a3.ts`
- `src/__tests__/2-nbt-a3.test.ts`
- `src/game/data/skills/nodes-2-nbt.ts`

## Acceptance criteria

- [ ] Words go in the question, never on a choice button: "three hundred seventy-three" is 27 letters and a button holds about 24.
- [ ] Words follow US school use: no "and", a hyphen in "seventy-three".
- [ ] A test checks the words for all numbers 1-1000 against a separate parser.
- [ ] A test samples at least 1,000 problems. It works out the answer again from the question text alone, without the generator's own numbers, and checks the marked answer, the number range above, and that each radio or dropdown problem has exactly one right choice.
- [ ] `npx tsx qa/math-variants.ts 2.NBT.A.3` passes. A person or agent has looked at a screenshot of every variant in the running game: the text fits, reads well for a 5-8 year old, and the hint and wrong-answer screens are clear. The journal lists the image names.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
