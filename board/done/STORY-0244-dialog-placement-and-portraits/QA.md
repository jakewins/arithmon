# QA: Dialog box and choice menu

**Verdict: PASS**

- Baseline: baseline/ui/dialog-box (B1 to B21), baseline/ui/choice-menu (B1 to B14)
- Our commit: STORY-0244, rebased on main 0cd1b1a
- QA by: the reviewer agent, who did not write the change

Checks marked (before) ran on 633c651, before the rebase. The rebase had conflicts only in `CREDITS.md` and in the
imports of one test.

| Check | Result | Evidence |
|-------|--------|----------|
| The nine places, text placing, black-orange style, no portrait, page breaks (before) | pass | own script at 1280x720: 0.01 to 0.11 % of the pixels of the window differ |
| Text of five and six lines (before) | pass | 1.0 to 1.6 %: upstream shows part of a line that ours moves to the next page |
| Opening, drawing, pressed while opening, last of twenty (before) | pass | qa/opening-drawing-pressed-last.png, upstream above. Drawing 0.16 %, last of twenty 4.09 %: rows are 45 pixels high where upstream has some of 46 |
| Choices with 2, 5, 13 and 20 options (before) | pass | 0.13 to 3.74 %, same cause |
| Text speed | pass | 96 letters in 2.36 s, opening in 0.24 s |
| Choice keys | pass | up and down wrap, a held arrow repeats, ESC, X and BACKSPACE close it and leave the variable unset. qa/twenty-options.png |
| Dialog keys | pass | ESC, X, BACKSPACE, an arrow and ENTER do nothing on a full page |
| No campaign text is lost | pass | 1311 texts drawn by the real box with four names, up to 15 x W and 15 x M, in three window sizes: no letter missing, cut or outside. 25 texts take more pages |
| New Game to Route 1, real keys | pass | tapped, mashed, held (before), tapped again after the rebase. In each frame the layer was watched: hidden for 1 frame, under `PictureScene` |
| 60 signs, characters, shops and paintings on 12 maps | pass | mashed, Z held, and with hangs of 150 to 500 ms: 180 runs. Never more steps than presses, no page left before it was whole, no layer left |
| Both flashbacks | pass | tapped, mashed, held (before), mashed and with hangs after the rebase |
| Nurses, real keys | pass | locked until the last text closes |
| One press during a hang | pass | (before) it closes one page or picks one choice, and does not reach the event behind |
| Screens above an open dialog (before) | pass | battle, bag, math and its hint, shop, pause menu, party, journal, monster page, level-up: the layer is hidden, and is back after they close |
| Nothing left behind (before) | pass | map change, reload, title screen, lost battle: no layer |
| Window sizes (before) | pass | ten sizes and pixel ratios, four changes of size with a dialog open, zoom 67, 110 and 150 %, full screen: the layer has exactly the place of the game. qa/phone-412x915.png |
| Slow machine (before) | pass | processor slowed 6 times: 44 frames a second while text draws, 55 on main (1024x600), and 26 against 38 (1920x1080). Text speed does not depend on it |
| Leaks (before) | pass | 400 dialogs and choices: same memory, nodes and listeners |
| Mouse (before) | pass | clicks, a double click and a drag on the box: nothing selected, the next key works |
| Checked-in scripts | pass | the 12 that use dialogs, with campaign-intro-playthrough and draw-order |

## Walkability

No map in this story.

## Deliberate differences

- Text that does not fit goes on to another page. Upstream cuts it off.
- A press while the box opens loses no letters. Upstream loses the first ones.

## Not checked

- Real phones, touch, and a real slow machine. Browser zoom was emulated.
- At a pixel ratio that is not a whole number, such as 1.25, the browser scales the text by up to 17 %, as it does the game.
- `route2-billie-test`, which fails on main too, as the journal says.
- The houses of Cotton Town, other than the scoop, the cafe and the art shop.
- The baseline pictures `twenty-up`, `talk-spyder_dojo_kataro-1` and `talk-spyder_walled_midas-1`.
- Two presses inside one slow frame count as one in a dialog. This is known.
