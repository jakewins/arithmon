# Journal

## 2026-12-30: built

Dialogs and choice menus are drawn on a canvas on top of the game, with one pixel for each screen
pixel. The game canvas has only 256x144 pixels, too few for upstream's 5 pixel letters.

Compared at 1280x720 with `nativeScreenshot(page, file, 5)` and `writeSideBySide`, against all still
pictures in `baseline/ui/dialog-box` and `baseline/ui/choice-menu`, except those listed below.
Position and line breaks are the same in every one. What differs is mostly the animated sign and
flowers and the edges of some letters. The pictures are in `qa/screenshots/dialog/` (gitignored).

- Places, text placing, `black-orange` style, portrait: 0.00% to 0.38% of the pixels differ.
- Pages, five and six lines, `char_talk` of Kataro and Midas: at most 0.50%.
- Choice menus without a scroll bar: at most 0.62%. With 20 options: up to 1.69%, see below.
- Real keys: Space advances and closes, held Space or Z does not repeat, Escape and X do nothing in a
  dialog. Escape closes a choice menu, leaves the variable unset and does not open the pause menu.
- Time: 106 letters took 5.27 seconds. The first came 0.26 seconds after the event started.
- An open dialog follows a resize (3x and 6x), and a map change removes it.
- `inventory.ts`: 0 campaign lines missing, 0 different.

Where the story and upstream disagree, we follow upstream:

- **No portrait is drawn.** Upstream loads it and never draws it (B10 in dialog-box). No
  campaign line names one.
- `char_talk` and choice menus have no place argument. The third argument of `char_talk` is a map.
- Text that does not fit is cut off, also in lines that matter: Midas shows 5 of 16 lines.

Known differences from upstream:

- A confirm press while the box opens does nothing. Upstream then loses letters
  (`pressed-while-opening.png`).
- An unknown style gives the default style. Upstream crashes.
- Rows with "°" are 45 pixels high, upstream 46. This moves rows in a scrolled list by up to 3 pixels.
  No campaign list scrolls.

Not compared by picture: `opening.png`, `drawing.png`, `pressed-while-opening.png` and
`twenty-last.png`. Only `black-orange` of the 15 other styles was compared.

Land this after STORY-0237. Cancelling a question that starts by itself (the intro question in the
bedroom, character creation) needs its event to start again, and our engine does not do that yet.

Checked-in QA scripts: 15 of the 17 that were run pass at the end. `paper-town-bins-test` and
`campaign-intro-playthrough` (phase 9) fail, with the same message on the code before this change.
`cotton-scoop-align`, the sign, manor, rival, scoop, title, character creation, font and viewport
scripts are among those that pass. `route2-signs-test` failed once on a busy machine and passed when
run again. `bedroom-intro-test` needed a higher limit on key presses, because each line is now a page.
