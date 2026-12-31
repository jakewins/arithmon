# STORY-0539 Journal

## 2026-12-30: Implemented

A new skill, "Add three or four numbers" (2.NBT.B.6), after "Plus and minus to 1000".

**One skill, not two.** Every step is a sum that he knows from "Plus and minus to 100", and the hard kind is rare. So the first problem is seldom a steep one.

| Kind | Share | Example |
| --- | --- | --- |
| Three numbers, two make a round ten | 55% | 25 + 43 + 15 |
| Three others, at most one new ten | 25% | 30 + 21 + 14 |
| Four numbers, two make a round ten | 15% | 17 + 12 + 33 + 11 |
| Four numbers, two pairs, total to 190 | 5% | 25 + 43 + 15 + 37 |

- The two that make a round ten stand anywhere, so there is an order to find.
- **Wrong choices:** a new ten forgotten, a number left out, one ten too many.

### Hints

25 + 43 + 15:

1. You can add in any order. Look for ones that make 10.
2. 5 and 5 make 10. So first add these two: 25 + 15.
3. 20 + 10 = 30. The ones make 10 more: 30 + 10 = 40.
4. 25 + 15 = 40. Now add 43: 40 + 43.
5. 40 + 43 = 83. The answer is 83.

30 + 21 + 14: first all tens, then all ones, then both. A new hundred has the words of STORY-0538: "That is a new hundred. Now there are 1 hundred and 2 tens."

### When he first meets it

Median problem, and 10 to 90% of 300 players, with STORY-0540 in the game:

| Start | 97% right | 85% | 65% |
| --- | --- | --- | --- |
| New game | 70 (64-77) | **102 (81-123)** | 328 (202-546) |
| "Tens and ones" just passed | 45 (38-53) | 60 (44-83) | 245 (127-450) |
| All up to grade 1 passed | 31 (28-36) | 42 (32-57) | 177 (63-370) |
| All 33 other skills passed | 1 | 1 | 1 |

### Evidence

- `2-nbt-b6.test.ts`, 10,000 problems: the shares, and the hints. Each sum in the hints may use only numbers of the question, their tens and ones, and sums from before. `problems.test.ts` solves 1,000 from the shown text. `falseStatements` now also checks "5 and 5 make 10".
- Nine planted faults. One was not found at first (wrong tens in the new hundred). A check for it was added, and it now fails.
- Radio, 60,000 problems: each rank of the right answer has 23-27% in every kind.
- `qa/math-variants.ts 2.NBT.B.6`: 0 of 8 have faults. The longest question is one line. Looked at the four kinds, typed and picked, at 256 by 144 with every hint and a wrong answer, and at the skill screen. At 1024 by 600: `qa/screenshots/math-2.NBT.B.6-` with `three`, `three_with_pair`, `four_with_pair` or `four_with_two_pairs`.

## 2026-12-31: Review passed

The checks are in `QA.md`. **Changed in the review:** "Now there is 1 hundred and 2 tens", not "are". The words are shared with STORY-0538, where there are always 2 hundreds or more. `textFaults` now finds "there are 1" also inside a sentence. 8,000 problems of each of the 34 skills have no other fault of that kind.
