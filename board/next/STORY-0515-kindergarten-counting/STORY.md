# STORY-0515: Count to 100

## Description

Add K.CC.A.1 and K.CC.A.2 to the skill tree: a generator for each, a node in `nodes-k.ts`, and a test.

## Standard

> **K.CC.A.1**: Count to 100 by ones and by tens.

> **K.CC.A.2**: Count forward beginning from a given number within the known sequence (instead of having to begin at 1).

From the Learning Commons Knowledge Graph v1.18.0 (CC BY 4.0). See `board/math/SKILLTREE.md`.

## Numbers and problem types

**Numbers:** K.CC.A.1: count by ones or tens, up to 100. K.CC.A.2: by ones from any number 2-97, up to 100.

- K.CC.A.1: next number, by ones or by tens. Half of the by-ones problems stay under 20.
- K.CC.A.2: next number, and a missing number in the middle.
- Two nodes in one story, because they share the sequence question.

## Example problems

| Problem | Answer |
| --- | --- |
| 7, 8, 9, ? | 10 |
| 10, 20, 30, ? | 40 |
| 47, 48, 49, ? | 50 |
| 68, 69, ?, 71 | 70 |

## Hints

For one of the examples. Follow this order: a way to start, a step, then the worked answer. Use the problem's own numbers.

1. Say the numbers out loud. What comes next?
2. After 49 comes the next ten.
3. 47, 48, 49, 50. The answer is 50.

## Likely wrong answers

Going back to the same ten (49 then 40), skipping one, or counting by ones in a tens row.

## Prerequisites

- **K.CC.A.1** in the game: none (open from the start). Source: none.
- **K.CC.A.2** in the game: K.CC.A.1. Source: none. The source relates it to K.CC.A.1. We order the pair.

## Widget

Numeric input, radio.

## Depends on

Stories 0500-0506. In the K lane, do one story at a time, in number order.

## Files likely touched

- `src/game/data/skills/k-cc-a1.ts`
- `src/__tests__/k-cc-a1.test.ts`
- `src/game/data/skills/k-cc-a2.ts`
- `src/__tests__/k-cc-a2.test.ts`
- `src/game/data/skills/nodes-k.ts`

## Acceptance criteria

- [ ] No number in a question or answer is over 100.
- [ ] At least 30% of K.CC.A.2 problems cross a ten.
- [ ] A test samples at least 1,000 problems from each generator. It works out the answer again from the question text alone, without the generator's own numbers, and checks the marked answer, the number range above, and that each radio or dropdown problem has exactly one right choice.
- [ ] `npx tsx qa/math-variants.ts K.CC.A.1 K.CC.A.2` passes. A person or agent has looked at a screenshot of every variant in the running game: the text fits, reads well for a 5-8 year old, and the hint and wrong-answer screens are clear. The journal lists the image names.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
