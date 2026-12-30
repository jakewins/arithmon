# STORY-0511: Word problem builder, and all unknowns within 20

## Description

1.OA.A.1 asks for "unknowns in all positions". We only ask for the result, total or difference. The text also has faults: "Ana eats 5" crayons (4%), "Ben uses 1" cookie. (STORY-0503 already fixed "1 flowers".) STORY-0512, 0522, 0535, 0536 and 0541 need the same pieces.

## Standard

> **1.OA.A.1**: Use addition and subtraction within 20 to solve word problems involving situations of adding to, taking from, putting together, taking apart, and comparing, with unknowns in all positions, e.g., by using objects, drawings, and equations with a symbol for the unknown number to represent the problem.
>
> In the standards PDF, not in the graph: See Glossary, Table 1.

From the Learning Commons Knowledge Graph v1.18.0 (CC BY 4.0). See `board/math/SKILLTREE.md`.

## Numbers and problem types

**Numbers:** Every number, including the total, 1-20.

- Shared module: names, objects with singular and plural forms, and verbs that fit each object. No gendered pronouns: repeat the name.
- One builder per situation in the standards' Glossary, Table 1: add to and take from (result, change or start unknown), put together / take apart (total or addend unknown), compare (difference, bigger or smaller unknown, with "more" and "fewer"). It takes three numbers that fit together and returns text, answer and hints. Leave out "both addends unknown", which has many answers.
- Use result unknown a little more often than the rest.

## Example problems

| Problem | Answer |
| --- | --- |
| Ana had 9 shells. Ana found some more. Now Ana has 14. How many did Ana find? | 5 |
| Some cats sat on a wall. 4 left. Now there are 8. How many were there at first? | 12 |
| Ben has 11 caps. 6 are red. The rest are blue. How many are blue? | 5 |
| Leo has 5 fewer gems than Mia. Mia has 12. How many does Leo have? | 7 |
| Mia has 3 more gems than Leo. Leo has 9. How many does Mia have? | 12 |

## Hints

For one of the examples. Follow this order: a way to start, a step, then the worked answer. Use the problem's own numbers.

1. What do you know? What do you need to find?
2. 9 and some more makes 14. That is 9 + ? = 14.
3. 9 + 5 = 14. The answer is 5.

## Likely wrong answers

The other sign, when the result is within 20 (12 + 5 for "5 fewer than 12"); repeating a number from the text; one off.

## Prerequisites

- **1.OA.A.1** in the game: 1.OA.C.6, 1.OA.D.8. Source: K.OA.A.2. The source link is K.OA.A.2, which 1.OA.C.6 implies. The source relates this to 1.OA.C.6 and 1.OA.D.8; we keep both as gates.

## Widget

Numeric input, radio (existing).

## Depends on

Stories 0500-0506. In the 1.OA lane, do one story at a time, in number order.

## Files likely touched

- `src/game/data/word-problems.ts` (new)
- `src/game/data/skills/1-oa-a1.ts`
- `src/__tests__/1-oa-a1.test.ts`

## Acceptance criteria

- [x] All 11 situation and unknown pairs appear (3 add to, 3 take from, 2 put together, 3 compare).
- [x] No question is over 5 lines of 28 characters for any name, object and number up to 100, so grade 2 can reuse it.
- [x] "1" is always followed by a singular noun, and each verb suits its object. A test goes through every object and verb pair.
- [x] A test samples at least 1,000 problems. It works out the answer again from the question text alone, without the generator's own numbers, and checks the marked answer, the number range above, and that each radio or dropdown problem has exactly one right choice.
- [x] `npx tsx qa/math-variants.ts 1.OA.A.1` passes. A person or agent has looked at a screenshot of every variant in the running game: the text fits, reads well for a 5-8 year old, and the hint and wrong-answer screens are clear. The journal lists the image names.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
