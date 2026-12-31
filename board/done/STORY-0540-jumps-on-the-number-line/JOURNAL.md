# STORY-0540 Journal

## 2026-12-30: Implemented

A new skill, "Jumps on the number line" (2.MD.B.6), after "Plus and minus to 100".

| Kind | Share | What he does |
| --- | --- | --- |
| "Place 35 on the number line." | 15% | Moves the marker. The jump from 0 grows with it, so the number is a length. |
| "Show 40 + 25 on the number line." | 25% | The marker starts at 40. Moves it, and sees the jump. |
| "Show 75 - 30 on the number line." | 25% | The same, to the left. |
| "How long is the jump?" from 0 | 10% | Reads a drawn jump, types a number. |
| "How long is the jump?" from another number | 15% | The same. |
| "Where does the jump land?" | 10% | The same. The place never has a label. |

- **Lines:** 0-20 with a mark for each 1 (30%), 0-50 (30%) and 0-100 (40%) with a mark for each 5. The marks are 10.8 px apart or more.
- **Left out:** 95 as a place to find, because the label 90 has no room on the long line. Also a minus with an answer that is the number taken away (50 - 25), because the hint would name it.
- **The jump** is an arc of 2 px above the line. The labels are below it and the number on the marker is above it. An arrow points at the landing place. `placeJump` works out its pixels.
- All answers are typed or placed. There are no choices, so `radio-helpers.test.ts` leaves this skill out.

### Hints

- **40 + 25:** Start at 40. Plus goes to the right. Each small mark is 5. / 25 is 20 + 5. First jump 20: 40 + 20. / 40 + 20 = 60. Now jump 5 more: 60 + 5. / 60 + 5 = 65. The answer is 65.
- **7 + 5 on the short line:** 5 is 3 + 2. First jump 3 to get to 10: 7 + 3.
- **Place 35:** Each small mark is 5. / Go to 30. Then 1 small mark more. / 30 + 5 = 35. The jump from 0 is 35 long.
- **A jump from 20 to 55:** Each small mark is 5. / The jump starts at 20. It lands at 55. First go to 50. / From 20 to 50 is 30. From 50 to 55 is 5. / 30 + 5 = 35. The answer is 35.

### When he first meets it

Median problem, and 10 to 90% of 300 players:

| Start | 97% right | 85% | 65% |
| --- | --- | --- | --- |
| New game | 60 (50-70) | **85 (62-105)** | 243 (141-409) |
| "Tens and ones" just passed | 35 (25-43) | 44 (29-65) | 130 (48-307) |
| All up to grade 1 passed | 18 (13-28) | 24 (15-41) | 57 (18-204) |
| All 33 other skills passed | 1 | 1 | 1 |

### Evidence

- `2-md-b6.test.ts`, 10,000 problems: the shares, all numbers on a mark, true hints that lead to the answer. `problems.test.ts` solves 1,000 from the text and the picture.
- `math-figure.test.ts`: all 420 jumps on the long line start and end at their marks, have no holes, and stay clear of the marks and labels.
- Six planted faults. Three were not found at first (a wrong first jump, a wrong length, an answer in the hint). Checks for them were added, and all six now fail.
- Mouse drag, touch drag, touch tap and keys, each for "place", "plus" and "minus", with SUBMIT pressed the same way: all 12 right, in Chromium with touch turned on.
- `qa/math-keys.ts`: all 40 cases pass.
- `qa/math-variants.ts 2.MD.B.6`: 0 of 6 have faults. The script now knows that a number line has labels while a hint is open. The skills that already had a number line have no faults either. Looked at the six kinds at 256 by 144, with every hint and a wrong answer, and at the skill screen. At 1024 by 600: `qa/screenshots/math-2.MD.B.6-` with `place`, `show_plus`, `show_minus`, `length`, `length_from_0` or `landing`.
- The limits of `skilltree.test.ts` hold with a longest wait of 80, with 34 and with all 37 skills.

## 2026-12-31: Review passed

The checks are in `QA.md`. **Changed in the review** (the examples under "Hints" above are from before):

- **No problem or hint has 90 or 95.** The label 90 has no room beside 100. Leaving the numbers out is simpler than a line that looks different from that of the older skills.
- **SUBMIT before the marker has moved does nothing**, as with an empty box. It was a wrong answer. Only for lines with a jump: there the start is never the answer.
- **The first hint says "Move the yellow marker."** Nothing told the player that the marker is what shows the answer.
- **The answer is only in the last hint.** Not "Now jump 5 more" when the answer is 5, "First go to 15" when it is 15, or "Count 3 small marks" from 0.
- "Go 1 small mark" from 0, without "more".

Six planted faults in the first and fourth point each made a test fail. `qa/math-keys.ts` has a case for SUBMIT without a move. `qa/math-variants.ts` no longer answers with the start.
