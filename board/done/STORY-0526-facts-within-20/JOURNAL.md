# STORY-0526 Journal

## 2026-12-30: Implemented

`2-oa-b2.ts`, the first grade 2 skill: plus facts (40%), minus facts (35%) and a missing number in a plus fact (25%, on either side of the plus). All 100 pairs of one-digit numbers. 70% have a total over 10, 3% have a zero.

No timer. The hints are two or three short ones with strategies from 1.OA.C.6:

- one apart: the double ("7 + 7 = 14. 8 is 1 more than 7.")
- total over 10: make ten ("9 needs 1 more to make 10. Take it from the 6.")
- minus: the plus fact, then up to ten and on ("8 needs 2 more to make 10. 10 needs 3 more to make 13.")
- small facts: fingers, count up or count back

### When he first sees it

It opens when 1.OA.C.6 is passed: two right answers in a row, not mastery of all of grade 1. Problems until the first one (median, and 10 to 90% of 2,000 to 3,000 players):

| | 97% right | 85% right | 65% right |
| --- | --- | --- | --- |
| New game | 22 (20-30) | **31 (22-47)** | 60 (35-107) |

From a save, at 85% right: 25 (start), 12 (1.NBT.B.2 closed), 4 (1.NBT.B.2 open), 4 (middle of grade 1), 1 (nearly done).

### Evidence

- `2-oa-b2.test.ts`: all 100 pairs and no others, the share over 10, and in 20,000 problems each hint true, one line per line, and with the answer at the end. `problems.test.ts` and a local run of 20,000 solve it from the shown text.
- Radio: the right answer is the smallest to the largest of four in 27, 25, 24 and 23%.
- `qa/math-variants.ts`: 0 faults of 147 for all 20 skills. `qa/math-keys.ts`: PASS. Looked at `qa/screenshots/math-2.OA.B.2-` `plus`, `minus` and `missing`, `-numeric-input` and `-radio`, all also with `-hint` and `-wrong`, and at 15 kinds of hints.
- Fifteen saves from the game and 57,960 simulated records load with nothing closed or changed.
- 1,003 tests passed three times in a row.
- The fixed limits of STORY-0547 hold with 20 skills: struggling 51.3% right, 7 wrong in a row, one weak branch 57.6%.

Share of the next 60 problems, 19 skills on `main` → now with STORY-0547 (new skill in brackets):

| Save | Kindergarten, 85% right | Kindergarten, 65% right |
| --- | --- | --- |
| start | 21 → 20% (6%) | 39 → 40% (3%) |
| 1.NBT.B.2 still closed | 18 → 16% (7%) | 33 → 34% (5%) |
| 1.NBT.B.2 just open | 8 → 6% (9%) | 18 → 20% (7%) |
| middle of grade 1 | 7 → 7% (9%) | 17 → 20% (7%) |
| nearly done | 14 → 12% (11%) | 22 → 22% (9%) |

### For the next skill

The test "shows new skills to a player with 80% right as soon as before" allows 80 problems until all skills were seen. It is 73 with 20 skills, and each new skill adds a few. That number grows with the tree and is not one of the fixed limits.

## 2026-12-30: Review passed

- Own solver on 60,000 problems, from the shown text alone: every answer right, one right choice, all 100 pairs, 70.2% over 10. Every number in every hint is true, and no line is longer than 27 characters. Nothing speaks of speed or time.
- It is not a copy of 1.OA.C.6: there, 14% of the problems are one-digit facts over 10, here 70%. The missing number is not in 1.OA.C.6.
- 12 saves from `main` load with nothing changed or closed. The skill opens in the seven that passed 1.OA.C.6. The save slots do not mix.
- `qa/math-variants.ts` for all 20 skills: no faults. `qa/math-keys.ts` and `qa/combat-recharge-math.ts`: PASS. Looked at all 18 pictures.
- The test in "For the next skill" no longer grows: see STORY-0547.

Small, not done: "11 - 2" gets the plus fact and "2 needs 8 more to make 10". Counting back 2 is easier, as the hint does up to 10.
