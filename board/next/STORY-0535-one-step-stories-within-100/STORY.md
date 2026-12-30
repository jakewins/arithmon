# STORY-0535: One-step stories within 100

## Description

Add 2.OA.A.1 to the skill tree: a generator, a node in `nodes-2-oa.ts`, and a test.

## Standard

> **2.OA.A.1**: Use addition and subtraction within 100 to solve one- and two-step word problems involving situations of adding to, taking from, putting together, taking apart, and comparing, with unknowns in all positions, e.g., by using drawings and equations with a symbol for the unknown number to represent the problem.
>
> In the standards PDF, not in the graph: See Glossary, Table 1.

From the Learning Commons Knowledge Graph v1.18.0 (CC BY 4.0). See `board/math/SKILLTREE.md`.

## Numbers and problem types

**Numbers:** All numbers 1-100, including totals; at least one number is over 20.

- The same 11 situation and unknown pairs as 1.OA.A.1, with the builder from STORY-0511.

## Example problems

| Problem | Answer |
| --- | --- |
| Ana has 34 shells. Ana finds 28 more. How many now? | 62 |
| Ben had 52 cards. Ben lost some. Now Ben has 37. How many were lost? | 15 |
| There were some birds. 18 flew away. Now there are 45. How many were there at first? | 63 |
| Mia has 26 more stars than Leo. Leo has 31. How many does Mia have? | 57 |

## Hints

For one of the examples. Follow this order: a way to start, a step, then the worked answer. Use the problem's own numbers.

1. What do you know? What do you need to find?
2. Some birds, take away 18, is 45. So ? - 18 = 45.
3. 45 + 18 = 63. The answer is 63.

## Likely wrong answers

Using the other sign (45 - 18 = 27); a forgotten new ten (53).

## Prerequisites

- **2.OA.A.1** in the game: 1.NBT.C.4, 1.NBT.C.5, 1.NBT.C.6, 1.OA.A.1. Source: 1.NBT.C.4, 1.NBT.C.5, 1.NBT.C.6, 1.OA.A.1.

## Widget

Numeric input, radio.

## Depends on

Stories 0500-0506, 0511, 0524. In the 2.OA lane, do one story at a time, in number order.

## Files likely touched

- `src/game/data/skills/2-oa-a1.ts`
- `src/__tests__/2-oa-a1.test.ts`
- `src/game/data/skills/nodes-2-oa.ts`

## Acceptance criteria

- [ ] All 11 pairs appear, with no pair under 5%.
- [ ] Compare stories also use the harder wording of the standards' Table 1, which the builder does not have yet: "Leo has 3 fewer than Mia. Leo has 9. How many does Mia have?" (12) and "Mia has 3 more than Leo. Mia has 12. How many does Leo have?" (9). At least a third of the stories with the bigger or smaller number unknown use it. 1.OA.A.1 stays as it is.
- [ ] In stories that ask for the difference, the child with more comes first in about half.
- [ ] At most 5 lines each.
- [ ] A test samples at least 1,000 problems. It works out the answer again from the question text alone, without the generator's own numbers, and checks the marked answer, the number range above, and that each radio or dropdown problem has exactly one right choice.
- [ ] `npx tsx qa/math-variants.ts 2.OA.A.1` passes. A person or agent has looked at a screenshot of every variant in the running game: the text fits, reads well for a 5-8 year old, and the hint and wrong-answer screens are clear. The journal lists the image names.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
