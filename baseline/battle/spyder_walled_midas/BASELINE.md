---
feature: Midas
kind: battle
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_timber_walledgarden2.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_timber_walledgarden2
  tile: [7, 18]
  variables: driver default (`POST_INTRO`), kernelquest done, datacenterbillie yes; the item `gold_pass`
  party: [[rockitten, 100], [nut, 100]], for a loss [[rockitten, 5]]
---

# Midas

Pictures and script: `baseline/map/spyder_timber_walledgarden2`.

## Summary

The last trainer of the campaign comes by himself when Musa and Augustus are beaten. Upstream's game crashes before his fight if he comes right after theirs, and after his fight in any case.

## Behavior

- **B1** He comes when both are beaten, wherever the player stands in the room: created at (9,19), walks up beside them.
- **B2** **Right after the last of the two**: he starts while that battle is still closing. When he has walked up, the game crashes: ValueError "Missing state SinkState" in `unlock_controls`. Four of four tries, without a press and with a press every 3 or 20 frames (outputs `tap augustus`). Played with Augustus last; with Musa last from source, not observed (the same conditions).
- **B3** **On entering the room again** with both beaten he comes at once: "I guess they're just giving out Gold Passes to everyone these days." (midas-1.png). Apeoro 55 (bubble_trap, sleep_bomb, shrapnel, wall_of_steel), Brewdin 55 (insanity, battery_discharge, muddle, shadow_blast), Narcileaf 50 (sleeping_powder, fester, blossom, flower_armor), battle.png. `music_battle_loop` (output `midas`).
- **B4** **Won**: Billie's event starts under the closing battle, and the game crashes as in B2 (outputs `midas`, `tap midas 0`, `tap midas 20`, and `loss` at the second try).
- **B5** After the win he should say, from source, not observed (`spyder_walled_midas2`): "... ... ..." / "I founded the Walled Garden as a sanctuary for the better class of person" / "to hone their battle skills and network with fellow members of the elite." / "But seeing you, a..." / "what is the word?" / "I want to say 'hoi polloi'? 'Villein'?" / "Seeing a pleb like you triumph has made me reconsider." / "From this day on, I am going to open the Walled Garden to all comers." / "Anyone who wants to test their mettle can do so here." Then he walks to (9,19) and is gone.
- **B6** Lost: the player wakes at the place stored before, with the money. Midas comes again as soon as the room is entered (output `loss`).

## Every event

"Talk midas": B1 to B6. There is no choice.

## Looks like a fault upstream

- B2 and B4: the campaign can't be played to its last scene.
- He says he opens the garden to all, and nothing changes: `walledmidas` is never set (`baseline/map/spyder_timber_town` B13, B14).

## Assets

- `mods/tuxemon/gfx/sprites/battle/apeoro-sheet.png`, `brewdin-sheet.png`, `narcileaf-sheet.png`

## Reproduce

```bash
R="baseline/tools/run baseline/map/spyder_timber_walledgarden2/capture.py"
for m in midas loss "tap augustus 0" "tap augustus 3" "tap augustus 20" "tap midas 0" "tap midas 20"; do $R $m; done
```
