# STORY-0505 Journal

## 2026-12-30: Implemented

- `radio.ts` puts the choices in two columns when all are 11 characters or fewer, in reading order. Three choices leave the last cell empty, two stand side by side. Longer choices stay in one column.
- Left and Right move in reading order and wrap. Up and Down move by row and wrap. From above the empty cell, Down goes to the third choice. With two side by side, Up and Down also move, because children used those keys for True and False until now.
- 1.OA.D.7 always shows True, then False.

### Evidence

- `qa/math-variants.ts`: 69 of 69 pairs pass, also the four-line question that failed until now.
- A five-line question with four choices ends at y = 112. The feedback starts at 124. `qa/quiz-widget-spacing.ts` takes a picture of it.
- `qa/math-keys.ts`: PASS, with 13 new cases for two, three and four short choices and four long ones. Each choice after the first is reached with arrow keys.
- `qa/local/0505-grid.ts` clicked every choice with a real mouse, with two, three and four choices: each gave its own answer. 11 characters fit in half the width.
- `1-oa-d7.test.ts` checks the order. Its tests of 1,000 problems and the bulk tests pass.
- Looked at the pictures of all radio variants. Only 1.NBT.B.2 `which_shows` ("6 tens 7 ones") stays in one column.

## 2026-12-30: Review: PASS

Reviewed by an agent who did not write the change. Scripts: `qa/local/math-review/`.

- **Arrow keys:** 100 random key plans with two, three and four short choices and four long ones, against my own model of the layout, each sent in three ways: 300 answers, none wrong. Wrapping and the empty cell work as described.
- **Up and Down with two choices** are right to keep: a child who presses Down for "False" gets it.
- **Mouse:** a real click near a corner of each of 17 choices, in all layouts and with 11 characters, gives that choice. After each, the right one is green, a wrong one red, and the others keep their color.
- **Place of the right answer:** 1.OA.D.7 is True in 49.4% of 20,854 radio and 49.7% of 9,146 dropdown problems. In all other radio variants each place has its fair share, within chance.
- **Pictures:** looked at all 27 radio pairs and the five-line question, and at all 14 skills with hint and with wrong answer. `qa/math-variants.ts`: 69 of 69. `qa/math-keys.ts`: PASS.
- **Planted faults:** 13 characters in half the width, and Down that does nothing with two choices, are both found.

Limit of the tool, no fault today: `qa/math-variants.ts` does not see two buttons that overlap while their letters are clear.
