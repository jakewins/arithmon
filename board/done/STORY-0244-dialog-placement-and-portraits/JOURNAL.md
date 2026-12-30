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
- Time: 106 letters took 5.27 seconds. **This was wrong**, see the next entry.
- An open dialog follows a resize (3x and 6x), and a map change removes it.
- `inventory.ts`: 0 campaign lines missing, 0 different.

Where the story and upstream disagree, we follow upstream:

- **No portrait is drawn.** Upstream loads it and never draws it (B10 in dialog-box). No
  campaign line names one.
- `char_talk` and choice menus have no place argument. The third argument of `char_talk` is a map.
- Text that does not fit is cut off. **Changed**, see the next entry.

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

## 2026-12-30: no text lost, layers, speed

**Speed was half of upstream's.** B16 said both "0.05 seconds a letter" and "106 letters in 2.65 seconds".
The second is what was measured. `base_client.py` and `dialog_state.py` both update the text in each
frame, so a letter takes 0.025 seconds. B16 and the code are corrected. Ours now takes 2.63 seconds.

**No text is lost.** Upstream's B14 stays in the baseline. For the QA report, under "Deliberate
differences": a page of more than four lines goes on to another page. A blank line does not start such a
page. So `five-lines-1`, `six-lines-2` to `six-lines-4` and `talk-*` show four lines, not four and a part
of the fifth.

- A script drew all 1172 uses of dialog and speech text in the campaign, with upstream's own arguments,
  at zoom 1 to 8 and with names of 15 letters (upstream's limit, ours is 12). Each letter was inside the
  text area. 22 texts need more pages than upstream has.
- `dialog-window.test.ts` does the same for each message in `en_US.po`, also in `thin-border`, where only
  three lines fit.
- Midas was played with real keys: 4 pages, all 16 lines.

**Layers.** The browser puts our canvas above all that Phaser draws. The canvas now hides while a scene
above its own is on screen, and gets darker with a fade. In the game, over an open dialog: battle, math,
pause menu, monster info, shop, bag, party, journal, level-up popup. Each covered it, and it came back.
The tint of `set_layer` stays below the dialog, as before. A teleport, the title screen and a stopped scene
remove the canvas and its listener.

**Sizes.** The window lies on the game canvas at 390x844, 844x390, 1000x700, 1920x1080, 2560x1440 and in full
screen. It uses all pixels of a phone screen (tested at 1x, 2.625x and 3x). At 2.625x edges are a little soft.

**`paper-town-bins-test` was wrong, not the scene.** It passes now. Its `walkTo` found no path and hid the
error. The real cause is in `findPath` and is not fixed here: it looks for the shortest path without
one-way tiles, and gives up if that path breaks one. The same makes `campaign-intro-playthrough` fail in
phase 9. With the arrow keys all of the strip can be reached.

## 2026-12-30: rebased onto the new event engine

**Dropped, because STORY-0237 does it:** our own handling of a held Space or Z in the two scenes.

**Changed:**

- A choice menu acts on keys only while it is the top screen (`hasFocus`).
- A choice menu listens to key events and does not poll. So a tap inside one slow frame is not lost, an event
  that Phaser sends again counts once (STORY-0544), and keys in one frame work in the order of the presses.
- Moving its cursor plays `sound_menu_select`, and confirming is silent (B12 in `baseline/mechanic/sound-effects`).

**Known limit:** two presses of Space inside one slow frame count as one in a dialog, because the scenes keep a flag
and not a count. No press counts twice.

**Checked in the game with real keys, by throwaway scripts:**

- The page hung for 150, 300 and 500 ms with one or three key presses in one frame, with Space and with Z. Each
  press turned one page, moved one row or picked one option. A second question behind the first one stayed open.
- Two dialogs of two events, and a choice over a dialog: the later one is in front and gets the keys, the other
  does not change.
- Over an open dialog: `PictureScene`, a math problem with its hint (opened by a click), a battle and the bag
  opened in it cover it, as do the nine screens from before.
- The advert: 18 pages. Outside the text area no pixel differs from upstream's 18 screenshots by more than 24 of 255,
  at 256x144. The first dialog in the Scoop shows after `PictureScene` stops.
- The daycare flashback (17 pages) and the TV scene (9 pages): the box is at upstream's place on each page, and
  the characters are clear of it. Our map is 16 to 24 pixels further left, because maps narrower than the screen
  are not centered. STORY-0247 left that to STORY-0400, and it is still so with STORY-0400 merged.
- From New Game to the first battle (27 pages): Escape at the intro question asks it again, Scoop, home, Dante, a
  bin, Billie. Also the six signs of Paper Town and UNDER REPAIRS.

All but the UNDER REPAIRS sign was run again after the rebase onto STORY-0400.

**Changed scripts:** `paper-town-blockers-test` allows more presses, because its dialog has three pages.
`shop-purchase-test` waits until "Welcome!" is drawn. `campaign-intro-playthrough` now passes to the end.
`route2-billie-test` fails (a battle that does not end within 30 s), as STORY-0400 reports for `main`.

## 2026-12-30: review passed

Checked against both baselines, see `QA.md`. Rebased on `main` 0cd1b1a.

**Changed in the review:**

- `BagScene` (STORY-0257) gave the dialog box a string. It now gives a list with one page. TypeScript finds this.
- `window.ts` listens to an event of the game, which a new lint rule refuses. The rule is about scene events, so
  that line has an exception. The listener goes with its element: 400 dialogs left none.

**Seen, and the same on main:** a press while the map fades out still starts a dialog, which the new map then
removes. The player can read it again later.
