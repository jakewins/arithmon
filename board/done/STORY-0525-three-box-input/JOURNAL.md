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

## 2026-12-30: Review passed, with a fix

**Fixed in review:** Enter in an empty first box went on to the next box. One Enter too early put his tens in the box for the ones, and he sent 74 for 47. Before this story such an Enter did nothing. Now it stays in the empty box, and only goes on from a filled one. In the last box it still goes to the first empty one.

- **Own keys on both live problems:** 26 ways to play, tapped and mashed, with hangs of 0, 100, 250 and 500 ms: 208 runs, all right. Among them a held digit, Enter and Tab, Shift+Tab, a click on each box and on SUBMIT, a digit too many, both digits in one box, an empty box, and a hint in between. Nothing is sent with a box empty, and nothing is sent twice.
- **A digit too many** stays in the box, three at most, until he takes it back. As before.
- **`qa/math-keys.ts` in parts:** `1/3`, `2/3` and `3/3` take 1 minute each, side by side on the busy machine. Together they run each of the 40 cases once in each of the three ways: 120 runs, none missing or twice. Without a part it runs all. Two cases for an early Enter are new.
- **The scripts that were not run:** `levelup-popup`, `campaign-intro-playthrough` and `quiz-widget-spacing` pass.
- **A save from the old version,** made while such a problem was open in a battle: it holds nothing of the problem or the battle. Four saves load, and the next battle asks with the new boxes. A right answer recharges, a wrong one does not.
