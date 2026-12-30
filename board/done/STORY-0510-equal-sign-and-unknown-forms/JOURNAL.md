# STORY-0510 Journal

## 2026-12-30: Implemented

- **1.OA.D.7:** six forms: number = number (10%), number = sum (10%), number = difference, sum = sum, sum = difference, difference = sum (20% each). False equations use real mistakes: "the answer comes next" (4 + 1 = 5 + 2), one off, plus read as minus or the reverse.
- The question is "Is this true or false?", without the word "equation". "True" stays first.
- **1.OA.D.8:** plus or minus, three unknowns, lone number left or right: 12 forms, equally often.
- **Hints:** "= means both sides are the same number.", then a way to start for this problem, then the end: "8 - 1 = 7. Both sides are 7. It is true." or "5 is not 7. It is false."
- `variant` now names the form, so `qa/math-variants.ts` shows each one.

### Evidence

- 60,000 problems of 1.OA.D.7: 60% have a minus, 49.9% are true. `1-oa-d7.test.ts` checks that each form is true in 45-55%, that all numbers and sides are 0-20, and the words of the last hint.
- Simple rules on 1.OA.D.7: "largest number on the right" is true in 48%, "lone number on one side" in 50%. "The right side starts with the left value" (5 = 5 + 2) is always false and holds for 14% of the problems: a child who sees this has worked out the left side and knows what = means. "The same numbers on both sides" is true in 81%, as in 5 + 2 = 2 + 5, which the standard names.
- `1-oa-d8.test.ts` finds exactly the 12 forms and puts the marked answer into each equation. The right answer holds each size rank in 21-32%.
- `problems.test.ts` solves 1,000 problems per skill from the shown text, and now finds false "It is true", "5 is not 7" and "Both sides are 7".
- `qa/math-variants.ts`: 0 faults of 36 for the two skills. Looked at each picture, also with `-hint`, `-list` and `-wrong`, and at every shape of hint for true and for false:
  - `math-1.OA.D.7-<form>-radio` and `-dropdown`, with the forms `number_and_number`, `number_and_sum`, `number_and_difference`, `sum_and_sum`, `sum_and_difference`, `difference_and_sum`.
  - `math-1.OA.D.8-<add|subtract>_missing_<first|second|result>_lone_<left|right>-numeric-input` and `-radio`.

## 2026-12-30: Review passed

- Own solver on the shown text, 20,000 problems for each skill: every answer is right, one choice is right, all numbers and sides are 0-20, and the hints lead to the answer.
- 100,000 problems of 1.OA.D.7: 60% have a minus, each form is true in 50-51%.
- The two patterns are fine. "The right side starts with the left value" (13.5%, always false) needs the left side worked out first, and is the mistake that the standard's example 4 + 1 = 5 + 2 is about. "The same numbers on both sides" (6.7%, true in 80%) is the standard's 5 + 2 = 2 + 5.
- All six forms and all 12 unknown forms are in grade 1: the standards name or include each one.
- Looked at the pictures of every form with hint, list and wrong answer.
