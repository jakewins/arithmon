# STORY-0532: Compare numbers to 1000

## Description

Add 2.NBT.A.4 to the skill tree: a generator, a node in `nodes-2-nbt.ts`, and a test.

## Standard

> **2.NBT.A.4**: Compare two three-digit numbers based on meanings of the hundreds, tens, and ones digits, using >, =, and < symbols to record the results of comparisons.

From the Learning Commons Knowledge Graph v1.18.0 (CC BY 4.0). See `board/math/SKILLTREE.md`.

## Numbers and problem types

**Numbers:** Two numbers 100-999.

- Hundreds differ.
- Same hundreds, tens differ.
- Only ones differ.
- Equal.
- Same digits in another order.

## Example problems

| Problem | Answer |
| --- | --- |
| Compare: 482 ? 428 | > |
| Compare: 305 ? 350 | < |
| Compare: 617 ? 617 | = |
| Which is greater, 899 or 901? | 901 |

## Hints

For one of the examples. Follow this order: a way to start, a step, then the worked answer. Use the problem's own numbers.

1. Look at the hundreds first.
2. Same hundreds? Look at the tens. Then the ones.
3. 8 tens is more than 2 tens. 482 > 428.

## Likely wrong answers

Comparing the last digit first (899 looks bigger than 901); mixing up the signs.

## Prerequisites

- **2.NBT.A.4** in the game: 2.NBT.A.1. Source: 2.NBT.A.1.

## Widget

Comparison, radio.

## Depends on

Stories 0500-0506, 0530. In the 2.NBT lane, do one story at a time, in number order.

## Files likely touched

- `src/game/data/skills/2-nbt-a4.ts`
- `src/__tests__/2-nbt-a4.test.ts`
- `src/game/data/skills/nodes-2-nbt.ts`
- `src/game/scenes/math/comparison.ts`

## Acceptance criteria

- [ ] Each kind makes up at least 10% of problems.
- [ ] In at least 30% of unequal problems the smaller number has the bigger ones digit.
- [ ] The big digits do not touch the buttons. Three 16 px digits leave about 2 px at the current positions, so move them outwards.
- [ ] A test samples at least 1,000 problems. It works out the answer again from the question text alone, without the generator's own numbers, and checks the marked answer, the number range above, and that each radio or dropdown problem has exactly one right choice.
- [ ] `npx tsx qa/math-variants.ts 2.NBT.A.4` passes. A person or agent has looked at a screenshot of every variant in the running game: the text fits, reads well for a 5-8 year old, and the hint and wrong-answer screens are clear. The journal lists the image names.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
