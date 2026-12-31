# STORY-0540 QA

**Verdict: PASS, with changes in the review, see the journal** (2026-12-31, by a reviewer who did not build it)

| Fact | Result | Evidence |
| --- | --- | --- |
| Answers and hints | PASS | Own solver, 60,000 problems from the text and the picture: 0 faults. All numbers are on a mark, and none is 90 or 95 |
| Clear what to do | PASS | To move: a yellow marker with its number, and now a hint that says so. To read: a blue jump with an arrow, and a box to type in |
| Start of a minus | PASS | The marker stands on the first number, and the hint says that minus goes to the left |
| A jump to 0 | PASS | No problem ends at 0. Moving the marker to 0 and past the end stays at 0 |
| SUBMIT without a move | PASS | Does nothing (changed) |
| Marker let go outside the line | PASS | With touch, above, below, past both ends and on SUBMIT: it stays at the last mark, sends nothing, and the next touch elsewhere does not move it |
| Marks and fingers | PASS, see remarks | Every mark tapped 4 px to the left and right of it: 126 of 126 right on each size |
| Older skills with a line or picture | PASS | 48 problems in 4 states, `main` and this branch: all 192 pictures are the same to the pixel |
| Text on the screen | PASS | The six kinds with every hint and a wrong answer at 256x144, two at 1280x720. `math-variants.ts`: 0 of 14 faults with STORY-0539, 0 of 30 in the five older skills with a line |
| Skill screen | PASS | "Jumps on the number line", "Show 40 + 25 on the line." |
| Keys | PASS | Own cases, with STORY-0539: arrows, there and back, early, held and mashed Enter, hints. `math-keys.ts`: all 41 cases |
| A whole battle | PASS | One with a jump to read, one with a marker to move |
| Old saves, older version | PASS | As in STORY-0539 |
| When he meets it | PASS | Median problem, new game: 59 at 97% right, 83 at 85%, 235 at 65%. With grade 1 passed: 18, 23, 52 |

## Limits of STORY-0547 and 0550

5,000 players in the first four rows, 1,000 in the next two, 200 in the last.

| | 34 skills | 37 | Limit |
| --- | --- | --- | --- |
| Kindergarten in the next 60 | 6.0% | 6.2% | 13% |
| All of Kindergarten again within 150 | 98.1% | **96.7%** | 95% |
| Missed skill back after more than 10 | 0.2% | 0.6% | 5% |
| ... after more than 30 | 0% | 0% | 0.5% |
| Grade 1 is hard: right, wrong in a row (median) | 51.5%, 7 | 51.6%, 7 | 48%, 9 |
| Strong OA, weak NBT: right | 62.3% | 62.6% | 55% |
| 97% right: longest wait | 114 | 122 | 170 |

The test takes 500 players. By luck alone it fails in 0.002% of the cases with 34 skills and in about 1.7% with 37. It has a seed, so it fails only after a change to the skills. With 1,000 players that would be 0.1%, for about 10 seconds more. Not changed.

## Remarks

- On a phone held upright (320 or 360 px wide) the game is 256 px wide, and the marks are 10.8 px apart, about 2 mm. A finger can hit the next one. The number on the marker shows it, and nothing is sent before SUBMIT. Held sideways (640 px) they are 21.6 px apart.
- A hint covers the line in the problems with a marker, as in the older skills.

## Not checked

- No child has played it, and no real phone was used: touch was simulated in Chromium.
