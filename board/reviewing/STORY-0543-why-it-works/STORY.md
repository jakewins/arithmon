# STORY-0543: Which way works?

## Description

Add 2.NBT.B.9 to the skill tree: a generator, a node in `nodes-2-nbt.ts`, and a test.

The standard says "explain". The game cannot grade an explanation, so this practises picking a step that is true and shows the reason in the hint. The table marks it partial.

## Standard

> **2.NBT.B.9**: Explain why addition and subtraction strategies work, using place value and the properties of operations.
>
> In the standards PDF, not in the graph: Explanations may be supported by drawings or objects.

From the Learning Commons Knowledge Graph v1.18.0 (CC BY 4.0). See `board/math/SKILLTREE.md`.

## Numbers and problem types

**Numbers:** Numbers to 100.

- Which one is the same? Split into tens and ones.
- Make a friendly number: 38 + 27 = 40 + ?
- Take away too much, then give back: 64 - 29 = 64 - 30 + ?
- Check minus with plus.

## Example problems

| Problem | Answer |
| --- | --- |
| 38 + 27 = 40 + ? | 25 |
| 64 - 29 = 64 - 30 + ? | 1 |
| Which is the same as 46 + 23? | 40 + 20 + 9 |
| 52 - 17 = 35. So 35 + 17 = ? | 52 |

## Hints

For one of the examples. Follow this order: a way to start, a step, then the worked answer. Use the problem's own numbers.

1. 38 needs 2 more to make 40.
2. Take the 2 from 27. That leaves 25.
3. 38 + 27 = 40 + 25.

## Likely wrong answers

Changing one number without the other (40 + 27); giving back the wrong way (-1); dropping the ones.

## Prerequisites

- **2.NBT.B.9** in the game: 1.OA.B.3, 1.OA.B.4, 2.NBT.B.5. Source: 1.OA.B.3, 1.OA.B.4. The source links are 1.OA.B.3 and B.4. 2.NBT.B.5 is ours, because our problems use two-digit numbers.

## Widget

Radio, numeric input.

## Depends on

Stories 0500-0506, 0521, 0534. In the 2.NBT lane, do one story at a time, in number order.

## Files likely touched

- `src/game/data/skills/2-nbt-b9.ts`
- `src/__tests__/2-nbt-b9.test.ts`
- `src/game/data/skills/nodes-2-nbt.ts`

## Acceptance criteria

- [x] In "which is the same" exactly one choice has the right value.
- [x] The last hint says why it works, not only the answer.
- [x] A test samples at least 1,000 problems. It works out the answer again from the question text alone, without the generator's own numbers, and checks the marked answer, the number range above, and that each radio or dropdown problem has exactly one right choice.
- [ ] `npx tsx qa/math-variants.ts 2.NBT.B.9` passes. A person or agent has looked at a screenshot of every variant in the running game: the text fits, reads well for a 5-8 year old, and the hint and wrong-answer screens are clear. The journal lists the image names.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
