# Todo: Show the right answer after every miss

After a miss on the dropdown "63 is ___ 57.", the screen shows "less than" in red and "Not quite." The right answer is nowhere. `main` shows "Answer: greater than". This is 8% of 1.NBT.B.3 problems. All other answers of the 14 skills fit or show in green.

On radio and comparison problems only the colors red and green tell which choice is right. `main` also says it in words, which helps a color-blind child.

## Fix

- Show "Not quite. It is X." for every widget, if it fits in 28 characters. If not, show "It is X." So `marksRightAnswer` can go.
- Change point 3 of "What to build" in the story to match.

## Done when

- `qa/math-variants.ts` fails if the feedback line does not contain the right answer after a miss, and passes for all 14 skills (except the four-line radio question, STORY-0505).
- The picture of the "greater than" miss shows the right answer.
