# STORY-0520: Count on and count back

## Description

Add 1.OA.C.5 to the skill tree: a generator, a node in `nodes-1-oa.ts`, and a test.

## Standard

> **1.OA.C.5**: Relate counting to addition and subtraction (e.g., by counting on 2 to add 2).

From the Learning Commons Knowledge Graph v1.18.0 (CC BY 4.0). See `board/math/SKILLTREE.md`.

## Numbers and problem types

**Numbers:** All numbers 0-20; steps of 1, 2 or 3.

- Count on from a number.
- Count back from a number.
- The matching fact, on the 0-20 number line.

## Example problems

| Problem | Answer |
| --- | --- |
| Start at 8. Count on 3. Where are you? | 11 |
| Start at 12. Count back 2. Where are you? | 10 |
| Count on to find 9 + 2. | 11 |

## Hints

For one of the examples. Follow this order: a way to start, a step, then the worked answer. Use the problem's own numbers.

1. Do not count the 8. Say 9 first.
2. Say 3 numbers: 9, 10, ...
3. 9, 10, 11. The answer is 11.

## Likely wrong answers

Counting the start number as the first step (8 count on 3 gives 10); counting the wrong way.

## Prerequisites

- **1.OA.C.5** in the game: K.OA.A.2, which is ours. Source: K.CC.B.4.c, which the game leaves out: the user wants no new kindergarten skills.

## Widget

Numeric input, radio, number line 0-20.

## Depends on

Stories 0500-0506, 0507. In the 1.OA lane, do one story at a time, in number order.

## Files likely touched

- `src/game/data/skills/1-oa-c5.ts`
- `src/__tests__/1-oa-c5.test.ts`
- `src/game/data/skills/nodes-1-oa.ts`

## Acceptance criteria

- [x] Steps are only 1, 2 or 3.
- [x] 1.OA.C.6 now also needs 1.OA.C.5.
- [x] A test samples at least 1,000 problems. It works out the answer again from the question text alone, without the generator's own numbers, and checks the marked answer, the number range above, and that each radio or dropdown problem has exactly one right choice.
- [x] `npx tsx qa/math-variants.ts 1.OA.C.5` passes. A person or agent has looked at a screenshot of every variant in the running game: the text fits, reads well for a 5-8 year old, and the hint and wrong-answer screens are clear. The journal lists the image names.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
