# STORY-0522: Stories with three numbers

## Description

Add 1.OA.A.2 to the skill tree: a generator, a node in `nodes-1-oa.ts`, and a test.

## Standard

> **1.OA.A.2**: Solve word problems that call for addition of three whole numbers whose sum is less than or equal to 20, e.g., by using objects, drawings, and equations with a symbol for the unknown number to represent the problem.

From the Learning Commons Knowledge Graph v1.18.0 (CC BY 4.0). See `board/math/SKILLTREE.md`.

## Numbers and problem types

**Numbers:** Three numbers of 1 or more, total at most 20.

- Three groups put together.
- Add to, twice.
- About a third contain a pair that makes ten.

## Example problems

| Problem | Answer |
| --- | --- |
| There are 4 red, 3 blue and 5 green shells. How many shells in all? | 12 |
| Sam has 6 gems. Sam finds 4, then 7 more. How many now? | 17 |
| A frog eats 2 bugs, then 8, then 5. How many bugs in all? | 15 |

## Hints

For one of the examples. Follow this order: a way to start, a step, then the worked answer. Use the problem's own numbers.

1. Add two numbers first. Then add the last one.
2. Do any two make 10?
3. 6 + 4 = 10. 10 + 7 = 17.

## Likely wrong answers

Leaving out one number; one off.

## Prerequisites

- **1.OA.A.2** in the game: 1.OA.A.1. Source: 1.OA.A.1.

## Widget

Numeric input, radio.

## Depends on

Stories 0500-0506, 0511. In the 1.OA lane, do one story at a time, in number order.

## Files likely touched

- `src/game/data/skills/1-oa-a2.ts`
- `src/__tests__/1-oa-a2.test.ts`
- `src/game/data/skills/nodes-1-oa.ts`

## Acceptance criteria

- [x] At most 5 lines. All three numbers are always needed.
- [x] A test samples at least 1,000 problems. It works out the answer again from the question text alone, without the generator's own numbers, and checks the marked answer, the number range above, and that each radio or dropdown problem has exactly one right choice.
- [x] `npx tsx qa/math-variants.ts 1.OA.A.2` passes. A person or agent has looked at a screenshot of every variant in the running game: the text fits, reads well for a 5-8 year old, and the hint and wrong-answer screens are clear. The journal lists the image names.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
