# STORY-0525: Three answer boxes

## Description

2.NBT.A.1 asks for hundreds, tens and ones. The dual-input widget has two boxes, fixed in its types.

## Standard

None directly. This is shared work that the skill stories need.

## What to build

1. Turn `dual-input` into `multi-input` with two or three boxes: `fields: { label: string; answer: number }[]`. Move both current users over and remove the old type.
2. Answers become `number[]`. Update `GradeResult` and `gradeProblem`.
3. The labels "hundreds", "tens", "ones" must fit: at 8 px a letter, "hundreds" is 64 px wide.
4. Tab, Left and Right move between boxes. Enter in a filled box that is not the last moves on; Enter in the last submits.

## Example problems

Use these to check the change.

| Problem | Answer |
| --- | --- |
| How many hundreds, tens and ones in 706? | 7, 0, 6 |
| How many tens and ones in 47? | 4, 7 |

## Depends on

Stories 0500-0506, 0513.

## Files likely touched

- `src/game/data/problems.ts`
- `src/game/scenes/math/dual-input.ts`
- `src/game/scenes/MathProblemScene.ts`
- `src/game/data/skills/k-nbt-a1.ts`
- `src/game/data/skills/1-nbt-b2.ts`
- `src/__tests__/skilltree.test.ts`

## Out of scope

More than three boxes.

## Acceptance criteria

- [x] Two boxes look as before (compare screenshots) and three fit, with labels that do not touch.
- [x] All boxes must be filled before submit. A 0 counts as filled.
- [x] The debug bridge accepts `7,0,6`.
- [x] For every skill this story touches, a test samples at least 1,000 problems, works out each answer again from the shown text, and checks the answer and the number range. The bulk test in `skill-generators.test.ts` passes for all nodes.
- [x] Screenshots from the running game show every widget and problem variant that this story touches. The text fits and reads well.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
