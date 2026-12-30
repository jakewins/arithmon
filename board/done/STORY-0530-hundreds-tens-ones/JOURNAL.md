# STORY-0530 Journal

## 2026-12-30: Implemented

`2-nbt-a1.ts`, "Hundreds, tens and ones", the first skill with three boxes. The stand-in in `qa/math-variants.ts` is gone.

- **Split** (40%): "How many hundreds, tens and ones in 706?", three boxes.
- **Build** (40%): "What number has 7 hundreds and 6 ones?", typed or picked. Half of the zeros are named ("0 tens") and half are not, so that he must see what is missing.
- **Hundreds only** (16%): "600 is how many hundreds?" and "What number is 6 hundreds?"
- **Bundle** (4%): "How many tens make 100?"

40% of the numbers in split and build have a 0 for the tens or the ones. Wrong choices are the number without its 0 (76), two digits swapped, or one digit wrong. 7006 is over 999, so it is not offered.

### Hints

| | 706 into boxes | 7 hundreds and 6 ones |
| --- | --- | --- |
| 1 | The first digit is hundreds. Then tens. Then ones. | Hundreds come first. Then tens. Then ones. |
| 2 | The 0 means no tens. 706 is 700 + 6. | 7 hundreds is 700. No tens: put a 0 there. |
| 3 | 706 is 7 hundreds, 0 tens and 6 ones. | 700 + 6 = 706. The answer is 706. |

### When he first sees it

It opens when 1.NBT.B.2 and 2.NBT.A.2 (count to 1000) are passed. Median problem, and 10 to 90% of 300 players:

| Start | 97% right | 85% right | 65% right |
| --- | --- | --- | --- |
| New game | 45 (33-54) | **56 (40-80)** | 116 (60-239) |
| "Tens and ones" just passed | 22 (13-28) | 24 (14-38) | 30 (16-110) |
| All up to grade 1 passed | 11 (9-15) | 12 (9-23) | 20 (10-84) |
| All 24 older skills passed | 1 | 1 | 1 |

### Evidence

- `2-nbt-a1.test.ts` (0.1 s): the share of each kind and of zeros, the number without its 0 among the choices, and the answer only in the last hint. `problems.test.ts` solves 1,000 from the shown text and checks every hint, also "706 is 700 + 6". Nine planted faults each made a test fail.
- Radio, 60,000 problems: the right answer is the smallest to the largest of four in 25, 25, 25 and 25%.
- `qa/math-variants.ts` for this skill, 1.NBT.B.2 and K.NBT.A.1: 0 of 13 have faults. `qa/math-keys.ts` in three parts: PASS.
- Looked at each kind and widget at 256 by 144, with every hint and a wrong answer (29 pictures; at 1024 by 600 they are `qa/screenshots/math-2.NBT.A.1-` `split`, `build`, `count_hundreds`, `write_hundreds` and `ten_tens`), and at the skill screen.
- The limits of `skilltree.test.ts` (STORY-0547 and 0549) hold with 25 skills.

**Small:** if the hundreds are 9 and the other digits are low, few real mistakes are bigger than the answer. Then some choices are only near it (950 with 952 and 954).

## 2026-12-30: Review passed

- Own solver, 60,000 problems: each has one right answer, all hints are true, and the right choice is each of the four sizes in 24 to 26%. "7 hundreds, 0 tens and 6 ones" always names the left-out part.
- Three boxes, own keys on 345, 706, 950 and 300: tapped, held, mashed, mouse, hint in between, 0 in the middle and at the end. 52 cases without a hang and 156 with hangs of 100, 250 and 500 ms, 0 faults. No box is skipped, and nothing is sent with an empty box.
- Every kind and widget at 256 by 144 with all hints, a wrong and a right answer: 53 pictures, 0 faults. The skill screen fits.
- A whole battle with only problems of this skill, and one with only three boxes.
- 12 old saves through the real Load screen: "of 26 complete", nothing lost.
- With 26 skills he first meets it at problem 58 (39-80) at 85% right, and never right after another new skill.

**Changed in the review:** the hundreds written out as heard (7006 for 706, 9050 for 950) are now a wrong choice. It is a real mistake, and always bigger than the answer, so 950 no longer has only near numbers on that side. In a sample of 60,000, one choice near the answer is left in 1.1% of all problems, two in 0.04%. `problems.test.ts` allows 9099 for this skill; `2-nbt-a1.test.ts` checks that only a wrong choice is over 999.

**Known:** with only this story (25 skills) the check "95% get every Kindergarten skill again within 150 problems" in `skilltree.test.ts` fails now and then by chance, as it did once in this review (142 of 150). Measured on 3,000 players: 96.7% do, so the limit holds, but 150 players miss it in 13% of runs. With STORY-0535 too (26 skills) it is 98.6%, and a run fails in 0.2%. So land the two together.
