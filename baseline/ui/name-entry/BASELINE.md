---
feature: The name entry screen
kind: ui
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/event/actions/rename_player.py
  - tuxemon/states/input.py
  - tuxemon/ui/input_display.py
  - tuxemon/menu/input.py
  - mods/npc_names.yaml
setup:
  map: spyder_paper_scoop
  tile: [4, 8]
  name: Red
  scale: 5
---

# Name entry

## Summary

A full white screen with a question, the name so far, the number of letters left, and a keyboard to choose from
with the arrow keys. It also takes letters from a real keyboard. In the scoop it is `rename_player player,random`.

## Behavior

All pixels are of the 1280x720 screen. "Output" is what `capture.py` prints.

- **B1** The screen is #f8f8f8, with no border and no map. All text is black PressStart2P at 25 pixels with a
  shadow. "Name?" is at (250, 100), the name at (450, 150) and the number of letters left at (880, 150)
  (open.png; output "text").
- **B2** The name starts as the one the player has, "Red", with 12 left. The most is 15 (output "open").
- **B3** The keys are in rows of 13: A to M, N to Z, a to m, n to z, then 1 2 3 4 5 6 7 8 9 0 . - ! and a last row
  with ←, END and RANDOM. Columns are 89 pixels apart, rows 67 (open.png; output "buttons", "item").
- **B4** The cursor is `gfx/arrow.png`, left of the key. It starts on A (open.png).
- **B5** Right goes on through the rows, left goes back and around from A to RANDOM. Down goes through a column and
  on to the top of the next one. Up goes back the same way: from B to ←, from C to END, from E to 4. Up on A and
  down on ! do nothing. A held arrow key moves again after half a second and then every 5 frames (output "left",
  "right", "up", "down", "up from each key", "down from each key"; the held key was measured by hand).
- **B6** The confirm key on a letter adds it. ← takes the last one away (output "press on", "6 times ←").
- **B7** With 15 letters one more does not go in. "Text too long!" shows in place of the name, with 0 left, until
  ← or another change (too-long.png; output "17 times Z", "then ←").
- **B8** END with no letters does nothing. With letters it sets the name and closes the screen (output "END").
- **B9** RANDOM puts one of ten names in place of the name: Debian, Fedora, Indigo, Linus, Pebble, Penguin, Pulsar,
  Solus, Ubuntu, Zephyr. It can be pressed again, and the player can still change the letters (output "RANDOM").
- **B10** There are other lists for boys and girls in npc_names.yaml, but no player gets them, because upstream
  never stores the gender (`baseline/event/new-game` B10). The list above is the neutral one.
- **B11** Cancel and menu do nothing (output "cancel and menu").
- **B12** Letters and digits typed on a real keyboard go in, a space too, and Backspace takes the last away. Signs
  that are not on the screen, such as ? and é, do not (output "typed").
- **B13** Holding the confirm key on a letter for more than a second opens a small choice menu with other forms of
  the letter. In English there are none, so it only offers the letter itself (held.png; output "A held"). The
  letter is by then in the name, and choosing it adds it a second time.
- **B14** Moving the cursor plays `sound_menu_select`. No other sound plays (output "sounds").

## Looks like a fault upstream

- The first press on a letter is lost if no key was held when the screen opened (output "first press on A"). In
  the scoop the player comes from a dialog that closes on a key press, and there the first press counts
  (`baseline/event/scoop-queue`, output "the first press on B"). So no player of the scoop meets it.
- B13, the menu with one entry.

## Reproduce

`baseline/tools/run baseline/ui/name-entry/capture.py`
