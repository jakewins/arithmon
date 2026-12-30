# STORY-0516: One more

## Description

Add K.CC.B.4.c to the skill tree: a generator, a node in `nodes-k.ts`, and a test.

## Standard

> **K.CC.B.4.c**: Understand that each successive number name refers to a quantity that is one larger.

From the Learning Commons Knowledge Graph v1.18.0 (CC BY 4.0). See `board/math/SKILLTREE.md`.

## Numbers and problem types

**Numbers:** Start 1-19, answer 2-20.

- What comes right after N?
- A picture of N objects, then one more.
- A short story with one more.

## Example problems

| Problem | Answer |
| --- | --- |
| What number comes right after 8? | 9 |
| Here are 6 gems. You get 1 more. How many now? | 7 |
| What is 1 more than 19? | 20 |

## Hints

For one of the examples. Follow this order: a way to start, a step, then the worked answer. Use the problem's own numbers.

1. Count up to 8. Say one more number.
2. 1 more means the next number.
3. After 8 comes 9.

## Likely wrong answers

The number before; the same number; two more.

## Prerequisites

- **K.CC.B.4.c** in the game: K.CC.A.1. Source: none. The source has no prerequisite; it relates this to K.CC.A.2. We put counting first.

## Widget

Numeric input, radio, `objects` figure in one variant.

## Depends on

Stories 0500-0506, 0513, 0515. In the K lane, do one story at a time, in number order.

## Files likely touched

- `src/game/data/skills/k-cc-b4c.ts`
- `src/__tests__/k-cc-b4c.test.ts`
- `src/game/data/skills/nodes-k.ts`

## Acceptance criteria

- [ ] The answer is always the start plus 1.
- [ ] A test samples at least 1,000 problems. It works out the answer again from the question text and figure alone, without the generator's own numbers, and checks the marked answer, the number range above, and that each radio or dropdown problem has exactly one right choice.
- [ ] `npx tsx qa/math-variants.ts K.CC.B.4.c` passes. A person or agent has looked at a screenshot of every variant in the running game: the text fits, reads well for a 5-8 year old, and the hint and wrong-answer screens are clear. The journal lists the image names.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
