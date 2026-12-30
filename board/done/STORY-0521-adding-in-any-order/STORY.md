# STORY-0521: Add in any order

## Description

Add 1.OA.B.3 to the skill tree: a generator, a node in `nodes-1-oa.ts`, and a test.

"Turn round" does not work for minus. Do not show it with a minus sign.

## Standard

> **1.OA.B.3**: Apply properties of operations as strategies to add and subtract.
>
> In the standards PDF, not in the graph: Examples: If 8 + 3 = 11 is known, then 3 + 8 = 11 is also known. (Commutative property of addition.) To add 2 + 6 + 4, the second two numbers can be added to make a ten, so 2 + 6 + 4 = 2 + 10 = 12. (Associative property of addition.) Footnote: Students need not use formal terms for these properties.

From the Learning Commons Knowledge Graph v1.18.0 (CC BY 4.0). See `board/math/SKILLTREE.md`.

## Numbers and problem types

**Numbers:** All sums at most 20.

- Turn round: a known fact, then the same numbers the other way.
- Make a ten from two of three numbers.
- Which one is the same? Radio with sums.

## Example problems

| Problem | Answer |
| --- | --- |
| 8 + 3 = 11. So 3 + 8 = ? | 11 |
| 2 + 6 + 4 = 2 + ? | 10 |
| 5 + 7 + 5 = 10 + ? | 7 |
| Which is the same as 4 + 9? | 9 + 4 |

## Hints

For one of the examples. Follow this order: a way to start, a step, then the worked answer. Use the problem's own numbers.

1. You can add in any order.
2. Which two numbers make 10?
3. 6 + 4 = 10. So 2 + 6 + 4 = 2 + 10.

## Likely wrong answers

Adding only two of the numbers; for "which is the same", sums that use one of the numbers but have another total.

## Prerequisites

- **1.OA.B.3** in the game: K.OA.A.2. Source: K.OA.A.2.

## Widget

Numeric input, radio.

## Depends on

Stories 0500-0506. In the 1.OA lane, do one story at a time, in number order.

## Files likely touched

- `src/game/data/skills/1-oa-b3.ts`
- `src/__tests__/1-oa-b3.test.ts`
- `src/game/data/skills/nodes-1-oa.ts`

## Acceptance criteria

- [x] In "which is the same" only one choice has the right total.
- [x] Never use the words commutative or associative (see the standard's footnote).
- [x] 1.OA.C.6 now also needs 1.OA.B.3.
- [x] A test samples at least 1,000 problems. It works out the answer again from the question text alone, without the generator's own numbers, and checks the marked answer, the number range above, and that each radio or dropdown problem has exactly one right choice.
- [x] `npx tsx qa/math-variants.ts 1.OA.B.3` passes. A person or agent has looked at a screenshot of every variant in the running game: the text fits, reads well for a 5-8 year old, and the hint and wrong-answer screens are clear. The journal lists the image names.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
