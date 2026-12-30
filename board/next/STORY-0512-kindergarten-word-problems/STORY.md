# STORY-0512: Word problems within 10

## Description

K.OA.A.2 starts with "Solve addition and subtraction word problems". We only have bare number problems.

## Standard

> **K.OA.A.2**: Solve addition and subtraction word problems, and add and subtract within 10, e.g., by using objects or drawings to represent the problem.

From the Learning Commons Knowledge Graph v1.18.0 (CC BY 4.0). See `board/math/SKILLTREE.md`.

## Numbers and problem types

**Numbers:** Every number 0-10; numbers in stories 1-10.

- Add to and take from with the result unknown; put together with the total unknown. Harder unknowns belong to 1.OA.A.1.
- About one problem in three is a story. Keep the bare problems.
- At most 3 lines and 12 words a sentence. Use the builder from STORY-0511.

## Example problems

| Problem | Answer |
| --- | --- |
| 5 frogs sit. 3 hop away. How many are left? | 2 |
| Mia has 4 shells. Mia finds 3 more. How many now? | 7 |
| There are 2 red fish and 6 blue fish. How many fish? | 8 |

## Hints

For one of the examples. Follow this order: a way to start, a step, then the worked answer. Use the problem's own numbers.

1. Hold up 5 fingers. Put 3 down.
2. 5 take away 3 is what is left.
3. 5 - 3 = 2. The answer is 2.

## Likely wrong answers

Adding instead of taking away (and the reverse); one off.

## Prerequisites

- **K.OA.A.2** in the game: K.OA.A.5, K.OA.A.1. Source: K.OA.A.1. K.OA.A.1 is the source link. K.OA.A.5 is ours: within 5 before within 10.

## Widget

Numeric input, radio (existing).

## Depends on

Stories 0500-0506, 0508, 0511. In the K lane, do one story at a time, in number order.

## Files likely touched

- `src/game/data/skills/k-oa-a2.ts`
- `src/__tests__/k-oa-a2.test.ts`

## Acceptance criteria

- [ ] 25-40% of problems are stories, and all three situations appear.
- [ ] A test samples at least 1,000 problems. It works out the answer again from the question text alone, without the generator's own numbers, and checks the marked answer, the number range above, and that each radio or dropdown problem has exactly one right choice.
- [ ] `npx tsx qa/math-variants.ts K.OA.A.2` passes. A person or agent has looked at a screenshot of every variant in the running game: the text fits, reads well for a 5-8 year old, and the hint and wrong-answer screens are clear. The journal lists the image names.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
