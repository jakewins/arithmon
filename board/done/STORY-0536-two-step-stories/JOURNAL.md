# STORY-0536 Journal

## 2026-12-30: Implemented

A new skill, "Stories with two steps". There are five kinds, a fifth each:

| Kind | Example |
| --- | --- |
| `two_add_take` | Lily had 29 stickers. Lily got 20 more. Then Lily gave away 10. How many stickers does Lily have now? |
| `two_take_add` | Kim had 62 stickers. Kim gave away 30 of them. Then Kim got 18 more. How many stickers does Kim have now? |
| `two_groups_take` | There were 32 white and 16 black birds on a beach. Then 20 flew away. How many birds are there now? |
| `two_more_total` | Omar has 29 stickers. Kim has 5 more than Omar. How many stickers do they have in all? |
| `two_fewer_total` | Omar has 25 stickers. Kim has 6 fewer than Omar. How many stickers do they have in all? |

- **Text:** the steps come in the order in which they happen, with "Then" before the second. There is no number that he doesn't need, and at most five lines. "Then Lily gave away 10", not "10 of them", which could be 10 of the 20 she just got.
- **Numbers:** 2 to 100, also after the first step, and the first number is over 20. One of the two changes is easy: a few ones, or 10, 20 or 30. The second step never undoes the first.
- **Wrong choices:** the value after the first step is always there. Then the wrong sign in one of the steps, or a ten too many or too few.

### Hints

The first hint tells only the first step. For "Omar has 29 stickers. Kim has 5 more than Omar.":

1. There are two steps. First find what Kim has: 29 + 5.
2. Add the ones: 9 + 5.
3. 14 is 1 ten and 4 ones. 20 + 14 = 34. Then add what Omar has: 34 + 29.
4. Add the tens: 30 + 20. Add the ones: 4 + 9.
5. 13 is 1 ten and 3 ones. 50 + 13 = 63. The answer is 63.

### A skill of its own

The first version put these stories into 2.OA.A.1, as a third of its problems. In one game of three the very first story within 100 then had two steps. The coordinator found that too steep for a first grader. So now:

- 2.OA.A.1 is as on `main`: with the same random numbers, 50,000 of 50,000 problems are the same. Its test is the one on `main`.
- The new skill is `2.OA.A.1-two-steps` in the save. No standard has a hyphen, and the grade still comes first. The game never reads a standard out of an id; only tests and tools look at the first letters. Nothing had to change for it but the list of largest numbers in `problems.test.ts`.
- It waits for "Stories to 100", "Stories with 3 numbers" (1.OA.A.2) and "Plus and minus to 100" (2.NBT.B.5), because each step can have a new ten.
- The game will have 36 skills in the end and not 35. `SKILLTREE.md` and `SEQUENCE.md` say so, with the reason.

### When he first sees them

Median problem, and 10 to 90% of 300 players:

| Start | First story in one step, 85% right | First with two steps, 97% | 85% | 65% |
| --- | --- | --- | --- | --- |
| New game | 85 | 67 (60-78) | **103 (82-131)** | 337 (206-551) |
| "Tens and ones" just passed | 45 | 42 (35-50) | 66 (45-95) | 269 (140-455) |
| All up to grade 1 passed | 3 | 18 (15-27) | 25 (16-47) | 99 (26-243) |
| All 29 other skills passed | passed before | 1 | 1 | 1 |

At least two stories in one step always come before it, both right (to pass the skill), and it comes 4 or more problems after the first of them. At 65% right the median is 4 or 5 stories.

### The limits of STORY-0547

They hold with the 30 skills of the game. With all 36 planned ones, a skill that he knew and then missed comes back too late for more than 5% of the players, with or without this skill. That is STORY-0550.

### Evidence

- `2-oa-a1-two-steps.test.ts`: the share of each kind, the first hint, the value after the first step among the choices, and that both steps are needed. `word-problems.test.ts` goes through every thing and verb in each kind: five lines at most, and solved from the text. `problems.test.ts` solves 1,000 from the shown text. Seven planted faults each made a test fail.
- Radio, 60,000 problems: the right answer is the smallest to the largest of four in 13, 34, 33 and 20%. It is uneven because the value after the first step is always there: the answer is never the largest if something is taken away last, and never the smallest if something is added last.
- `qa/math-variants.ts 2.OA.A.1-two-steps`: 0 of 10 have faults. `qa/math-keys.ts` in three parts: PASS.
- Looked at the five kinds, typed and picked, at 256 by 144 with every hint and a wrong answer, and at the skill screen. At 1024 by 600: `qa/screenshots/math-2.OA.A.1-two-steps-two_` and the kind.
- Saves from before keep all their skills. With all others passed the new one is "Working on", else "Ahead".

## 2026-12-30: Review passed

- Read 160 stories, 32 of each kind. All make sense: the steps are in the order in which they happen, no number is too many, and it is clear who has what.
- Own reader, which keeps count sentence by sentence, 60,000 stories: always the marked answer. The first hint is always the first step and no more, and the value after it is always a choice.
- At 256 by 144: 512 pictures of every kind of hint in both steps, both widgets, 0 faults. 0.7% of the stories have five lines ("Omar had 38 marbles. Omar gave away 10 of them. ..."). 96 more pictures of only those: with four lines of hint they just fit.
- Own keys on this skill and 2.NBT.B.8: typed, early and mashed Enter, held Enter, hints in between, hangs of 0, 100, 250 and 500 ms: 288 runs, 0 faults.
- 12 old saves through the real Load screen: "of 30 complete", nothing lost. A whole battle with only this skill. `math-variants` with 2.OA.A.1: 0 of 44 faults. `math-keys`: PASS in three parts.
- **The name with a hyphen:** a new save keeps the skill when loaded. An old version of the game (26 skills) loads that save without a fault and leaves out the skills it does not know. If the old version then saves, those skills start from the beginning in the new one; all others are kept.
