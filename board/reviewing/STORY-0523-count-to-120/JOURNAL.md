# STORY-0523 Journal

## 2026-12-30: Implemented

`1-nbt-a1.ts` shows four numbers in a row with one missing.

- **Count by ones** (25%): 97, 98, 99, ?
- **Which number is missing?** (30%): the first (what comes before), the second or the third.
- **Count back by ones** (25%): 112, 111, 110, ?
- **Count by tens** (20%): 90, 100, ?, 120, from any ten.

Half of the rows by ones go over 100, and in half the missing number is at the step to a new ten. No row starts under 10. 1.NBT.B.2 now also needs 1.NBT.A.1.

The likely mistakes 200 and 1010 after 109 are not choices, because no number may be over 120. The choices are one ten off, a near number, and both (116: 106, 115, 105), so that no digit gives the answer away. A choice is never a number from the row.

### Evidence

- `1-nbt-a1.test.ts`: share over 100 (49%), nothing over 120, the four variants, the steps over to 100, 110 and 120, the choices and the hints. `problems.test.ts` solves 1,000 problems from the shown text.
- Radio: the right answer is the smallest to the largest of four in 15, 22, 28 and 35%. Known weak point: with tens it is the largest in 47%, because the row often ends at 110 or 120. That is 6% of the problems.
- `qa/math-variants.ts 1.NBT.A.1`: 0 faults of 8. Looked at `qa/screenshots/math-1.NBT.A.1-` `next`, `missing`, `back` and `by_tens`, `-numeric-input` and `-radio`, all also with `-hint` and `-wrong`, and at all seven sets of hints. After that two hints became shorter ("After 109 a new ten starts.").
- Five saves from the game as on `main` load with nothing closed or changed. The skill starts passed if 1.NBT.B.2 was open. The mix of problems is in the journal of STORY-0524.
- The struggling player's limit in `skilltree.test.ts` is 19.5% now: what the old rules give with 18 skills.
