# STORY-0519: Match a picture to plus or minus

## Description

Add K.OA.A.1 to the skill tree: a generator, a node in `nodes-k.ts`, and a test.

The standard also names fingers, sounds and acting out. Those are off-screen and out of scope.

## Standard

> **K.OA.A.1**: Represent addition and subtraction with objects, fingers, mental images, drawings, sounds (e.g., claps), acting out situations, verbal explanations, expressions, or equations.

From the Learning Commons Knowledge Graph v1.18.0 (CC BY 4.0). See `board/math/SKILLTREE.md`.

## Numbers and problem types

**Numbers:** All numbers 1-10, total at most 10.

- Two groups: which plus fact matches?
- One group with some crossed out: which minus fact matches?

## Example problems

| Problem | Answer |
| --- | --- |
| What does the picture show? (3 stars and 2 stars) | 3 + 2 |
| What does the picture show? (6 gems, 2 crossed out) | 6 - 2 |
| What does the picture show? (4 balls and 4 balls) | 4 + 4 |

The part in brackets describes the picture. It is not shown as text.

## Hints

For one of the examples. Follow this order: a way to start, a step, then the worked answer. Use the problem's own numbers.

1. Count each group.
2. Crossed out means taken away.
3. 6 gems, take away 2. That is 6 - 2.

## Likely wrong answers

The other sign with the same numbers; one count off; for minus, the number left used as the number taken away.

## Prerequisites

- **K.OA.A.1** in the game: K.CC.B.5. Source: none. The source has none. Our pictures need counting first.

## Widget

Radio with `objects` figure.

## Depends on

Stories 0500-0506, 0513, 0514. In the K lane, do one story at a time, in number order.

## Files likely touched

- `src/game/data/skills/k-oa-a1.ts`
- `src/__tests__/k-oa-a1.test.ts`
- `src/game/data/skills/nodes-k.ts`

## Acceptance criteria

- [ ] Exactly one choice matches the picture. The same plus fact turned round (2 + 3) is never a wrong choice.
- [ ] K.OA.A.2 now also needs K.OA.A.1.
- [ ] A test samples at least 1,000 problems. It works out the answer again from the question text and figure alone, without the generator's own numbers, and checks the marked answer, the number range above, and that each radio or dropdown problem has exactly one right choice.
- [ ] `npx tsx qa/math-variants.ts K.OA.A.1` passes. A person or agent has looked at a screenshot of every variant in the running game: the text fits, reads well for a 5-8 year old, and the hint and wrong-answer screens are clear. The journal lists the image names.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
