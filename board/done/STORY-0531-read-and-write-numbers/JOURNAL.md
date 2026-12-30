# STORY-0531 Journal

## 2026-12-30: Implemented

`2-nbt-a3.ts`, "Numbers in words". The words come from `number-words.ts`.

- **Words, typed** (30%): "Write with digits: seven hundred six".
- **Words, by choice** (25%): "Which number is this? four hundred twelve". The buttons have digits only.
- **Add the parts** (25%): "300 + 40 + 5 = ?". In 30% the parts are in another order: 60 + 3 + 600.
- **Missing part** (20%): "582 = 500 + ? + 2".

A quarter of the numbers have a 0 for the tens. A fifth of those in words have 10 to 19 after the hundreds. 8% are 13 to 99, and 3% are 1000. The words are on a line of their own: the longest, "seven hundred seventy-seven", has 27 letters and a line holds 28.

Wrong choices: as it is heard (7006 for 706, 70043 for 743), without the 0 (76), two digits swapped (760), a teen as its tens (430 for 413), or one digit wrong. Each fitting one of the first two is offered in three of four problems. For a missing part: the digit alone, the wrong unit (8 or 800 for 80), or the other digits.

### Hints

| | seven hundred six | three hundred seventy-three | 582 = 500 + ? + 2 |
| --- | --- | --- | --- |
| 1 | Read one part at a time: seven hundred / six | Read one part at a time: three hundred / seventy-three | Look at the digits of 582: hundreds, tens, ones. |
| 2 | Seven hundred is 700. Six is 6. No tens: put a 0 there. | Three hundred is 300. Seventy-three is 70 and 3. | 500 is 5 hundreds. 2 is 2 ones. The tens are missing. |
| 3 | 700 + 6 = 706. The answer is 706. | 300 + 73 = 373. The answer is 373. | 8 tens is 80. The answer is 80. |

Under 100, the first hint explains the end of the word: "The end "teen" means ten and more." or "The end "ty" means tens."

### When he first sees it

It opens when 2.NBT.A.1 is passed. Median problem, and 10 to 90% of 300 players:

| Start | 97% right | 85% right | 65% right |
| --- | --- | --- | --- |
| New game | 52 (43-61) | **69 (49-96)** | 153 (78-303) |
| "Tens and ones" just passed | 28 (19-35) | 33 (21-53) | 70 (28-177) |
| All up to grade 1 passed | 19 (15-23) | 22 (17-37) | 59 (21-171) |
| All 26 older skills passed | 1 | 1 | 1 |

### Evidence

- `number-words.test.ts` reads the words for all of 1 to 1000 with a separate parser, which refuses "and" and a missing hyphen.
- `2-nbt-a3.test.ts`: the shares, the kinds of numbers, the mistakes among the choices, one line for the words, and the answer only in the last hint. `problems.test.ts` solves 1,000 from the shown text and checks the hints, now also "Seventy-three is 70 and 3". Nine planted faults each made a test fail.
- The test's rule for an unknown in an equation now works for any size of number. It tried 0 to 100 one by one.
- Radio, 60,000 problems: the right answer is the smallest to the largest of four in 26, 25, 24 and 25%.
- `qa/math-variants.ts`: 0 of 6 have faults. Looked at each kind and widget at 256 by 144 with every hint and a wrong answer, and at the skill screen. At 1024 by 600: `qa/screenshots/math-2.NBT.A.3-` `add_parts`, `missing_part`, `words_choose` and `words_write`.
- **Digits:** the math screen uses Press Start 2P, not the font of the skill screen where 8 looks like 9. I enlarged 589, 386, 968 and 353 from a 256 by 144 window: they differ on the buttons and in the hints. The question is bold, which fills the holes of the 8 a little at that size, but it still differs from 9 and 6. That is so for all skills, and not changed here.

### Changed: a known skill waits at most 40, not 55

With more skills, a player at 85% right no longer got each Kindergarten skill again within 150 problems. The limit is 95% of the players, and it is fixed, so the rule changed: `MAX_WAIT` in `skilltree.ts`. 1,500 simulated players for each number (60 for the longest wait):

| Skills | All of Kindergarten again in 150 | Kindergarten in the next 60 | Longest wait at 97% right |
| --- | --- | --- | --- |
| 27 | 97.2 → 100% | 6.4 → 6.5% | 125 → 98 |
| 28 (with STORY-0532) | 94.9 → 99.9% | 6.7 → 6.1% | 128 → 100 |
| All 35 planned | 78.8 → 97.1% | 5.2 → 6.0% | 153 → 121 |
| Limit | 95% | 12% | 170 |

So it should hold for the rest of grade 2 too. No other limit or test changed, and saves hold nothing about it.

## 2026-12-30: Review passed

- Own solver with its own reader for the words, 60,000 problems: one right answer each, all hints true, no "and", no line over 28 characters. The right choice of words is each of the four sizes in 25%.
- Each kind and widget at 256 by 144 with all hints, a wrong and a right answer: 108 pictures, 0 faults.
- Own keys, see STORY-0532.

**Changed in the review**

1. **The longest wait is now 1400 divided by the number of skills** (50 with 28 skills, 40 with 35), not always 40. With 40 a player who has passed grade 1 got more Kindergarten than before. A fixed number cannot do both: 55 to 45 fail the limit of 95% before all 35 skills are in. Own simulation: 3,000 players for the limit, 500 for the shares, at 85% right.

   | Skills | Rule | All of Kindergarten again in 150 | Kindergarten with grade 1 passed: first 100, after 300 |
   | --- | --- | --- | --- |
   | 26 (before) | 55 | 98.8% | 4.8%, 5.7% |
   | 28 | 55 | 95.1% | 3.8%, 5.1% |
   | 28 | 40 | 99.8% | 5.7%, 6.3% |
   | 28 | 1400 / skills | 97.9% | 4.5%, 5.5% |
   | 31 | 1400 / skills | 98.5% | 4.6%, 5.5% |
   | 35 | 55 | 79.2% | 2.8%, 3.9% |
   | 35 | 40 or 1400 / skills | 97.0 to 97.8% | 4.0%, 4.9% |

   For each number from 27 to 35 it is 97.0 to 98.5%. The other limits of STORY-0547 are as before, with 28 and with 35 skills.
2. **`skilltree.test.ts` has the same luck in each run** (a seed), and 500 good players, not 150. With 150, a rule at 97.9% failed in 1.4% of runs. The limits are the same. With the old 55 the test fails.
3. **Thirteen and thirty:** 30 for thirteen, 13 for thirty and 413 for 430 are now wrong choices too. Only 430 for 413 was one.
4. **The hint for "sixty-five"** said: The end "ty" means tens. But its end is "five". Now: The "ty" in sixty means tens.

- One whole battle with only this skill, and 12 old saves through the real Load screen: nothing lost.
- With 28 skills he first meets it at problem 70 (50-94) at 85% right; with grade 1 passed at 26. Never right after another new skill.
