# STORY-0537 Journal

## 2026-12-30: Implemented

A new skill, "Plus and minus to 1000" (2.NBT.B.7), without a new ten or hundred and without one to take apart. The harder problems are a skill of their own (STORY-0538). The coordinator agreed to that before it was built; the reason is in the story.

- **Kinds:** half plus, half minus. About 30% have only whole hundreds or tens (400 + 300, 560 - 250). The others add or take away a number of one, two or three digits.
- **Numbers:** to 999. The answer is at least 20. 1000 is left out, because 600 + 400 makes a new thousand.
- **Left out:** a second number of 1, 10 or 100, which STORY-0533 asks, and problems like 480 - 280, where the first hint (280 is 200 + 80) would name the answer.
- **Wrong choices:** a number lined up at the wrong end (346 + 23 = 576), the wrong sign, one hundred or ten too many or too few.

### Hints

Left to right, and always from the number reached so far. 568 - 225:

1. 225 is 200 + 20 + 5. First take away 2 hundreds: 568 - 200.
2. 568 - 200 = 368. Now take away 2 tens: 368 - 20.
3. 368 - 20 = 348. Now take away 5 ones: 348 - 5.
4. 348 - 5 = 343. The answer is 343.

If only one place changes, 400 + 300:

1. Only the hundreds change: 4 hundreds and 3 more.
2. That is 7 hundreds. 400 + 300 = 700. The answer is 700.

### When he first meets it

Median problem, and 10 to 90% of 300 players:

| Start | 97% right | 85% | 65% |
| --- | --- | --- | --- |
| New game | 61 (54-68) | **88 (68-118)** | 249 (151-412) |
| "Tens and ones" just passed | 37 (30-43) | 47 (34-71) | 164 (74-335) |
| All up to grade 1 passed | 23 (19-28) | 30 (22-42) | 93 (35-239) |
| All 30 other skills passed | 1 | 1 | 1 |

### Evidence

- `2-nbt-b7.test.ts`, 10,000 problems: the shares, no new ten or hundred, and the hints. The equations of the hints must lead from the first number to the answer, each from where the last one ended. `problems.test.ts` solves 1,000 from the shown text. Seven planted faults each made a test fail.
- Radio, 60,000 problems: the right answer is the smallest to the largest of four in 25% each.
- `qa/math-variants.ts 2.NBT.B.7`: 0 of 8 have faults. Looked at the four kinds, typed and picked, at 256 by 144 with every hint and a wrong answer, and at the skill screen. At 1024 by 600: `qa/screenshots/math-2.NBT.B.7-` with `plus`, `minus`, `whole_plus` or `whole_minus`.
- The limits of `skilltree.test.ts` hold, with 31 and with all 37 skills.

## 2026-12-30: Review passed

Rebased onto `main` with STORY-0533, 0536 and 0550. No fault found and nothing changed in the problems or hints. The checks are in `QA.md`.
