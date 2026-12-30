---
feature: The screen of choice_monster
kind: ui
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/event/actions/choice_monster.py
  - tuxemon/states/choice_monster.py
  - mods/tuxemon/maps/spyder_paper_scoop.yaml
setup:
  map: spyder_paper_scoop
  tile: [4, 8]
  variables: {choice_phase: "yes"}
  scale: 5
---

# Choosing a monster

## Summary

A window over the map with a column for each monster: picture, name and Pick. The name opens a page about the
monster, Pick chooses it. The scoop offers Budaye, Dollfin, Grintot, Ignibus and Memnomnom, in this order.

## Behavior

All pixels are of the 1280x720 screen, as left, top, width, height. "Output" is what `capture.py` prints.

- **B1** The area inside the border is (126, 236, 1028, 248), white, with the purple border of the choice menu
  around it. The map shows around it. There is no title and no text (open.png).
- **B2** Each column has the front battle picture at 2/5 of its size on the map scale, 128 pixels, its middle 198
  pixels right of the one before (217 for the last); the name below it, and "Pick" below that (output "Image", "Button"; open.png).
  Text is black, PressStart2P at 20 pixels, in upper and lower case.
- **B3** A thin black rectangle around the text shows what is chosen. It starts on the name Budaye (open.png,
  last-pick.png).
- **B4** Down goes from the name to Pick and from Pick to the name of the next monster. Up goes back. Both go
  around at the ends (output "down", "up").
- **B5** Right and left go to the same row of the next monster, and go around (output "right", "left", "right
  from pick").
- **B6** The cancel and menu keys do nothing (output "b leaves", "menu leaves").
- **B7** The confirm key on a name opens the page of `baseline/ui/monster-info` with all facts shown (info.png).
  Left and right do not change the monster there. Cancel goes back, with the same name chosen (output "name").
- **B8** Looking at a page changes no variable, and the monster is not in the journal afterwards (output "changed
  by looking").
- **B9** Pick closes the window and sets `myintrochoice` to the slug. For each of the five, `billie_choice` gets
  the same slug (output "pick").
- **B10** Then YES and NO open (sure.png; `baseline/event/scoop-queue` B10 to B13).
- **B11** The window grows from half its size to full in about 0.2 seconds (output "opening sizes").
- **B12** Moving and confirming are silent (output "sounds").

## Assets

- mods/tuxemon/gfx/sprites/battle/<slug>-sheet.png, the front picture in it

## Reproduce

`baseline/tools/run baseline/ui/choose-monster/capture.py`
