# STORY-0506 Journal

## 2026-12-30: Implemented

- `pickWrongAnswers()` in `radio-helpers.ts` first picks at random how many wrong answers are below the right one. On each side it takes the likely mistakes first, then random numbers at most 5 away. Radio and the 1.OA.B.4 dropdown both use it.
- Each skill gives its own mistakes: lost or kept ten, added instead of took away and the reverse, one off, changed the wrong digit, wrong way, swapped digits. K.OA.A.4 gives 10 and the given number.
- K.NBT.A.1, 1.NBT.B.2 and K.OA.A.3 made their own choices with the same fault. They use the helper now. 1.NBT.B.2 always has four choices, also for 99.
- `qa/math-variants.ts` reports buttons that overlap while their letters are clear. It found that the three comparison buttons overlapped. They are 4 px further apart.

### Evidence

Share of the right answer as smallest, second, third and largest of four, 30,000 problems per skill:

| Skill | Before | After |
| --- | --- | --- |
| K.OA.A.5 | 15 44 16 25 | 27 18 18 38 |
| K.OA.A.2 | 10 63 11 16 | 28 19 20 33 |
| K.OA.A.3 | 0 100 0 0 | 29 22 21 28 |
| K.OA.A.4 | 10 81 10 0 | 31 24 25 21 |
| K.NBT.A.1 | 11 66 12 11 | 29 21 21 29 |
| 1.OA.A.1 | 0 94 3 3 | 25 27 24 24 |
| 1.OA.B.4 | 0 76 24 0 | 28 29 24 19 |
| 1.OA.C.6 | 7 79 7 7 | 28 23 22 27 |
| 1.OA.D.8 | 8 85 3 3 | 30 24 22 23 |
| 1.NBT.B.2 | 0 48 52 0 | 26 24 25 25 |
| 1.NBT.C.4 | 0 96 2 2 | 24 24 25 27 |
| 1.NBT.C.5 | 0 99 1 0 | 26 24 25 25 |

- The place on the screen stays even: 24-26% each.
- `radio-helpers.test.ts`: 10,000 samples within 0-20 and 0-99, and 5,000 problems per skill, each rank 10-45%, always four different choices.
- `problems.test.ts` now also checks that every number choice is in the range of the skill and that no two have the same value, 1,000 problems per skill.
- `qa/math-variants.ts`: 0 faults of 69. With rows of 11 px in place of 14 it reports "buttons overlap". `qa/math-keys.ts`: PASS.
- Looked at the pictures of all radio, dropdown and comparison variants.

### Known limits

- In a small range, addition has more room below the answer: in K.OA.A.5 additions the right answer is the largest in 64%. The mix with subtraction hides most of this.
- In 1.NBT.B.2, picking the ones digit that most choices share is right in 43%, because "one ten off" keeps the ones.
- In K.OA.A.2, when only one choice has a different number of digits, it is right in about half of the cases (45% before).
