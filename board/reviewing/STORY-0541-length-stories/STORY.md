# STORY-0541: Stories about length

## Description

Add 2.MD.B.5 to the skill tree: a generator, a node in `nodes-2-md.ts`, and a test.

## Standard

> **2.MD.B.5**: Use addition and subtraction within 100 to solve word problems involving lengths that are given in the same units, e.g., by using drawings (such as drawings of rulers) and equations with a symbol for the unknown number to represent the problem.

From the Learning Commons Knowledge Graph v1.18.0 (CC BY 4.0). See `board/math/SKILLTREE.md`.

## Numbers and problem types

**Numbers:** All lengths 1-100, one unit in each problem.

- Cut off or add on.
- How much longer or shorter?
- Missing part.
- Units: inches, feet, centimeters and meters, written in full. Use sizes that make sense.

## Example problems

| Problem | Answer |
| --- | --- |
| A rope is 60 feet long. You cut off 25 feet. How long is it now? | 35 |
| A snake is 45 inches long. A worm is 12 inches. How much longer is the snake? | 33 |
| A path is 75 meters. You walk 30 meters. How many meters are left? | 45 |

## Hints

For one of the examples. Follow this order: a way to start, a step, then the worked answer. Use the problem's own numbers.

1. Draw a line for the rope. Cut a piece off.
2. 60 feet, take away 25 feet.
3. 60 - 25 = 35. It is 35 feet long.

## Likely wrong answers

The other sign (85); a missed step over a ten (45).

## Prerequisites

- **2.MD.B.5** in the game: 2.OA.A.1, 2.MD.B.6. Source: 2.MD.A.4. The source link is 2.MD.A.4 (measuring), which is out of scope. We use its related standards, 2.OA.A.1 and 2.MD.B.6.

## Widget

Numeric input, radio.

## Depends on

Stories 0500-0506, 0535, 0540. In the 2.MD lane, do one story at a time, in number order.

## Files likely touched

- `src/game/data/skills/2-md-b5.ts`
- `src/__tests__/2-md-b5.test.ts`
- `src/game/data/skills/nodes-2-md.ts`

## Acceptance criteria

- [x] Both lengths in a problem use the same unit.
- [x] A table gives each object a sensible size range (no 90-foot worms), and a test checks that all problems keep to it.
- [x] At most 5 lines each.
- [x] A test samples at least 1,000 problems. It works out the answer again from the question text alone, without the generator's own numbers, and checks the marked answer, the number range above, and that each radio or dropdown problem has exactly one right choice.
- [x] `npx tsx qa/math-variants.ts 2.MD.B.5` passes. A person or agent has looked at a screenshot of every variant in the running game: the text fits, reads well for a 5-8 year old, and the hint and wrong-answer screens are clear. The journal lists the image names.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
