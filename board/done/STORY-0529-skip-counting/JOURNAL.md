# STORY-0529 Journal

## 2026-12-30: Implemented

`2-nbt-a2.ts`, "Count to 1000", opens after 1.NBT.A.1 (count to 120). By ones, fives, tens and hundreds, 25% each. Half ask for the next number ("Count by fives: 135, 140, 145, ?"), and half for one in the middle ("Which number is missing?"), where he must find the step himself.

- By ones, fives and tens, half of the answers are the first number of a new hundred. 1000 is the answer in 3.8%.
- The number before the missing one is always there, and two known numbers are always next to each other.
- Hints: "Look at 970 and 980. How much more is 980?", then "Each number is 10 more. 90 and 10 more is 100.", then "990 and 10 more is 1000."
- Wrong choices: the old hundred again (600 after 690), one wrong step, and other steps of the right size. With more wrong steps the right number was often the only round one. That is now 5.5% when he counts by hundreds, and never else.
- 6100 after 690, from the story, is never a choice: it is over 1000.

### Evidence

- 20,000 problems solved from the shown text: none wrong, one right choice each, all hints true. The right answer is the smallest to the largest of four in 22, 24, 26 and 28%.
- `qa/math-variants.ts` for this skill, 1.NBT.A.1 and the other three of grade 2: no faults. `qa/math-keys.ts`: PASS.
- Looked at `qa/screenshots/math-2.NBT.A.2-` `ones`, `fives`, `tens` and `hundreds`, each `_next` and `_missing`, `-numeric-input` and `-radio`, also with `-hint` and `-wrong`, and at the skill screen: name and example fit.
- Five saves from the game load with nothing closed or changed. The limits of STORY-0547 hold with 23 skills.

### When he first sees it

Median problem, at 85% right (250 players): new game 30, 1.NBT.B.2 just open 1, middle of grade 1 9, all 19 older skills passed 5.

**To decide:** in a new game it comes at the same time as "Tens and ones" (1.NBT.B.2), because it only needs counting to 120. The plan says so. If counting by hundreds is too early there, 1.NBT.B.2 can become a prerequisite.

## 2026-12-30: Review passed, now after "Tens and ones"

**Changed in review:** the prerequisite is 1.NBT.B.2 instead of 1.NBT.A.1, as decided. 1.NBT.B.2 needs 1.NBT.A.1 itself, so naming both would change nothing.

Median problem where he first sees it, 250 players:

| Start | Right | Before | Now |
| --- | --- | --- | --- |
| New game | 85% | 31 | 45 |
| New game | 65% | 54 | 73 |
| 1.NBT.B.2 just open | 85% | 7 | 17 |
| All 19 older skills passed | 85% | 5 | 5 |

- Own solver on 60,000 problems, from the shown text alone: every answer right, one right choice each, every number in the hints true. The right choice is the smallest to the largest in 23, 24, 26 and 27%.
- All 8 variants with both widgets at 256 by 144, longest text and 1000 as the answer, each hint, wrong and right: 24 problems, 144 screenshots, no fault. Looked at 84. 1000 fits the box, typed with the keys, and is marked right.
- **Words:** clear. The hints ask for the step, name it, and give the answer last. Only from 90 to 100 does the second hint already say 100.
- Skill screen: one line from "Tens and ones", none crosses. "Waits for: Tens and ones".
- 12 saves with 19 skills through the real Load screen: nothing closed or changed. `qa/math-variants.ts` for this skill and `qa/math-keys.ts` pass.
