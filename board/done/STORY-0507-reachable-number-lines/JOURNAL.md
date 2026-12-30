# STORY-0507 Journal

## 2026-12-30: Implemented

- 1.NBT.C.5 and 1.NBT.B.3 use a line of 20 numbers that starts at a ten, with a stop at every number and a label every 5.
- In 1.NBT.C.5 the marker starts at the given number (new option `start`). Its number-line hints are those of the story. "10 less" adds "back": "10 less is one big step of ten back: 76, 66."
- In 1.NBT.B.3 the number is in the first or second half of the line, never at the left end, so the marker never starts on the answer.
- 1.NBT.C.4 adds two tens on the 0-100 line, sum 20-90. The number line stays 20% of the tens problems.
- Widget: Up and Down move one label step and stop at the ends. End labels stay inside the panel, and a label that would touch its neighbour is hidden. On 0-100 this hides only "90"; its tick stays.
- `textFaults` in the tests now allows "less is".

### Evidence

- `skill-generators.test.ts` checks for 1,000 problems per skill that the answer and the start are on a stop within the range, and that stops are 8 px apart or more. With the three old generators it fails for all three. Smallest distance: 10.8 px.
- `qa/local/0507-line.ts` answered every position of 0-20, 20-40 from 29, 80-100 and 0-100, once with a real click and Enter, once with real keys only: 148 answers, 0 wrong, at most 10 presses.
- `qa/math-keys.ts`: PASS, with 6 new cases for Up, Down and the start.
- `qa/math-variants.ts`: 0 faults of 69, so no labels overlap on the lines that the skills make.
- Looked at `qa/screenshots/math-*-number-line*.png` (6 variants: question, hint, wrong answer) and `0507-<range>-at<n>.png` for the four ranges.
- `problems.test.ts` solves 1,000 problems per skill from the shown text. All tests pass.

## 2026-12-30: Review: PASS, with one small fix

Reviewed by an agent who did not write the change. Scripts: `qa/local/math-review/`.

- **Every position** of 0-20, 0-100, 10-30, 40-60 and 80-100 (95) by real click, by keys and by dragging the marker, also with detours above, below and past the ends: 285 answers, none wrong. At most 10 key presses. The number above the marker stays in the panel.
- **Fixed:** when the mouse button was released outside the game, the marker kept following the mouse. This was so before the story too. The line now also stops on `pointerupoutside`.
- **Label "90" hidden:** the line is clear. The tick is there, the number above the marker says 90, and so does the feedback after a miss.
- **Up and Down** are not named on the screen. Not a problem: Left, Right and the mouse reach everything, in at most 20 presses.
- **Answer 0 in 1.OA.C.6:** Enter alone is right in about 7% of the line problems. Added to STORY-0509 as a criterion.
- Own solver, 20,000 problems a skill: every answer is right and on a stop. Pictures of all six line variants looked at.
