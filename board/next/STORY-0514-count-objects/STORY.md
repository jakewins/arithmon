# STORY-0514: Count up to 20 objects

## Description

Add K.CC.B.5 to the skill tree: a generator, a node in `nodes-k.ts`, and a test.

K.CC.A.3 (write a numeral for a count) and K.CC.B.4.a-b (one number for each object, the last number is the count) are practised here. They get no node of their own.

## Standard

> **K.CC.B.5**: Count to answer "how many?" questions about as many as 20 things arranged in a line, a rectangular array, or a circle, or as many as 10 things in a scattered configuration; given a number from 1–20, count out that many objects.

From the Learning Commons Knowledge Graph v1.18.0 (CC BY 4.0). See `board/math/SKILLTREE.md`.

## Numbers and problem types

**Numbers:** Lines, arrays and circles 1-20; scattered 1-10.

- How many? (line, array, circle, scattered)
- Which group has N? Three labelled groups, choices A, B, C. This stands in for "count out that many objects".

## Example problems

| Problem | Answer |
| --- | --- |
| How many stars? (line of 13) | 13 |
| How many gems? (circle of 9) | 9 |
| Which group has 7? (A: 6, B: 7, C: 8) | B |

The part in brackets describes the picture. It is not shown as text.

## Hints

For one of the examples. Follow this order: a way to start, a step, then the worked answer. Use the problem's own numbers.

1. Touch each star once as you count.
2. Count the first row. Then keep going on the next row.
3. There are 13 stars.

## Likely wrong answers

One missed or counted twice (one off); a row missed (10 off); for groups, sizes one apart.

## Prerequisites

- **K.CC.B.5** in the game: none (open from the start). Source: K.CC.B.4.b. The source link is K.CC.B.4.b, which this skill covers itself.

## Widget

Numeric input, radio, with `objects` figure.

## Depends on

Stories 0500-0506, 0513. In the K lane, do one story at a time, in number order.

## Files likely touched

- `src/game/data/skills/k-cc-b5.ts`
- `src/__tests__/k-cc-b5.test.ts`
- `src/game/data/skills/nodes-k.ts`

## Acceptance criteria

- [ ] Scattered pictures never have more than 10 objects.
- [ ] The answer matches the figure's count, and only one group matches in "Which group".
- [ ] A test samples at least 1,000 problems. It works out the answer again from the question text and figure alone, without the generator's own numbers, and checks the marked answer, the number range above, and that each radio or dropdown problem has exactly one right choice.
- [ ] `npx tsx qa/math-variants.ts K.CC.B.5` passes. A person or agent has looked at a screenshot of every variant in the running game: the text fits, reads well for a 5-8 year old, and the hint and wrong-answer screens are clear. The journal lists the image names.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
