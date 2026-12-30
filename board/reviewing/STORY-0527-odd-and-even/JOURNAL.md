# STORY-0527 Journal

## 2026-12-30: Implemented

`2-oa-c3.ts`, "Odd and even numbers", opens after 1.OA.D.7:

- a picture of 1 to 20 objects: odd or even? (40%)
- a number from 1 to 20: odd or even? (25%)
- "Use the same number twice: 14 = ? + ?" (20%)
- "Which shows 14 as two equal groups?" (15%)

**Different from the story:** "8 = 4 + ?" is now "8 = ? + ?" with "Use the same number twice". In the story's form the answer is always the number that is already there, so a child could copy it.

**Shared changes**

- `problems.test.ts` lets two choices have the same value if the question asks for equal groups (5 + 7 and 6 + 6). The solver still finds exactly one right choice.
- The test of a new skill before unseen ones lists the later skills itself, so it does not need a change for each new skill.
- `qa/math-variants.ts` now finds the two faults that STORY-0513's review left. It fails if a picture object has no pixels, and if something solid covers a button while no hint or list is open. Planted: stars without pixels failed (25 objects cannot be seen), and a box over the buttons failed for each button under it.

### Evidence

- Solved from the shown text and the picture: 20,000 problems, none wrong, one right choice each, all hints true.
- `qa/math-variants.ts` for all 22 skills: 0 of 156 have faults. `qa/math-keys.ts`: PASS.
- Looked at `qa/screenshots/math-2.OA.C.3-` `picture-radio`, `number-radio`, `equal_groups-radio` and `same_number_twice-numeric-input`, each also with `-hint` and `-wrong`, and at all hints for 22 kinds of problem.
