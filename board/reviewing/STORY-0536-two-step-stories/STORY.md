# STORY-0536: Two-step stories within 100

## Description

Add a skill "Stories with two steps", which waits for the stories in one step (STORY-0535).

At first this story put them into 2.OA.A.1, as one problem in three. Then the very first story within 100 could have two steps, which is too steep for a first grader. So they are a skill of their own, and 2.OA.A.1 keeps only stories in one step. The game will have 36 skills in the end and not 35.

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
- All stories of the new skill have two steps. 2.OA.A.1 stays as it was.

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

- **2.OA.A.1-two-steps** in the game: 1.OA.A.2 (three numbers in a story), 2.OA.A.1 (stories in one step) and 2.NBT.B.5 (plus and minus to 100, for the steps). It is not in the source.

## Widget

Numeric input, radio.

## Depends on

Stories 0500-0506, 0522, 0534, 0535. In the 2.OA lane, do one story at a time, in number order.

## Files likely touched

- `src/game/data/skills/2-oa-a1-two-steps.ts`
- `src/game/data/skills/nodes-2-oa.ts`
- `src/__tests__/2-oa-a1-two-steps.test.ts`

## Acceptance criteria

- [x] The answer to the first step is always a wrong choice in radio problems, unless it equals the answer.
- [x] At most 5 lines each. Both steps are always needed.
- [x] The two-step stories are a skill of their own that waits for 2.OA.A.1. Its name in the save cannot be the name of a standard.
- [x] 2.OA.A.1 makes the same problems as before this story.
- [x] A test samples at least 1,000 problems. It works out the answer again from the question text alone, without the generator's own numbers, and checks the marked answer, the number range above, and that each radio or dropdown problem has exactly one right choice.
- [x] `npx tsx qa/math-variants.ts 2.OA.A.1-two-steps` passes. A person or agent has looked at a screenshot of every variant in the running game: the text fits, reads well for a 5-8 year old, and the hint and wrong-answer screens are clear. The journal lists the image names.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
