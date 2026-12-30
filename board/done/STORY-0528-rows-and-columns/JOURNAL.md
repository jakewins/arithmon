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

## 2026-12-30: Review passed

- Own solver on 40,000 problems, from the shown text and picture alone: every answer right, one sum with the right total, no line over 27 characters. All 25 sizes appear in the pictures, and all 16 from 2 by 2 in words and sums.
- Pictures, saves, checker, limits and skill screen: see the review of STORY-0527, which covers both.
- **Words:** clear. "Draw one row" is a good first hint for the rows in words, and "4, 8, 12" shows how to add up.
- The right sum is the smallest to the largest in 20, 26, 26 and 28%. A child who only counts one row and picks a sum with that number is right in 57%, who only counts the rows in 44%. Both are real first steps, so that is fine.

**Three new skills at once,** in a save where all 19 are passed: fine. It happens once, to a player who knows all the rest. If he gets 60% of the new ones right and 85% of the others, he has 7.0 right in the first 10 problems, not 7.8 as with one new skill. If all planned skills came at once it would be five in a row, so then a limit is worth a story.
