# STORY-0534 Journal

## 2026-12-30: Implemented

`2-nbt-b5.ts`, "Plus and minus to 100". In each kind, half of the problems make or open a ten.

- **Plus** (40%): "47 + 36 = ?". Both numbers have two digits and ones to add.
- **Minus** (35%): "82 - 47 = ?". In 3 of 10 only ones are taken away, such as "52 - 7 = ?": no skill before this one has that.
- **Missing number** (15% plus, 10% minus): "? + 28 = 64" on either side, and "82 - ? = 47". Not "? - 47 = 35".

What 1.NBT.C.4 (a plus with ones or with tens) and 1.NBT.C.6 (tens from tens) already ask does not come again.

### Hints

They think in tens and ones, on lines of 28 letters at most. The answer comes only in the last one.

| | 47 + 36 | 82 - 47 | ? + 28 = 64 |
| --- | --- | --- | --- |
| 1 | Add the tens: 40 + 30. Add the ones: 7 + 6. | Take away 4 tens. Then take away 7 ones. | Start at 28. Add tens, but stay under 64. |
| 2 | 40 + 30 = 70. 7 + 6 = 13. | 82 - 40 = 42. Now take away 7 more. | 28 + 30 = 58. 58 needs 6 more to make 64. |
| 3 | 13 is 1 ten and 3 ones. 70 + 13 = 83, so 47 + 36 = 83. | 42 - 2 = 40. 40 - 5 = 35, so 82 - 47 = 35. | 30 + 6 = 36, so 28 + 36 = 64. |

Minus takes the tens away first and then goes down to a ten, as he does up to 20 (1.OA.C.6). Digit by digit would lead to 2 - 7. "82 - ? = 47" starts with the plus fact.

### When he first sees it

It opens when 1.NBT.C.4, C.5, C.6 and 2.OA.B.2 are passed. Problems until the first one, median and 10 to 90% of 300 players:

| Start | 97% right | 85% right | 65% right |
| --- | --- | --- | --- |
| New game | 48 (41-56) | **66 (52-89)** | 164 (100-270) |
| "Tens and ones" just passed | 23 (17-28) | 28 (19-45) | 70 (28-147) |
| All up to grade 1 passed | 9 (7-12) | 10 (7-21) | 15 (9-76) |
| All 23 older skills passed | 1 | 1 | 1 |

### Evidence

- `2-nbt-b5.test.ts`: 10,000 problems. Each kind makes a ten in 40 to 60%, every hint is true and fits its lines, the answer is only in the last hint, and only a problem that makes or opens a ten speaks of it. `problems.test.ts` solves 1,000 from the shown text. Eleven planted faults each made a test fail.
- The slowest test of the file takes 0.5 s alone: 10,000 problems, as the story asks, with each different hint once.
- Radio, 60,000 problems: the right answer is the smallest to the largest of four in 25, 25, 25 and 25%. In 96% another choice has the same ones, so the ones alone do not give it away.
- `qa/math-variants.ts 2.NBT.B.5`: 0 of 8 have faults. Looked at all 24 pictures, `qa/screenshots/math-2.NBT.B.5-` `plus`, `minus`, `missing_in_plus` and `missing_in_minus`, `-numeric-input` and `-radio`, plain, `-hint` and `-wrong`, and at the skill screen (`skills-2-nbt-b5.png`): name, example and lines are clear.
- Records of 9, 19 and 23 passed skills load with nothing closed or changed. Not tried through the Load screen.
- The fixed limits of `skilltree.test.ts` hold with 24 skills.

## 2026-12-30: Review passed, with one hint made clearer

**Changed in review:** the second hint of "82 - 47" ended with "Now take away 7 more.", and the last one took away 2 and then 5 without a word about it. The second now says "Now take away 7 more: first 2, then 5." The other minus hints already gave their step.

- **Own solver** on 80,000 problems, from the shown text alone: every answer right, one right choice each, every step in the hints true. Each kind makes or opens a ten in 49 to 51%.
- **Choices:** the right one is the smallest to the largest in 25, 24, 25 and 25%. Real mistakes are offered often: the forgotten ten in 76%, the smaller digit taken from the bigger in 74%, a ten not opened in 53%, both numbers added for a missing one in 91%.
- **A guess rule to know of:** the number that shares its tens and its ones with most others is right in 80%, because the wrong ones are one or ten off. Fine for a first grader, who will not see it.
- **Pictures at 256 by 144:** each of the 11 kinds of hints with both widgets, each hint, wrong and right: 22 problems, 128 screenshots, no fault. Looked at 53.
- **When he first sees it,** median of 300 at 85%: 66 in a new game (69 with all 35 skills), 10 with all up to grade 1 passed.
- **Limits of STORY-0547** with 24 skills: struggling 51.7% right, 7 wrong in a row. One weak branch 58.1% or more, but 51.4% if its Kindergarten skills are weak too. Kindergarten 6.7%. Longest wait at 97%: 119. Never two new skills in a row.
- **Skill screen:** four lines from what it waits for, and the names fit on two lines.
- 12 saves with 19 skills through the real Load screen: nothing closed or changed.
