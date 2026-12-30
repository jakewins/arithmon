# STORY-0508: Kindergarten number ranges and zeros

## Description

K.OA.A.4 asks about 10 + ? = 10, but the standard covers 1 to 9. In K.OA.A.5 a quarter of all problems add or take away 0 (16% in K.OA.A.2), so the first skill a child meets is often no practice at all. The first addend is also never 0 but the second often is.

## Standard

> **K.OA.A.5**: Fluently add and subtract within 5.

> **K.OA.A.2**: Solve addition and subtraction word problems, and add and subtract within 10, e.g., by using objects or drawings to represent the problem.

> **K.OA.A.4**: For any number from 1 to 9, find the number that makes 10 when added to the given number, e.g., by using objects or drawings, and record the answer with a drawing or equation.

From the Learning Commons Knowledge Graph v1.18.0 (CC BY 4.0). See `board/math/SKILLTREE.md`.

## Numbers and problem types

**Numbers:** K.OA.A.5: all numbers 0-5. K.OA.A.2: all numbers 0-10. K.OA.A.4: given number 1-9, answer 1-9.

- K.OA.A.4: known number 1-9.
- K.OA.A.5 and K.OA.A.2: problems with a 0 in them are at most 10% of the total, with 0 on either side of a plus sign.
- Pick evenly over the allowed pairs, so that big sums are not rare.

## Example problems

| Problem | Answer |
| --- | --- |
| What is 2 + 3? | 5 |
| What is 5 - 4? | 1 |
| What is 0 + 4? | 4 |
| 7 + ? = 10 | 3 |
| 10 = 4 + ? | 6 |

## Hints

For one of the examples. Follow this order: a way to start, a step, then the worked answer. Use the problem's own numbers.

1. Start at 7. Count up to 10. How many did you count?
2. Hold up 7 fingers. How many are still down?
3. 7 + 3 = 10. The answer is 3.

## Likely wrong answers

One off from a counting slip; adding instead of taking away; for K.OA.A.4, 10 or the given number.

## Prerequisites

- **K.OA.A.5** in the game: none (open from the start). Source: K.OA.A.3. The source puts it after K.OA.A.3. We keep it as the first skill because its numbers are smaller, and because players already start there.
- **K.OA.A.2** in the game: K.OA.A.5, K.OA.A.1. Source: K.OA.A.1. K.OA.A.1 is the source link. K.OA.A.5 is ours: within 5 before within 10.
- **K.OA.A.4** in the game: K.OA.A.3. Source: K.OA.A.3.

## Widget

Numeric input, radio (existing).

## Depends on

Stories 0500-0506. In the K lane, do one story at a time, in number order.

## Files likely touched

- `src/game/data/skills/k-oa-a5.ts`
- `src/game/data/skills/k-oa-a2.ts`
- `src/game/data/skills/k-oa-a4.ts`
- `src/__tests__/k-oa-a5.test.ts`
- `src/__tests__/k-oa-a2.test.ts`
- `src/__tests__/k-oa-a4.test.ts`

## Acceptance criteria

- [ ] K.OA.A.4 never uses 0 or 10 as the given number.
- [ ] At most 10% of K.OA.A.5 and K.OA.A.2 problems contain a 0 operand (5,000 samples).
- [ ] A test samples at least 1,000 problems from each generator. It works out the answer again from the question text alone, without the generator's own numbers, and checks the marked answer, the number range above, and that each radio or dropdown problem has exactly one right choice.
- [ ] `npx tsx qa/math-variants.ts K.OA.A.5 K.OA.A.2 K.OA.A.4` passes. A person or agent has looked at a screenshot of every variant in the running game: the text fits, reads well for a 5-8 year old, and the hint and wrong-answer screens are clear. The journal lists the image names.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
