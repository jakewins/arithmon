# STORY-0538 QA

**Verdict: PASS, with one change to the hints in the review** (2026-12-30, by a reviewer who did not build it). All checks are from after the change and the rebase.

| Fact | Result | Evidence |
| --- | --- | --- |
| Answers, choices and hints | PASS | Own solver, 60,000 problems: 0 faults. It also checks what is left after a ten or hundred is taken apart, 19,756 times |
| Kinds | PASS | Four kinds of 22 to 23%, the hardest 10.2% together. Every problem has a new ten or hundred, or one to take apart |
| Place of the right answer | PASS | Each of the four sizes in 23 to 28% of the radio problems of every kind |
| Number of hints | PASS | 2 to 6. 7 in 0.8% and 8 in 0.2%: whole tens or hundreds, such as 800 - 277. 403 - 126 has 6 |
| Text on the screen | PASS | The six kinds with every hint and a wrong answer at 256x144, two of them (minus) also at 1280x720. At most 4 lines. `math-variants.ts`: 0 of 20 faults with STORY-0537 |
| Skill screen | PASS | "New tens and hundreds", "346 + 225 = ?", "Waits for: Plus and minus to 1000". No 8 in it |
| Keys, saves, older version | PASS | As in STORY-0537 |
| A whole battle | PASS | One recharge with this skill, won |
| At least two easier ones, both right, before the first | PASS | Simulated with 32 and 37 skills, four starts and up to five chances of a right answer, 80 or 400 players each: 0 exceptions |
| When he meets it | PASS | Median problem, new game: 67 at 97% right, 97 at 85%, 325 at 65%. With grade 1 passed: 28, 38, 176 |

## Limits of STORY-0547 and 0550, `MAX_WAIT` 80

5,000 players in the first four rows, 1,000 in the next two, 200 in the last.

| | 32 skills | 37 | Limit |
| --- | --- | --- | --- |
| Kindergarten in the next 60 | 5.9% | 6.3% | 13% |
| All of Kindergarten again within 150 | 98.2% | **97.0%** | 95% |
| Missed skill back after more than 10 | 0.4% | 0.3% | 5% |
| ... after more than 30 | 0% | 0.02% | 0.5% |
| Grade 1 is hard: right, wrong in a row (median) | 51.7%, 7 | 51.7%, 7 | 48%, 9 |
| Strong OA, weak NBT: right | 62.3% | 62.8% | 55% |
| 97% right: longest wait | 112 | 122 | 170 |

`skilltree.test.ts` passes with its seed and with 17 of 18 others. Seed 102 gave 474 of 500 players with all of Kindergarten again, and the test wants more than 475. The rule is inside the limit, but with 37 skills the room is small.

## Remarks

- When the answer has no ones, as in 430 + 70, the hint before the last says "Now there are 5 hundreds and no tens" (0.6% of the problems). STORY-0533 does the same.
- Some hints, such as "3 hundreds are left", only help after the one before them.

## Not checked

- No child has played it.
- Simulated players have the same chance for every problem of a kind.
