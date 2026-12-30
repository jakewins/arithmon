# STORY-0518: Compare numbers to 10

## Description

Add K.CC.C.7 to the skill tree: a generator, a node in `nodes-k.ts`, and a test.

## Standard

> **K.CC.C.7**: Compare two numbers between 1 and 10 presented as written numerals.

From the Learning Commons Knowledge Graph v1.18.0 (CC BY 4.0). See `board/math/SKILLTREE.md`.

## Numbers and problem types

**Numbers:** Two numbers 1-10.

- Which number is greater?
- Which number is less?
- Choices are the two numbers and "Same". Do not use > and < here: the standards bring in the symbols at 1.NBT.B.3.

## Example problems

| Problem | Answer |
| --- | --- |
| Which is greater, 4 or 7? | 7 |
| Which is less, 10 or 9? | 9 |
| Which is greater, 6 or 6? | Same |

## Hints

For one of the examples. Follow this order: a way to start, a step, then the worked answer. Use the problem's own numbers.

1. Count up from 1. Which number do you say last?
2. The number you say last is greater.
3. 7 comes after 4. 7 is greater.

## Likely wrong answers

The other number; mixing up "greater" and "less".

## Prerequisites

- **K.CC.C.7** in the game: K.CC.C.6. Source: K.CC.C.6.

## Widget

Radio.

## Depends on

Stories 0500-0506, 0517. In the K lane, do one story at a time, in number order.

## Files likely touched

- `src/game/data/skills/k-cc-c7.ts`
- `src/__tests__/k-cc-c7.test.ts`
- `src/game/data/skills/nodes-k.ts`
- `src/game/data/skills/nodes-1-nbt.ts`

## Acceptance criteria

- [ ] 10 appears in at least 15% of problems (children may read it as 1 and 0).
- [ ] 1.NBT.B.3 now also needs K.CC.C.7.
- [ ] A test samples at least 1,000 problems. It works out the answer again from the question text alone, without the generator's own numbers, and checks the marked answer, the number range above, and that each radio or dropdown problem has exactly one right choice.
- [ ] `npx tsx qa/math-variants.ts K.CC.C.7` passes. A person or agent has looked at a screenshot of every variant in the running game: the text fits, reads well for a 5-8 year old, and the hint and wrong-answer screens are clear. The journal lists the image names.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
