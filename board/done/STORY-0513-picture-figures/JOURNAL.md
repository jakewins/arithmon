# STORY-0513 Journal

## 2026-12-30: Implemented

`question.figure` is a picture between the question and the widget. Two kinds, for the grade 2 skills that need one:

- `objects`: 1 to 20 of one shape, in lines of 10 with a gap after 5. For odd and even (STORY-0527).
- `array`: 1 to 5 rows and columns. For equal rows (STORY-0528).

Not built: circle, scattered, more groups, labels and crossed-out objects. Only the Kindergarten skills needed them. STORY-0540 can add a `number-line` kind to the union if a jump does not fit in the number-line widget.

The objects are a star, a gem and a ball, 7 by 6 px, each with its own shape and colour, 2 px or more apart. There is only ever one group, so nothing depends on colour.

### Layout

- The space above and below the picture is 3 to 8 px, as much as fits.
- **An array goes to the left of radio buttons**, not above. "5 + 5 + 5 + 5 + 5" needs a button of nearly the full width, and four of those under 5 rows do not fit.
- An open hint covers the widget but never the picture.
- **Limits for the skills:** over an answer box, 5 rows need a question of one line. With two lines SUBMIT ends at y 123, and `qa/math-variants.ts` reports it. A dropdown under 5 rows does not fit either.

### `qa/math-variants.ts`

It shows the largest picture of each variant. It fails if the picture has the wrong number of objects, leaves the panel, has objects that overlap, or overlaps text, a box or a button, also with a hint open.

Proved with a temporary skill of four variants (5 by 5 above a box, beside numbers and beside sums, and 20 stars), now removed. Without a fault 0 of 4 failed. Each planted fault failed 4 of 4: picture on the question, widget on the picture, objects 5 or 6 px apart, open hint on the picture.

### Evidence

- `math-figure.test.ts` checks all 45 pictures that exist, not a random sample: the count, 2 px between objects, and the height limit.
- Looked at 1, 7, 13 and 20 objects, arrays of 1 by 1, 2 by 5, 5 by 2, 3 by 4, 4 by 3 and 5 by 5, with an answer box, numbers, sums, and hints open, at zoom 4. The same at zoom 1 (256 by 144, the smallest window): all can be counted.
- Problems without a picture: all screenshots of the 19 skills are the same, byte for byte, as before.

## 2026-12-30: Review passed

- 12 pictures with 8 kinds of widget, a question of one and of two lines, with hints open and after a wrong answer, at 256 by 144: 768 screenshots. The objects were counted in the pixels: always the right number, all the same size, none covered, none outside, none on a text. 96 more at 1280 by 720.
- All 433 screenshots of the 19 skills are the same as on `main`, byte for byte.
- Own planted faults in `qa/math-variants.ts`: it finds one object missing, buttons over the array, a line that is too wide, a picture behind the panel or on the question, and buttons that stay visible beside an open hint.
- It does not find two faults: a shape with no pixels, and buttons that something covers while no hint is open.

**More limits for the skills** (the widget ends below y 120, and the checker says so):

- 4 rows over an answer box also need a question of one line.
- Four wide buttons under `objects` need one line of objects and a question of one line. Two columns always fit.
- A number line or two boxes: 2 rows fit under a question of one line, 4 do not. 3 was not tried.
- A dropdown: 2 rows fit, 4 do not. 3 was not tried.
