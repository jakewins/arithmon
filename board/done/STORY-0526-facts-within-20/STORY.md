# STORY-0526: Know the facts to 20

## Description

Add 2.OA.B.2 to the skill tree: a generator, a node in `nodes-2-oa.ts`, and a test.

"Fluently" and "from memory" suggest speed. Do not add a timer: this is a game for young children, and a miss already costs a turn.

## Standard

> **2.OA.B.2**: Fluently add and subtract within 20 using mental strategies. By end of Grade 2, know from memory all sums of two one-digit numbers.
>
> In the standards PDF, not in the graph: See standard 1.OA.6 for a list of mental strategies.

From the Learning Commons Knowledge Graph v1.18.0 (CC BY 4.0). See `board/math/SKILLTREE.md`.

## Numbers and problem types

**Numbers:** All sums of two one-digit numbers, and the matching minus facts, within 20.

- Plus fact.
- Minus fact.
- Missing number in a plus fact.

## Example problems

| Problem | Answer |
| --- | --- |
| 8 + 7 = ? | 15 |
| 14 - 6 = ? | 8 |
| 7 + ? = 16 | 9 |
| 9 + 9 = ? | 18 |

## Hints

For one of the examples. Follow this order: a way to start, a step, then the worked answer. Use the problem's own numbers.

1. Do you know a double that is close?
2. 7 + 7 = 14. 8 is one more than 7.
3. 14 + 1 = 15. So 8 + 7 = 15.

## Likely wrong answers

One off from a double; one ten off; adding instead of taking away.

## Prerequisites

- **2.OA.B.2** in the game: 1.OA.C.6. Source: 1.OA.C.6.

## Widget

Numeric input, radio.

## Depends on

Stories 0500-0506. In the 2.OA lane, do one story at a time, in number order.

## Files likely touched

- `src/game/data/skills/2-oa-b2.ts`
- `src/__tests__/2-oa-b2.test.ts`
- `src/game/data/skills/nodes-2-oa.ts`

## Acceptance criteria

- [x] Every pair of one-digit numbers can appear. At least 60% of problems have a total over 10.
- [x] Every hint's steps are right, checked for all pairs.
- [x] A test samples at least 1,000 problems. It works out the answer again from the question text alone, without the generator's own numbers, and checks the marked answer, the number range above, and that each radio or dropdown problem has exactly one right choice.
- [x] `npx tsx qa/math-variants.ts 2.OA.B.2` passes. A person or agent has looked at a screenshot of every variant in the running game: the text fits, reads well for a 5-8 year old, and the hint and wrong-answer screens are clear. The journal lists the image names.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
