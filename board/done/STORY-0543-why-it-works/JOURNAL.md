# STORY-0543 Journal

## 2026-12-31: Implemented

A new skill, "Why it works" (2.NBT.B.9), after "Add in any order", "Find what to add" and "Plus and minus to 100". It is the last planned skill: the game now has 37.

Is there a form that is good for a first grader? Yes, if the reason is not in the question. He sees only numbers, "Which is the same as" and "So", all known from "Add in any order". The reason is in the last hint.

| Kind | Share | Example | Reason in the last hint |
| --- | --- | --- | --- |
| tens_first | 22% | Which is the same as 46 + 23? (60 + 9) | No tens or ones are lost |
| minus_in_parts | 18% | Which is the same as 64 - 23? (64 - 20 - 3) | 20 and 3 make 23 |
| round_ten | 25% | 38 + 27 = 40 + ? | The 2 only moved over |
| near_fact | 15% | 64 - 30 = 34. So 64 - 29 = ? | You take away 1 less, so 1 more is left |
| put_back, take_back | 20% | 52 - 17 = 35. So 35 + 17 = ? | All 52 are there again |

- **The choices of the first two kinds** come from two parts, each right or wrong: 64 - 20 - 3, 64 - 20 + 3, 64 - 2 - 3, 64 - 2 + 3. So he compares two things by looking. With other wrong sums, the right one was in about 80% the one most like the others.
- **All wrong choices have another value.** None is a true but slower way.
- **near_fact replaces 64 - 29 = 64 - 30 + ?** of the story. There the answer is always 1 or 2, and plus and minus stand in one line. 40% of these go the other way (64 - 31), so "one more" is not always right.
- **Left out:** "Which way is easier?", because the others would be right too, and three numbers in any order, which "Add three or four numbers" has.
- `_plannedSkills.ts` is gone, because no skill is only planned any more. The tests ran twice with the same skills.

### Limits with 37 skills

Own simulation with the game's skill tree: 4,000 players for Kindergarten, 400 for the hard cases, 200 for the longest wait.

| | 36 skills | 37 | Limit |
| --- | --- | --- | --- |
| Kindergarten in the next 60 | 6.1% | 6.0% | 13% |
| All of Kindergarten again within 150 | 97.7% | 97.0% | 95% |
| Missed skill back after more than 10 | 0.4% | 0.5% | 5% |
| ... after more than 30 | 0% | 0.05% | 0.5% |
| Grade 1 is hard: right, wrong in a row (median) | 51.7%, 7 | 51.5%, 7 | 48%, 9 |
| Strong OA, weak NBT: right | 62.5% | 62.7% | 55% |
| 97% right: longest wait | 119 | 122 | 170 |

He meets it at problem 63, 88 or 245 of a new game (median at 97%, 85% and 65% right), and 22, 27 or 65 after a save with grade 1 passed.

### Checks

- The test works out the answer and the numbers of each hint again from the shown text.
- `qa/math-variants.ts 2.NBT.B.9`: 0 of 12 have layout faults. All pictures were looked at (`qa/screenshots/math-2.NBT.B.9-*.png`), and also the skill screen.
- A whole battle with a problem of this skill, 12 older saves through the Load screen (nothing lost), and `qa/math-keys.ts 1/3` pass.
- A child has not tried the problems yet.
- Eight faults put into the generator on purpose were all found by the tests.

## 2026-12-31: Review passed

All facts are in [QA.md](QA.md). All six kinds stay. Changed: two sentences in `SKILLTREE.md` that still spoke of planned stories and 36 skills.
