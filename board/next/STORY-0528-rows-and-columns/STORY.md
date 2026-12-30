# STORY-0528: Add equal rows

## Description

Add 2.OA.C.4 to the skill tree: a generator, a node in `nodes-2-oa.ts`, and a test.

## Standard

> **2.OA.C.4**: Use addition to find the total number of objects arranged in rectangular arrays with up to 5 rows and up to 5 columns; write an equation to express the total as a sum of equal addends.

From the Learning Commons Knowledge Graph v1.18.0 (CC BY 4.0). See `board/math/SKILLTREE.md`.

## Numbers and problem types

**Numbers:** 1-5 rows, 1-5 columns; mostly 2 or more of each.

- How many in all?
- Which sum adds the rows?
- Rows given in words.

## Example problems

| Problem | Answer |
| --- | --- |
| How many gems? (array of 3 rows of 4) | 12 |
| Which adds up the rows? (3 rows of 4) | 4 + 4 + 4 |
| There are 5 rows. Each row has 2 stars. How many stars? | 10 |

The part in brackets describes the picture. It is not shown as text.

## Hints

For one of the examples. Follow this order: a way to start, a step, then the worked answer. Use the problem's own numbers.

1. How many are in one row?
2. Add that number once for each row.
3. 4 + 4 + 4 = 12.

## Likely wrong answers

Rows plus columns (3 + 4 = 7); one row too many or too few.

## Prerequisites

- **2.OA.C.4** in the game: 1.OA.D.7. Source: 1.OA.D.7.

## Widget

Numeric input, radio, `array` figure.

## Depends on

Stories 0500-0506, 0513. In the 2.OA lane, do one story at a time, in number order.

## Files likely touched

- `src/game/data/skills/2-oa-c4.ts`
- `src/__tests__/2-oa-c4.test.ts`
- `src/game/data/skills/nodes-2-oa.ts`

## Acceptance criteria

- [ ] For "adds up the rows", never offer the column sum (3 + 3 + 3 + 3) as a wrong choice: it has the same total and is also a fair reading.
- [ ] 5 rows of 5 fits, and "5 + 5 + 5 + 5 + 5" fits on its button.
- [ ] A test samples at least 1,000 problems. It works out the answer again from the question text and figure alone, without the generator's own numbers, and checks the marked answer, the number range above, and that each radio or dropdown problem has exactly one right choice.
- [ ] `npx tsx qa/math-variants.ts 2.OA.C.4` passes. A person or agent has looked at a screenshot of every variant in the running game: the text fits, reads well for a 5-8 year old, and the hint and wrong-answer screens are clear. The journal lists the image names.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
