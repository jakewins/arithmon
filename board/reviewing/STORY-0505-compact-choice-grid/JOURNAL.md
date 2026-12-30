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
