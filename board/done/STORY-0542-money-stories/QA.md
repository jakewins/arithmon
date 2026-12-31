# STORY-0542 QA

**Verdict: PASS** (2026-12-31, by a reviewer who did not build it)

| Fact | Result | Evidence |
| --- | --- | --- |
| Answers and hints | PASS | Own solver, 60,000 problems from the text: 0 faults. Every sum is true, and the answer is only in the last hint |
| What a coin is worth | PASS | Each problem with coins says it for each coin, with the right number |
| $ and ¢ | PASS | Never in one problem. "How many dollars" is in the question itself, so $ is clear before he answers, and the first hint says "The sign $ means dollars." |
| Counting | PASS | By fives and tens once for each coin, five numbers a line. Quarters are added: 25 + 25 = 50, 50 + 25 = 75 |
| One step | PASS | No story has two. No price is half of what is paid |
| Reading | PASS | 75 stories read, with hints |
| Text on the screen | PASS | The six kinds with all hints and a wrong answer at 256x144, two at 1024x576. `math-variants.ts`: 0 of 12 have faults |
| Skill screen | PASS | "Stories about money", "A dime is 10 cents. 3 dimes = ?" |
| Keys, old saves, older version | PASS | As in STORY-0541 |
| A whole battle | PASS | One, with a problem of this skill |
| When he meets it | PASS | Median problem, new game: 68 at 97% right, 95 at 85%, 309 at 65%. With grade 1 passed: 16, 24, 41 |

The limits of STORY-0547 and 0550 are in the QA of STORY-0541.

## The faster checks of the hints

- Old and new checks compared on 118,442 hints of all 36 skills, most with a planted fault (58,234 with a false statement): no difference.
- 39 faults planted in the generators of STORY-0538, 0540, 0541 and 0542: 34 found at once, 5 not. The old checks missed the two in STORY-0540 as well. All 5 are found now, see the journal.

## Not checked

- No child has read the stories, and no real phone was used.
