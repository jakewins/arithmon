# STORY-0528 Journal

## 2026-12-30: Implemented

`2-oa-c4.ts`, "Add equal rows", opens after 1.OA.D.7:

- "How many stars?" with 1 to 5 rows and columns, mostly 2 or more (45%)
- "Which adds up the rows?" with a picture (30%)
- "There are 5 rows. Each row has 2 stars. How many stars?" (25%)

The hints say to count one row, then to add that number for each row, then "4, 8, 12. 4 + 4 + 4 = 12".

A wrong sum never has the right total, so the sum of the columns is never there. The right total is the smallest to the largest of the four sums in 20, 26, 26 and 28%.

### Evidence

- Solved from the shown text and the picture: 20,000 problems, none wrong, one right choice each, all hints true.
- `qa/math-variants.ts` for all 22 skills: 0 of 156 have faults, with 5 rows of 5 over an answer box, beside numbers and beside "5 + 5 + 5 + 5 + 5".
- Looked at `qa/screenshots/math-2.OA.C.4-` `picture_total` and `rows_in_words`, `-numeric-input` and `-radio`, and `picture_sum-radio`, each also with `-hint` and `-wrong`, and at all hints for 49 kinds of problem. Both new skills on the skill screen: the texts fit.
- The limits of STORY-0547 hold with 22 skills.
- Five saves from the game, with 19 skills, load with nothing closed or changed. So do 57,960 simulated records of `main`.

### How much is new at once (with 2.OA.C.3)

Median of 400 players. "First" is the number of problems until each of the two new skills comes.

| Save                   | First, 85% right | First, 65% right | New skills in a row, `main` → now | In 10 problems, `main` → now |
| ---------------------- | ---------------- | ---------------- | --------------------------------- | ---------------------------- |
| New game               | 41               | 86               | 4 → 4                             | 6 → 7                        |
| 1.NBT.B.2 just open    | 13               | 29               | 4 → 4                             | 7 → 7                        |
| Middle of grade 1      | 21               | 33               | 5 → 5                             | 5 → 5                        |
| All 19 skills passed   | 2                | 2                | 1 → 3                             | 1 → 3                        |
