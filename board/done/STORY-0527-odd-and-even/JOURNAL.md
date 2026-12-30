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

## 2026-12-30: Review passed

- Own solver on 40,000 problems, from the shown text and picture alone: every answer right, one right choice, every number in the hints true. All 20 numbers of objects, all 20 numbers and all 10 doubles appear.
- Every size of every variant, for this story and STORY-0528, at 256 by 144, with each hint open and after a wrong answer: 158 problems, 780 screenshots. The objects were counted in the pixels: always all of them, none covered, and no text on another. Looked at 138 of the pictures.
- **Words:** clear for a first grader. The hints teach first (pairs, count by twos, equal groups) and give the answer only in the last one.
- **"8 = ? + ?":** he types one number. After 3, 5, 35 or 44 the game says "Not quite. It is 4." It does not say why. The hints do.
- **Tests:** both changes are sound. Two choices may share a value only where the question says "equal groups", and the solver demands one right choice there. Among the doubles the right one is the smallest in 36% and the largest in 37%, so size tells nothing.
- **"Odd" and "Even":** no other guess rule is needed. Half are odd, so one button is right half of the time, as for true and false in 1.OA.D.7.
- The checker finds my two planted faults: buttons under a cover, and objects without pixels.
- 12 saves with 19 skills, through the real Load screen: nothing closed or changed. Both skills are right on the skill screen.

**Limits of STORY-0547** with 22 skills and the simpler `waitOf` of STORY-0548: struggling 51.7% right, 7 wrong in a row. One weak branch 59.4% and 55.7%. Mastered: 7.3% Kindergarten. Longest wait at 97%: 105. A missed skill is back after 4 to 6 problems (median).

**Skill screen:** with 22 skills the map no longer fits and scrolls, and the arrow for "more below" hid most of a box. The up and down arrows now stand on the header and on the border of the window, in a commit of its own.
