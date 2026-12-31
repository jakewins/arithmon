# STORY-0543 QA

**Verdict: PASS** (2026-12-31, by a reviewer who did not build it). Also reviewed: the faster choice of skills (38f14e19) and "Stories to 100" without 100 - 90 (1d3fca24).

| Fact | Result | Evidence |
| --- | --- | --- |
| Answers and hints | PASS | Own solver, 120,000 problems from the text: 0 faults in answers, choices and hints. Numbers up to 99. No hint before the last names the answer, unless the question shows it |
| Reading | PASS | 100 problems read with all hints. The longest line has 29 characters, and the only words in a question are "Which is the same as" and "So" |
| The right choice by its looks | PASS, see remarks | Place: 22-28% each. Most like the others: 25%. Longest: 22-50% |
| Good for his age | PASS, all six kinds | See remarks for the hardest one |
| Stories to 100 | PASS | 400,000 stories: never 100 - 90. The stories with two steps do not have the fault either (300,000) |
| The faster choice of skills | PASS | 2,400 games, 960,000 problems, each with the rule of `main` and the new one from the same seed: all choices and all saved states are the same. With 3,553 loads of old or damaged saves, skills added in the middle, and problems without an answer. It takes about 60% of the time |
| Text on the screen | PASS | All kinds, each hint and a wrong answer at 256x144 and 1024x576. `math-variants.ts`: 0 of 12 have faults |
| Skill screen | PASS | "Why it works", "39 + 26 = 40 + ?", "0 of 37 complete" |
| Keys | PASS | `math-keys.ts` 1/3, 2/3 and 3/3: all 41 cases |
| A whole battle | PASS | One, with a problem of this skill |
| Old saves | PASS | 12 saves through the title screen: no good record is lost, 37 skills. Damaged records are repaired |
| Older version | PASS | A new save loads in `main` with 36 skills, and back with 37. The new skill then starts again at 0 |
| When he meets it | PASS | Median problem, new game: 62 at 97% right, 86 at 85%, 240 at 65%. With grade 1 passed: 22, 27, 64. Never right after another new skill |
| Tests | PASS | Two whole runs, 14 s each, 2062 tests. The three test files that depend on luck: 15 more runs, none failed |

## Limits of STORY-0547 and 0550

Own simulation. With 37 skills: 31,992 players in the first four rows, 2,666 in the next two, 1,332 in the last. With 36: 13,008, 1,084 and 542.

| | 36 skills | 37 | Limit |
| --- | --- | --- | --- |
| Kindergarten in the next 60 | 6.1% | 6.2% | 13% |
| All of Kindergarten again within 150 | 97.6% | **97.0%** | 95% |
| Missed skill back after more than 10 | 0.5% | 0.6% | 5% |
| ... after more than 30 | 0% | 0.02% | 0.5% |
| Grade 1 is hard: right, wrong in a row (median) | 51.6%, 7 | 51.6%, 7 | 48%, 9 |
| Strong OA, weak NBT: right | 62.6% | 62.7% | 55% |
| 97% right: longest wait (mean) | 119 | 122 | 170 |

## Remarks

- **near_fact is the hardest kind.** "You take away 1 less, so 1 more is left" turns the direction round. It is 15% of the skill, the numbers are small steps, and the first hint asks the right question. Keep it, and look at it first if he often misses this skill.
- **minus_in_parts** always has two minus signs in the right choice. A child who sees that still has to choose between two sums, by the tens.
- **put_back** shows its answer in the question. That is the idea of the kind: all of them are there again.

## Changed in the review

- `SKILLTREE.md` still spoke of planned stories and of 36 skills. No test or code speaks of planned skills any more.

## Not checked

- No child has tried the problems, and no real phone was used.
