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

## 2026-12-30: Review: PASS

Reviewed by an agent who did not write the change, with 0507 and 0508 on top. Scripts: `qa/local/math-review/`.

- **Right answers:** own solver on the shown text, 20,000 problems a skill: every marked answer is right, only one choice is right, no hint is false.
- **Guessing:** 20 simple rules on 40,000 problems a skill. Before, "take the second smallest" was right in 44-100% in every skill with number choices. No such rule by size is left: "smallest", "largest" and so on reach 35% at most. The best ones now:
  - "The choice with most neighbors 1 or 10 away": 50-55% in 1.OA and 1.NBT.C.4. It needs a comparison of all four choices, which is harder than the sum.
  - "Plus: largest, minus: smallest" in K.OA.A.5: 55% (37% before). A child could find this one, but only 30% of these problems have choices, and it goes with "plus makes more". Harmless.
- **The three left-overs do not matter for a 6-year-old.** K.OA.A.5 is the rule above. In 1.NBT.B.2 a child who compares digits with the question already does the skill. (Without the question, the choice that shares most tens and ones with the others is right in 70%, more than the 43% for ones alone. That is harder than reading "57".) K.OA.A.2 is a rule about the length of numbers and holds for few problems.
- **Wrong choices** read as real slips (38 + 5 = 33, 37 + 20 = 39, 10 less than 97 = 96). None can be read as right.
- **Overlap check:** planted columns, rows, the old comparison spacing, and SUBMIT on a dual input and on a dropdown. All are reported.
- Pictures of all radio, dropdown and comparison variants looked at, with hint and wrong answer. `qa/math-variants.ts`: 69 of 69. New tests of 0506 to 0508: 50 runs, no failure.
- **Old saves:** 6,240 sets of skill progress from `main` and c874b0f: nothing asked is closed, nothing changed. Six full saves load through Continue.
