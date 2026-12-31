# STORY-0541 Journal

## 2026-12-31: Implemented

A new skill, "Stories about length" (2.MD.B.5), after "Stories to 100" and "Jumps on the number line". Each story has one step.

| Kind | Share | Example |
| --- | --- | --- |
| cut | 20% | A ribbon is 15 inches long. You cut off 2 inches. How many inches are left? |
| grow | 20% | A plant is 9 inches tall. It grows 6 inches. How many inches tall is it now? |
| compare | 20% | A bus is 39 feet long. A car is 11 feet long. How many feet shorter is the car? |
| need | 20% | You need 38 feet of rope. You have 15 feet. How many more feet do you need? |
| grown | 20% | A snake was 17 inches long. Now it is 19 inches long. How many inches did it grow? |

- **Numbers:** 65% stay within 20, 25% go to 50 and 10% to 100.
- **Units:** one in each problem, written out. The unit belongs to the thing: a worm is in inches, a bus in feet. A table has the sizes.
- **The question says "How many inches", not "How long".** So the unit of the answer is always clear.
- **Hints:** first a drawing to make and the number sentence, then one way to work it out, then the answer.
- **Left out:** minus stories where a hint would name the answer too early, as 12 - 6 ("6 + ? = 12") and 41 - 21 ("41 - 20 = 21").

### Checks

- The test makes the answer again from the shown text. Ten faults put into the generator on purpose were all found.
- `qa/math-variants.ts 2.MD.B.5`: 0 of 10 have layout faults. All pictures were looked at (`qa/screenshots/math-2.MD.B.5-*.png`), and also the skill screen.
- A child has not read the stories yet.

## 2026-12-31: Review passed

The checks are in `QA.md`.

**Changed:** no story has 100 - 90 any more. Its hint "100 is 10 tens" named the answer. It came so rarely (less than once in 100,000 problems) that the test found it only in some runs, so it would have failed now and then for no visible reason. All other pairs of numbers up to 100 are clean, also in the stories about money.

**Added to the tests:** the words before a sum must name the numbers in it. "Take 33 from 14: 33 - 14" and "Begin with the 4: 4 + 46" were not found before. The checks are in `_shownProblem.ts`, so they hold for all skills.
