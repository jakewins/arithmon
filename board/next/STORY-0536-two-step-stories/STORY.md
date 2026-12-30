# STORY-0536: Two-step stories within 100

## Description

Extend the 2.OA.A.1 generator.

This extends the generator from STORY-0535. It adds no node.

## Standard

> **2.OA.A.1**: Use addition and subtraction within 100 to solve one- and two-step word problems involving situations of adding to, taking from, putting together, taking apart, and comparing, with unknowns in all positions, e.g., by using drawings and equations with a symbol for the unknown number to represent the problem.
>
> In the standards PDF, not in the graph: See Glossary, Table 1.

From the Learning Commons Knowledge Graph v1.18.0 (CC BY 4.0). See `board/math/SKILLTREE.md`.

## Numbers and problem types

**Numbers:** All numbers 1-100, including the number after the first step.

- Add then take away; take away then add.
- Two groups together, then some leave.
- Compare, then total.
- A two-step story is about one problem in three. The rest stay one-step.

## Example problems

| Problem | Answer |
| --- | --- |
| Zoe has 40 gems. Zoe finds 25, then uses 18. How many now? | 47 |
| There are 24 red and 30 blue fish. 12 swim away. How many are left? | 42 |
| Sam has 35 gems. Ana has 10 more than Sam. How many do they have in all? | 80 |

## Hints

For one of the examples. Follow this order: a way to start, a step, then the worked answer. Use the problem's own numbers.

1. There are two steps. What happens first?
2. First: 40 + 25 = 65.
3. Then: 65 - 18 = 47.

## Likely wrong answers

Stopping after the first step (65); using the wrong sign in the second step.

## Prerequisites

- **2.OA.A.1** in the game: 1.NBT.C.4, 1.NBT.C.5, 1.NBT.C.6, 1.OA.A.1. Source: 1.NBT.C.4, 1.NBT.C.5, 1.NBT.C.6, 1.OA.A.1.

## Widget

Numeric input, radio.

## Depends on

Stories 0500-0506, 0535. In the 2.OA lane, do one story at a time, in number order.

## Files likely touched

- `src/game/data/skills/2-oa-a1.ts`
- `src/__tests__/2-oa-a1.test.ts`

## Acceptance criteria

- [ ] The answer to the first step is always a wrong choice in radio problems, unless it equals the answer.
- [ ] At most 5 lines each. Both steps are always needed.
- [ ] Two-step stories make up 25-40% of 2.OA.A.1 problems.
- [ ] A test samples at least 1,000 problems. It works out the answer again from the question text alone, without the generator's own numbers, and checks the marked answer, the number range above, and that each radio or dropdown problem has exactly one right choice.
- [ ] `npx tsx qa/math-variants.ts 2.OA.A.1` passes. A person or agent has looked at a screenshot of every variant in the running game: the text fits, reads well for a 5-8 year old, and the hint and wrong-answer screens are clear. The journal lists the image names.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
