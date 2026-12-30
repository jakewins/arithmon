# STORY-0533 Journal

## 2026-12-30: Implemented

`2-nbt-b8.ts`, "10 or 100 more or less": `ten_more`, `ten_less`, `hundred_more` and `hundred_less`, a quarter each. Half are in words ("What is 100 more than 457?") and half are bare ("What is 392 + 10?"). 70% are typed and 30% picked.

- **Numbers:** the given number is 100 to 900, and the answer 0 to 1000.
- **A new hundred:** 40% of the problems with 10 also change the hundreds, as 392 + 10 and 305 - 10.
- **Wrong choices:** the hundred forgotten (302 for 392 + 10), a wrong digit changed (467 for 100 more than 457), or the wrong way.

### Hints

| | 100 less than 348 | 305 - 10 | 298 + 10 |
| --- | --- | --- | --- |
| 1 | 100 is 1 hundred. Look at the hundreds of 348. | 10 is 1 ten. Look at the tens of 305. | 10 is 1 ten. Look at the tens of 298. |
| 2 | 3 hundreds take away 1 is 2 hundreds. The tens and ones stay the same. | There are no tens. Take a hundred apart: it is 10 tens. | 9 tens and 1 more is 10 tens. |
| 3 | 348 - 100 = 248. The answer is 248. | Take 1 ten away. Then 9 tens are left. | That is a new hundred, and no tens are left. |
| 4 | | 200 + 90 + 5 = 295. 305 - 10 = 295. The answer is 295. | 300 + 8 = 308. 298 + 10 = 308. The answer is 308. |

The story proposed "305 is 30 tens and 5 ones". The game never teaches that 305 has 30 tens (STORY-0530 leaves it out on purpose), so the hints take a hundred apart.

### When he first sees it

It opens when 2.NBT.A.1 is passed. Median problem, and 10 to 90% of 300 players:

| Start | 97% right | 85% right | 65% right |
| --- | --- | --- | --- |
| New game | 56 (46-64) | **72 (52-101)** | 157 (89-291) |
| "Tens and ones" just passed | 31 (23-38) | 36 (26-57) | 84 (35-205) |
| All up to grade 1 passed | 21 (17-27) | 25 (19-41) | 69 (26-179) |
| All 28 older skills passed | 1 | 1 | 1 |

### Evidence

- `2-nbt-b8.test.ts`: the shares, the numbers, the new hundreds, the mistakes among the choices, and the answer only in the last hint. `problems.test.ts` solves 1,000 from the shown text and checks the hints, now also "9 tens and 1 more is 10 tens". Nine planted faults each made a test fail.
- Radio, 60,000 problems: the right answer is the smallest to the largest of four in 25, 25, 25 and 25%.
- `qa/math-variants.ts`: 0 of 8 have faults. Looked at each kind and widget at 256 by 144 with every hint and a wrong answer, and at the skill screen. At 1024 by 600: `qa/screenshots/math-2.NBT.B.8-` and the kind. After that, 100 more than 900 got the line "10 hundreds is 1000." in its last hint.
- The limits of `skilltree.test.ts` hold with 29 skills. The rule that picks the skills is unchanged.

## 2026-12-30: Review passed

- Own solver, 60,000 problems: 0 faults, and the right choice is each of the four sizes in 25%.
- Every kind of hint and widget at 256 by 144, with a wrong and a right answer: 88 pictures, 0 faults. "100 more than 900" is clear: 10 hundreds is 1000.
- Own keys, saves and battle: see STORY-0536.

**Changed in the review:** for 305 - 10 no hint said that a hundred less is left, and then came 200 + 90 + 5. Now: "There are no tens. Take 1 hundred apart: it is 10 tens." and "2 hundreds are left. Take 1 ten away. Then 9 tens are left." The same for 392 + 10: "That is a new hundred. Now there are 4 hundreds and no tens."
