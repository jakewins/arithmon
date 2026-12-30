---
feature: Dante shows the player the bins behind the mart
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_paper_town.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_paper_town
  tile: [20, 13]
  variables: {dantebin: null, firstfightdue: null, firstfightend: null, mymonchoice: null}
  party: []
---

# Dante and the bins

## Summary

The first step onto the row behind the mart, (23,13) to (31,13), brings Dante. He explains the bins, rummages in one
and leaves. There are two versions of his first words: `met`, if the player spoke to him in the mart
(`dantefirst:yes`, see `baseline/event/scoop-queue`), and `not-met`.

"Output `met`" is what `capture.py met` prints, and so on.

## Behavior

- **B1** It needs an empty party and `dantebin` not `yes`. (22,13) does nothing. The step onto (23,13) starts it
  (outputs `met`, `not-met`).
- **B2** Dante appears at (19,13), walks along row 14 and stops below the player, at (23,14). They look at each other
  (met-1.png).
- **B3** `met`, three pages: "Hey, you came! That's great.", "When the fancy new tuxemon come through from the
  Cathedral, we just threw all our old ones in the bin!", "It seems like such a waste, especially when kids like you
  don't have any!" (met-1.png to met-3.png).
- **B4** `not-met`, four pages: "I recognize you, you're the kid who hasn't got a Gold Pass.", "You know, I might be able
  to help you out.", then the last two of B3 (not-met-1.png to not-met-4.png).
- **B5** Then he walks to (26,9) and looks right, at a bin. The player turns up. "\*rummages\* \*rumages\*", with
  upstream's spelling (met-4.png).
- **B6** After 1 second: "Here we go, looks like there's monsters in most of these bins." and "Sounds like my boss is
  calling. Good luck!" (met-5.png, met-6.png).
- **B7** He walks back to (19,13) and disappears. The player gets control then, looks up and has not moved (after.png).
- **B8** `dantebin` is `yes` afterwards; `not-met` sets `dantefirst` to `yes` too.
- **B9** It happens once: more steps along the row do nothing.
- **B10** From the other end, (31,13), it is the same: Dante stops at (31,14) (output `end`; the player was put on
  (31,14), which nobody can get to without a step on the row).
- **B11** No sound and no change of music: `music_town_theme` plays on.
- **B12** On foot the row is the only way to four of the bins. Lambert's is open from (22,13), before the row, so
  a player can take it without this scene (all outputs, "on foot without a step on the row"). What follows then is
  in `baseline/event/first-monster`.

## Assets

- mods/tuxemon/sprites of `spyder_dante`: see `baseline/event/scoop-queue`.

## Reproduce

```bash
for part in met not-met end; do baseline/tools/run baseline/event/dante-and-the-bins/capture.py $part; done
```
