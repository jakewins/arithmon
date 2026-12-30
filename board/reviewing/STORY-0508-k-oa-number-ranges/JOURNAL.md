# STORY-0508 Journal

## 2026-12-30: Implemented

- K.OA.A.5 and K.OA.A.2 pick evenly over all pairs in the range. 8% of the problems have a 0, on either side of plus, or as the number to take away. 0 + 0 and 0 - 0 never appear.
- K.OA.A.4 gives 1-9, so the answer is 1-9. It has the three hints of the story.
- Skill ids and `skilltree.ts` did not change, so progress in old saves holds.

### Evidence

| 50,000 problems | Before | After |
| --- | --- | --- |
| K.OA.A.5 with a 0 | 37.6% | 8.3% |
| K.OA.A.2 with a 0 | 24.7% | 8.0% |

- The numbers before are higher than in the story (25% and 16%), counted from the shown question.
- New tests: 5,000 problems per skill have at most 10% zeros, 0 stands on both sides of plus, and every other pair appears about equally often (10 sums and 15 differences within 5, 45 and 55 within 10). K.OA.A.4 gives all answers from 1 to 9 and no other.
- `problems.test.ts` solves 1,000 problems per skill from the shown text alone and checks the marked answer, the range and one right choice.
- Of four sizes, the right answer holds each rank in 18-34% of the problems.
- `qa/math-variants.ts` for all 14 skills: 0 faults of 69. `qa/math-keys.ts`: PASS.
- Looked at these pictures in `qa/screenshots/`, each also with `-hint` and `-wrong`: `math-K.OA.A.5-add-numeric-input`, `math-K.OA.A.5-add-radio`, `math-K.OA.A.5-subtract-numeric-input`, `math-K.OA.A.5-subtract-radio`, `math-K.OA.A.2-add-numeric-input`, `math-K.OA.A.2-add-radio`, `math-K.OA.A.2-subtract-numeric-input`, `math-K.OA.A.2-subtract-radio`, `math-K.OA.A.4-make_ten-numeric-input`, `math-K.OA.A.4-make_ten-radio`.
