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
