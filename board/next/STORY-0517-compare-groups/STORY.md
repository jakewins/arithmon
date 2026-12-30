# STORY-0517: Which group has more?

## Description

Add K.CC.C.6 to the skill tree: a generator, a node in `nodes-k.ts`, and a test.

## Standard

> **K.CC.C.6**: Identify whether the number of objects in one group is greater than, less than, or equal to the number of objects in another group, e.g., by using matching and counting strategies.
>
> In the standards PDF, not in the graph: Include groups with up to ten objects.

From the Learning Commons Knowledge Graph v1.18.0 (CC BY 4.0). See `board/math/SKILLTREE.md`.

## Numbers and problem types

**Numbers:** Two groups of 1-10 objects.

- Which group has more?
- Which group has fewer?
- Do they have the same? Choices: Yes, No.
- For more and fewer, the third choice is "Same".

## Example problems

| Problem | Answer |
| --- | --- |
| Which group has more? (A: 6, B: 9) | B |
| Which group has fewer? (A: 4, B: 7) | A |
| Which group has more? (A: 5, B: 5) | Same |
| Do A and B have the same? (A: 8, B: 8) | Yes |

The part in brackets describes the picture. It is not shown as text.

## Hints

For one of the examples. Follow this order: a way to start, a step, then the worked answer. Use the problem's own numbers.

1. Match one from A with one from B.
2. Which group has some left over?
3. A has 6. B has 9. B has more.

## Likely wrong answers

The other group. Sometimes spread the smaller group wider, so that the longer row is not always the bigger group.

## Prerequisites

- **K.CC.C.6** in the game: K.CC.B.5. Source: none. The source relates it to K.CC.B.5. We order the pair.

## Widget

Radio with `objects` figure.

## Depends on

Stories 0500-0506, 0513, 0514. In the K lane, do one story at a time, in number order.

## Files likely touched

- `src/game/data/skills/k-cc-c6.ts`
- `src/__tests__/k-cc-c6.test.ts`
- `src/game/data/skills/nodes-k.ts`

## Acceptance criteria

- [ ] Equal groups appear in 15-25% of problems.
- [ ] In at least 25% of unequal problems the group with fewer objects takes up as much width or more.
- [ ] A test samples at least 1,000 problems. It works out the answer again from the question text and figure alone, without the generator's own numbers, and checks the marked answer, the number range above, and that each radio or dropdown problem has exactly one right choice.
- [ ] `npx tsx qa/math-variants.ts K.CC.C.6` passes. A person or agent has looked at a screenshot of every variant in the running game: the text fits, reads well for a 5-8 year old, and the hint and wrong-answer screens are clear. The journal lists the image names.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
