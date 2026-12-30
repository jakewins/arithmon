# STORY-0532 Journal

## 2026-12-30: Implemented

`2-nbt-a4.ts`, "Compare to 1000". Both numbers always have three digits.

| Kind | Share | Example |
| --- | --- | --- |
| Hundreds differ | 28% | 899 ? 901 |
| Same hundreds, tens differ | 24% | 625 ? 601 |
| Only the ones differ | 16% | 792 ? 794 |
| Same digits in another order | 16% | 286 ? 268 |
| Equal | 16% | 617 ? 617 |

Seven in ten of the unequal ones ask for the sign, the others "Which is greater, 899 or 901?" or "Which is less, ...?" with the two numbers as choices.

**No shortcut** (100,000 problems, the unequal ones):

- The length is always the same.
- The first digits are the same in 61%.
- The last digit tells nothing: the bigger number has the bigger one in 48% and the smaller one in 44%. So comparing the last digit first is wrong about as often as right.
- The bigger number is on the left in half, and "greater" is asked as often as "less".

### Hints

They go from the hundreds to the first place that differs. For 482 ? 428:

1. Look at the hundreds first: 4 and 4.
2. Both have 4 hundreds. Look at the tens: 8 and 2.
3. The open side of > or < goes to the bigger number. The same? Then it is =.
4. 8 tens is more than 2 tens. 482 > 428

"Which is greater" starts with "Greater means more." and "Which is less" with "Less means not as many."

### The big numbers

They are 72 px from the middle now, and were 60, so three digits have about 10 px to the buttons. This also moves the two-digit numbers of 1.NBT.B.3.

### When he first sees it

It opens when 2.NBT.A.1 is passed, like 2.NBT.A.3. Median problem, and 10 to 90% of 300 players:

| Start | 97% right | 85% right | 65% right |
| --- | --- | --- | --- |
| New game | 54 (45-64) | **70 (50-95)** | 154 (85-271) |
| "Tens and ones" just passed | 31 (23-36) | 36 (24-57) | 78 (31-196) |
| All up to grade 1 passed | 20 (16-23) | 24 (18-40) | 62 (23-197) |
| All 27 older skills passed | 1 | 1 | 1 |

### Evidence

- `2-nbt-a4.test.ts`: the shares, that each kind is what it says, no shortcut from one digit, both sides, and the comparison only in the last hint. `problems.test.ts` solves 1,000 from the shown text and checks the hints, now also "8 tens is more than 2 tens". Nine planted faults each made a test fail.
- `radio-helpers.test.ts` wants four choices. This skill is an exception there, because it offers the two numbers of the question. Its own test checks which one is right.
- `qa/math-variants.ts` for this skill and 1.NBT.B.3: 0 of 16 have faults. `qa/math-keys.ts` in three parts: PASS.
- Looked at each kind and widget at 256 by 144 with every hint and a wrong answer, and at the skill screen. At 1024 by 600: `qa/screenshots/math-2.NBT.A.4-` `hundreds_differ`, `tens_differ`, `ones_differ`, `same_digits` and `equal`.
- The limits of `skilltree.test.ts` hold with 28 skills, after the change described in STORY-0531.
