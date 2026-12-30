# STORY-0527: Odd and even

## Description

Add 2.OA.C.3 to the skill tree: a generator, a node in `nodes-2-oa.ts`, and a test.

## Standard

> **2.OA.C.3**: Determine whether a group of objects (up to 20) has an odd or even number of members, e.g., by pairing objects or counting them by 2s; write an equation to express an even number as a sum of two equal addends.

From the Learning Commons Knowledge Graph v1.18.0 (CC BY 4.0). See `board/math/SKILLTREE.md`.

## Numbers and problem types

**Numbers:** 1-20 objects. Doubles 2-20.

- A picture: odd or even?
- A number: odd or even?
- An even number as two equal parts, with a missing number.
- Which fact shows two equal groups?

## Example problems

| Problem | Answer |
| --- | --- |
| Is this odd or even? (7 stars) | Odd |
| Is 14 odd or even? | Even |
| 8 = 4 + ? | 4 |
| Which shows 12 as two equal groups? | 6 + 6 |

The part in brackets describes the picture. It is not shown as text.

## Hints

For one of the examples. Follow this order: a way to start, a step, then the worked answer. Use the problem's own numbers.

1. Make pairs. Is one left over?
2. If none is left over, it is even.
3. 7 makes 3 pairs with 1 left over. 7 is odd.

## Likely wrong answers

The other word; for equal groups, sums with the right total and unequal parts (5 + 7) and equal parts with the wrong total (5 + 5).

## Prerequisites

- **2.OA.C.3** in the game: 1.OA.D.7. Source: 1.OA.D.7.

## Widget

Radio, numeric input, `objects` figure.

## Depends on

Stories 0500-0506, 0513, 0510. In the 2.OA lane, do one story at a time, in number order.

## Files likely touched

- `src/game/data/skills/2-oa-c3.ts`
- `src/__tests__/2-oa-c3.test.ts`
- `src/game/data/skills/nodes-2-oa.ts`

## Acceptance criteria

- [ ] 45-55% odd.
- [ ] Always show "Odd" then "Even", in that order.
- [ ] "Which shows 12 as two equal groups" has exactly one choice with equal parts and the right total.
- [ ] A test samples at least 1,000 problems. It works out the answer again from the question text and figure alone, without the generator's own numbers, and checks the marked answer, the number range above, and that each radio or dropdown problem has exactly one right choice.
- [ ] `npx tsx qa/math-variants.ts 2.OA.C.3` passes. A person or agent has looked at a screenshot of every variant in the running game: the text fits, reads well for a 5-8 year old, and the hint and wrong-answer screens are clear. The journal lists the image names.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
