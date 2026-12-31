---
feature: Nigel, the guard of the Dragon's Cave
kind: npc
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_routec.tmx
setup:
  map: spyder_routec
  tile: [12, 26]
  variables: driver default (`POST_INTRO`); `hospitalcure:yes` for `after`
  party: [[propellercat, 90]]
---

# Nigel

## Summary

Nigel stands in the way to the cave until the player has the hospital's cure. Then they stand beside it.

## Behavior

- **B1** Before the cure Nigel is on (12,24), the only tile before the cave (before.png): "Sorry, I cannot permit entrance to the sacred cave while the Spyder Bite infection is still at loose." No fight, no way in (output `before`).
- **B2** With `hospitalcure:yes` Nigel stands on (13,24), and the way is free, with or without a word (after.png, output `after`).
- **B3** Spoken to then: the battle in `baseline/battle/spyder_searoutec_more`. After the win, and each time later: "Okay I'm not standing guard! The other dragonriders wouldn't let me join them!"
- **B4** (12,24), going up, leads to (12,23) and into `spyder_dragonscave`. Wild monsters come there at once.
- **B5** The change comes with the next visit (output `before`, "after the cure"). The cure is far from here, so nobody sees Nigel move.

## Looks like a fault upstream

- "still at loose" should be "still on the loose".

## Notes

None.

## Assets

- the sprite of Nigel

## Reproduce

```bash
R="baseline/tools/run baseline/npc/spyder_searoutec_nigel/capture.py"
$R before; $R after
```
