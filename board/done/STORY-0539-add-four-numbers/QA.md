# STORY-0539 QA

**Verdict: PASS, with one word changed in the review** (2026-12-31, by a reviewer who did not build it)

| Fact | Result | Evidence |
| --- | --- | --- |
| Answers, choices and hints | PASS | Own solver, 60,000 problems: 0 faults. Each sum in the hints uses only numbers of the question, their parts, or sums from before. The answer is only in the last hint |
| Kinds | PASS | Three numbers 80%, four 20%. Two that make a ten 75%. Two pairs 5%. Over 99: 4.2%, at most 180 |
| Place of the right answer | PASS | Each of the four sizes in 21 to 28% of the radio problems of every kind |
| Reads well | PASS | Read 45 problems. 4 or 5 hints, 6 for four numbers, 8 in 4% |
| Text on the screen | PASS | The four kinds with every hint and a wrong answer at 256x144, one at 1280x720. `math-variants.ts`: 0 faults |
| Skill screen | PASS | "Add three or four numbers", "25 + 43 + 15 = ?". No 8 in it |
| Keys | PASS | Own cases, with STORY-0540: tapped, held, mashed, corrected, all hints, a page that hangs for 150 ms. `math-keys.ts`: all 41 cases |
| A whole battle | PASS | One recharge with this skill. The battle went on to its end |
| Old saves | PASS | 12 saves through the Load screen: no skill lost, and the skill screen agrees with the save |
| Older version | PASS | `main` with 32 skills loads a save with 34 and plays on. It drops the records of the two new skills when it saves. Back in the new version they start again |
| When he meets it | PASS | Median problem, new game: 70 at 97% right, 96 at 85%, 316 at 65%. With grade 1 passed: 31, 42, 180. Never right after another new skill |

## Not checked

- No child has played it.
