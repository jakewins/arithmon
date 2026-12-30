# STORY-0538 Journal

## 2026-12-30: Implemented

A second skill for 2.NBT.B.7, "New tens and hundreds" (`2.NBT.B.7-new-tens`). It waits for the easier one (STORY-0537). The reason for two skills is in the story.

- **Kinds:** half plus, half minus. A new ten, a new hundred, a ten to take apart and a hundred to take apart: about 22.5% each.
- **Hardest, 10% together:** both a ten and a hundred, or a 0 in the middle of a minus problem (403 - 126). Half of the hardest minus problems have that 0.
- **Left out:** minus problems where the ones would take a hundred apart, such as 403 - 105. That needs one more kind of step. Answers under 20 are left out too: in 105 - 95 the hint "is 10 tens" would name the answer. That limit is also in STORY-0537.
- **Wrong choices:** a forgotten new ten or hundred, one that was taken apart and still counted, the smaller digit from the bigger, a number lined up at the wrong end.

### Hints

The steps of STORY-0537, with more small ones where a ten or hundred changes. A hundred is taken apart in the words of STORY-0533. The hints never say "30 tens and 3 ones".

- 372 + 250: 7 tens and 5 more is 12 tens. That is a new hundred and 2 tens.
- 346 + 225: Now add 5 ones: first 4 to make 570, then 1 more.
- 425 - 183: There are only 2 tens. Take a hundred apart: it is 10 tens. 10 tens and 2 more is 12 tens. Take 8 tens away. Then 4 tens are left.
- 403 - 126: as in the story.

The hardest problems have up to 8 hints. The others have 2 to 6.

### When he first meets it

Median problem, and 10 to 90% of 300 players:

| Start | 97% right | 85% | 65% |
| --- | --- | --- | --- |
| New game | 68 (62-74) | **97 (77-128)** | 341 (213-507) |
| "Tens and ones" just passed | 43 (35-49) | 60 (44-81) | 224 (99-430) |
| All up to grade 1 passed | 28 (25-33) | 37 (28-56) | 151 (53-349) |
| All 31 other skills passed | 1 | 1 | 1 |

At least two problems of the easier skill always come before.

### Evidence

- `2-nbt-b7-new-tens.test.ts`, 10,000 problems: the shares, the hints as in STORY-0537, the tens left after a new hundred and after one that was taken apart. `problems.test.ts` solves 1,000 from the shown text. `falseStatements` now also checks "7 tens and 5 more is 12 tens".
- Nine planted faults. One was not found at first (a wrong number of tens after a new hundred). A test for it was added, and it now fails.
- Radio: each rank of the right answer has 23-27% in every kind.
- `qa/math-variants.ts 2.NBT.B.7-new-tens`: 0 of 12 have faults. Looked at the six kinds, typed and picked, at 256 by 144 with every hint and a wrong answer, and at the skill screen. At 1024 by 600: `qa/screenshots/math-2.NBT.B.7-new-tens-` with `plus_` or `minus_` and `ten`, `hundred` or `hardest`.
- `qa/math-keys.ts`: all 40 cases pass.
- The limits of `skilltree.test.ts` hold, with 32 and with all 37 skills. The rule of STORY-0550 is unchanged.

## 2026-12-30: Review passed

Rebased onto `main` with STORY-0533, 0536 and 0550. The checks are in `QA.md`.

**Changed in the review:** the hints use the new words of STORY-0533, so that 403 - 20 and 305 - 10 are explained alike. The examples under "Hints" above are from before.

- 403 - 20: "There are no tens. Take 1 hundred apart: it is 10 tens." and "3 hundreds are left. Take 2 tens away. Then 8 tens are left."
- 425 - 183: "There are only 2 tens. Take 1 hundred apart: it is 10 tens." and "2 hundreds are left. Now there are 12 tens. Take 8 tens away. Then 4 tens are left." "Now there are 12 tens" replaces "10 tens and 2 more is 12 tens", so there is no extra hint.
- 820 - 205: a ten in the same way. "There are no ones. Take 1 ten apart: it is 10 ones." and "1 ten is left. Take 5 ones away. Then 5 ones are left." Without it, 625 was an easy mistake.
- 372 + 250: "That is a new hundred. Now there are 6 hundreds and 2 tens."

The number of hints is the same. Tests cover what is left of the hundreds and tens. Four planted faults each made one fail.
