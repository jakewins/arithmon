# STORY-0541 QA

**Verdict: PASS, with one change in the review, see the journal** (2026-12-31, by a reviewer who did not build it)

| Fact | Result | Evidence |
| --- | --- | --- |
| Answers and hints | PASS | Own solver, 60,000 problems from the text: 0 faults. Every sum and "from 7 to 10 is 3" is true, and the answer is only in the last hint. One rare fault that this missed was found by the tests and fixed, then every pair of numbers up to 100 was checked |
| True to life | PASS | Smallest and largest size of all 19 things: car 11 to 17 feet, bus 30 to 45, snake 10 to 60 inches, worm 3 to 12. Growing things start at 2 |
| "How many feet shorter is the car?" | PASS, see remarks | 40% of the comparing stories, 8% of all. The first hint draws both and asks how far apart the ends are |
| Reading | PASS | 75 stories read, with hints. The words of the steps are those of "Stories to 100", because the code is the same |
| Text on the screen | PASS | The five kinds with all hints and a wrong answer at 256x144, one at 1024x576. `math-variants.ts`, with STORY-0542: 0 of 22 have faults |
| Skill screen | PASS | "Stories about length", "20 feet of rope. Cut 5. How many?" |
| Keys | PASS | With STORY-0542, 144 own cases: early, held and mashed Enter, corrected, all hints, slow page. `math-keys.ts`: all 41 cases |
| A whole battle | PASS | One, with a problem of this skill |
| Old saves | PASS | 12 saves through the Load screen: nothing lost, 36 skills |
| Older version | PASS | A new save loads in `main` with 34 skills, and back with 36. The two new skills then start again at 0 |
| When he meets it | PASS | Median problem, new game: 70 at 97% right, 104 at 85%, 379 at 65%. With grade 1 passed: 21, 29, 50. Never right after another new skill |

## Limits of STORY-0547 and 0550

Own simulation. 6,450 players in the first four rows, 300 or more in the next two, 200 in the last.

| | 36 skills | 37 | Limit |
| --- | --- | --- | --- |
| Kindergarten in the next 60 | 6.1% | 6.3% | 13% |
| All of Kindergarten again within 150 | 97.6% | **96.6%** | 95% |
| Missed skill back after more than 10 | 0.2% | 0.6% | 5% |
| ... after more than 30 | under 0.1% | under 0.1% | 0.5% |
| Grade 1 is hard: right, wrong in a row (median) | 51.6%, 7 | 51.6%, 7 | 48%, 9 |
| Strong OA, weak NBT: right | 62.6% | 62.5% | 55% |
| 97% right: longest wait | 118 | 122 | 170 |

## Remarks

- "Shorter" stays the hardest word here. A child may give the length of the car. That length is often a wrong choice, and the first hint makes the question clear.
- The lines break in the middle of a sentence, because "centimeters" makes them too long for one line each. The stories about money have one sentence a line.

- "Stories to 100" (2.OA.A.1) still has 100 - 90 with "100 is 10 tens" as a hint before the last, about once in 6,000 problems. Not changed.

## Not checked

- No child has read the stories, and no real phone was used.
