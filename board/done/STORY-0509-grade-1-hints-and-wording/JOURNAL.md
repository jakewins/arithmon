# STORY-0509 Journal

## 2026-12-30: Implemented

- **1.OA.C.6 plus:** make a ten only when the sum is over 10 and both numbers are under 10, with the steps of the story. Otherwise: start at the bigger number and count up.
- **1.OA.C.6 minus:** go through ten when taking away crosses 10. Otherwise count back, or use the plus fact when more is taken away than is left. 14 - 14 has its own hint.
- **1.OA.C.6 number line:** picks the numbers again when the answer is 0.
- **1.NBT.C.4:** hints with tens and ones in words, no "regroup". 38 + 5: "Add the ones first: 8 + 5 = 13." / "13 is 1 ten and 3 ones. 3 tens and 1 ten is 4 tens." / "38 + 5 = 43. The answer is 43."
- **1.NBT.B.2:** "The first digit is tens. The next is ones."
- **K.OA.A.4:** "Start at 7. Count on: 8, 9, 10. How many is that?"
- **Line breaks:** `keepSumsTogether()` puts no-break spaces in sums and in "3 tens". The question and the hints use it, so it holds for every skill, also new ones.

### Evidence

- `1-oa-c6.test.ts`: 20,000 problems reach all 36 pairs with the make-a-ten hint. Every number in it is checked, and no other problem has the hint. 5,000 problems have no number line with the answer 0.
- `problems.test.ts`: 1,000 problems per skill, solved from the shown text. The check for false hints now also reads "9 needs 1 more to make 10", "13 is 3 more than 10", "13 is 1 ten and 3 ones" and "3 tens and 1 ten is 4 tens".
- `qa/local/0509-fit.ts`: 20,000 problems per skill wrapped at 28 characters: no line ends inside a sum (25,900 texts did before).
- `qa/math-variants.ts` now reports a line that ends inside a sum. It does so with `keepSumsTogether()` planted out. With it: 0 faults of 69. `qa/math-keys.ts`: PASS.
- Looked at every shape of hint of 1.OA.C.6, 1.NBT.C.4, 1.NBT.B.2 and K.OA.A.4 in the running game (`qa/local/hint-sheet.ts`).
- Looked at these pictures in `qa/screenshots/`, each also with `-hint` and `-wrong`: `math-1.OA.C.6-` `add-number-line`, `add-numeric-input`, `add-radio`, `subtract-number-line`, `subtract-numeric-input`, `subtract-radio`; `math-1.NBT.B.2-` `compose-numeric-input`, `tens_ones-dual-input`, `which_shows-radio`; `math-1.NBT.C.4-` `add_ones-numeric-input`, `add_ones-radio`, `add_tens-number-line`, `add_tens-numeric-input`, `add_tens-radio`; `math-K.OA.A.4-` `make_ten-numeric-input`, `make_ten-radio`.

## 2026-12-30: Review passed

- Own solver on the shown text, 20,000 problems for each changed skill: every answer is right, and each hint of 1.OA.C.6 and 1.NBT.C.4, done step by step, gives the answer.
- All 14 skills wrapped at 28 characters: no line is too long. Sums stay whole. Some last lines have one short word, such as "line.", as before.
- `qa/math-variants.ts`: 0 faults of 103, on the last of the three stories. `qa/math-keys.ts`: PASS. Looked at the pictures of the four skills with changed hints.
- Fixed in review: 5 + 5 said "Start at the bigger number: 5." Now it says "Start at 5."
