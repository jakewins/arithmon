# STORY-0521 Journal

## 2026-12-30: Implemented

`1-oa-b3.ts` has four kinds of problems, equally often. No minus sign anywhere.

- **Turn round:** "8 + 3 = 11. So 3 + 8 = ?" In half of them one of the two parts is missing ("So 3 + ? = 11"), so that copying the number after "=" is not always right.
- **Make a ten:** "5 + 7 + 5 = 10 + ?" or "5 + 7 + 5 = ?" The pair can stand in any two places.
- **Add the last two:** "2 + 6 + 4 = 2 + ?" The answer is 10 in 40% of them. If it always was, a child could type 10 without a look at the numbers. The others have sums of 3-9, with the hint "Add the other two numbers."
- **Which is the same:** two numbers ("9 + 4"), or three ("10 + 2"). Wrong sums use a number of the question, or 10 and a wrong number.

1.OA.C.6 now also needs 1.OA.B.3.

### Evidence

- `1-oa-b3.test.ts`: no minus and no names of the properties, shares of the variants, a pair that makes ten when the hint says so, and one choice with the right total. `problems.test.ts` solves 1,000 problems from the shown text.
- Radio: the right answer is the smallest to the largest of four in 22, 24, 26 and 28%; 18-33% within one variant.
- `qa/math-variants.ts 1.OA.B.3`: 0 faults of 12. Looked at `qa/screenshots/math-1.OA.B.3-` `turn_round_sum`, `turn_round_part`, `make_ten_total`, `make_ten_rest`, `add_last_two` (each `-numeric-input` and `-radio`), `same_sum_two-radio` and `same_sum_three-radio`, all also with `-hint` and `-wrong`, and at every set of hints.
- The five saves of STORY-0520 load with all records, the counter and every open skill the same.
- The test for enough easy problems had a limit of 22.5% Kindergarten for a struggling player. That was the old rule with 14 skills. With 16 skills the old rule gives 20.5% and the game 22.3% (1,500 simulated players), so the limit is now 20.5%. The longest run without an easy problem is 17 (old rule 26).

## 2026-12-30: Review passed

- Own solver on the shown text, 20,000 problems: every answer is right, one choice is right, no sum is over 20, and all hints are true.
- The missing-part forms are in 1.OA.B.3: "2 + 6 + 4 = 2 + ?" is the standard's own example with a gap. All questions fit on two lines.
- Rules without thinking (type 10, copy the number after "=", the largest number, add all numbers) give the answer in at most 19%. In "Which is the same as 4 + 9?" the choice with both numbers is right in 92%, but that is what the skill teaches.
- The limit for a struggling player: the rules from before STORY-0502 give 20.5% Kindergarten with these 16 skills, the game 22.3%. The share did drop, from 25% with 14 skills, because more grade 1 skills share the turns. Such a player still gets 50% right (51% before), and more if the new skills are easier for them than the rest of grade 1.
