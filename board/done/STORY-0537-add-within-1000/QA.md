# STORY-0537 QA

**Verdict: PASS** (2026-12-30, by a reviewer who did not build it)

| Fact | Result | Evidence |
| --- | --- | --- |
| Answers, choices and hints | PASS | Own solver, 60,000 problems: every equation, part and count is true and in order, only the last hint has the answer, one right choice of four |
| Kinds | PASS | Plus 34.7%, minus 35.1%, whole tens or hundreds 30.3%. Never a new ten or hundred, or one to take apart. Answers 20 to 999 |
| Place of the right answer | PASS | Each of the four sizes in 24 to 26% of the radio problems of every kind |
| Reads well | PASS | Read about 50 problems with their hints. 2 to 4 small steps |
| Text on the screen | PASS | The four kinds with every hint and a wrong answer at 256x144. `math-variants.ts`: 0 faults |
| Skill screen | PASS | "Plus and minus to 1000", "346 + 23 = ?". No 8 in it |
| Keys | PASS | 144 own cases for both skills: tapped, held, mashed, corrected, all hints, a page that hangs for 150 ms. `math-keys.ts`: all 40 cases |
| A whole battle | PASS | One recharge with this skill, won |
| Old saves | PASS | 12 saves through the Load screen: no skill lost, and the skill screen agrees with the save |
| Older version | PASS | `main` with 30 skills loads a save with 32 and plays on. It drops the records of the two new skills when it saves. Back in the new version they start again |
| When he meets it | PASS | Median problem, new game: 61 at 97% right, 87 at 85%, 262 at 65%. With grade 1 passed: 23, 30, 114. Never right after another new skill |

## Remarks

- "0 tens and 2 more" (709 + 20) is true but a little odd.

## Not checked

- No child has played it.
- At larger sizes only the harder skill was looked at. The screen is the same.
