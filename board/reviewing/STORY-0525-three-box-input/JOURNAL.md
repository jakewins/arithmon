# STORY-0525 Journal

## 2026-12-30: Implemented

`dual-input` is now `multi-input`, with two or three `fields`, each with a label and an answer. K.NBT.A.1 and 1.NBT.B.2 use it with two. The old type is gone, and answers are `number[]`.

- **Keys:** Tab, Left and Right move between the boxes and go round the ends. Shift+Tab goes back. Enter goes to the next box, and in the last one it submits.
- **An empty box:** SUBMIT, or Enter in the last box, goes to the first empty box and sends nothing. A 0 counts as filled.
- **A held Enter** moves by one box only, so it cannot run through the boxes and submit.
- **Labels:** the boxes stay 64 px apart, as before. "hundreds" is 16 px clear of "tens".

No skill has three boxes until STORY-0530. `npx tsx qa/math-variants.ts three-boxes` shows a stand-in, "How many hundreds, tens and ones in 706?". When 0530 lands, the stand-in can go.

### Evidence

- **Two boxes:** the pictures of both skills, plain, with a hint and after a wrong answer, are the same byte for byte before and after.
- `qa/math-variants.ts three-boxes K.NBT.A.1 1.NBT.B.2`: 0 of 8 have faults. Looked at `qa/screenshots/math-three-boxes-qa-multi-input` with `-hint` and `-wrong`.
- `qa/math-keys.ts`: PASS, all keys in one frame, one per frame, and in 150 ms frames. Eight cases for the boxes are new. It takes about 2 minutes on the busy machine.
- Windows of 256 by 144 and 320 by 180, with the most digits (999 and 99): all fits, and a click picks the box. `A.typeAnswer("7,0,6")` is taken.
- `skill-generators.test.ts` and `problems.test.ts` check 1,000 problems of both skills, the second from the shown text.
