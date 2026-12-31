# STORY-0542: Stories about money

## Description

Add 2.MD.C.8 to the skill tree: a generator, a node in `nodes-2-md.ts`, and a test.

Text only. Coin pictures would need new art, so they are left out. The coins are American, because the standard names them.

## Standard

> **2.MD.C.8**: Solve word problems involving dollar bills, quarters, dimes, nickels, and pennies, using $ and ¢ symbols appropriately.
>
> In the standards PDF, not in the graph: Example: If you have 2 dimes and 3 pennies, how many cents do you have?

From the Learning Commons Knowledge Graph v1.18.0 (CC BY 4.0). See `board/math/SKILLTREE.md`.

## Numbers and problem types

**Numbers:** Cents: totals at most 100¢. Dollars: whole dollars, totals at most $100. Do not mix the two, and use no decimal point.

- What are the coins worth?
- Cents in all, or change.
- Dollar bills in all, or change.

## Example problems

| Problem | Answer |
| --- | --- |
| You have 2 dimes and 3 pennies. How many cents? | 23 |
| You have 1 quarter and 2 nickels. How many cents? | 35 |
| A gem costs 65¢. You pay with 3 quarters. How many cents do you get back? | 10 |
| A hat costs $8. You pay with a $20 bill. How many dollars back? | 12 |

## Hints

For one of the examples. Follow this order: a way to start, a step, then the worked answer. Use the problem's own numbers.

1. A quarter is 25¢. A dime is 10¢. A nickel is 5¢. A penny is 1¢.
2. Count the big coins first.
3. 20¢ + 3¢ = 23¢.

## Likely wrong answers

Counting coins instead of cents (5 for 2 dimes and 3 pennies); swapping the values of a dime and a nickel.

## Prerequisites

- **2.MD.C.8** in the game: 2.OA.A.1, 2.NBT.A.2. Source: none. The source has none; it relates this to 2.OA.A.1. Skip-counting by 5s and 10s is ours.

## Widget

Numeric input, radio.

## Depends on

Stories 0500-0506, 0529, 0535. In the 2.MD lane, do one story at a time, in number order.

## Files likely touched

- `src/game/data/skills/2-md-c8.ts`
- `src/__tests__/2-md-c8.test.ts`
- `src/game/data/skills/nodes-2-md.ts`

## Acceptance criteria

- [x] `$` and `¢` show on screen (source text `\$`, see STORY-0503).
- [x] A coin problem itself gives the value of each coin named in it. (Was: the first hint. The journal has the reason.)
- [x] "1 penny", "2 pennies".
- [x] A test samples at least 1,000 problems. It works out the answer again from the question text alone, without the generator's own numbers, and checks the marked answer, the number range above, and that each radio or dropdown problem has exactly one right choice.
- [x] `npx tsx qa/math-variants.ts 2.MD.C.8` passes. A person or agent has looked at a screenshot of every variant in the running game: the text fits, reads well for a 5-8 year old, and the hint and wrong-answer screens are clear. The journal lists the image names.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
